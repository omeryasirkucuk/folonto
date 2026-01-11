import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withErrorHandling, sanitizeInput } from '@/lib/api-helpers'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'
import { logger } from '@/lib/logger'
import { parseGoogleMapsUrl } from '@/lib/google-maps-parser'
import { getCategoryConfig } from '@/lib/category-config'

// GET: Fetch recommendations
export const GET = withDDoSProtection(async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q')
    const category = searchParams.get('category')
    const subcategory = searchParams.get('subcategory')
    const city = searchParams.get('city')
    const minPrice = searchParams.get('minPrice')
    const maxPrice = searchParams.get('maxPrice')
    const isPaid = searchParams.get('isPaid') // 'all', 'free', 'paid'
    const userId = searchParams.get('userId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = (page - 1) * limit

    const where: any = {
      status: 'active',
      // Exclude recommendations that were rejected by admin
      // Include null values and any value that is not 'rejected'
      AND: [
        {
          OR: [
            { adminStatus: null },
            { adminStatus: { not: 'rejected' } },
          ],
        },
      ],
    }

    if (q) {
      const terms = q.trim().split(/\s+/).filter(t => t.length > 0)
      if (terms.length > 0) {
        terms.forEach(term => {
          where.AND.push({
            OR: [
              { title: { contains: term, mode: 'insensitive' } },
              { description: { contains: term, mode: 'insensitive' } },
              // Also search in category/subcategory names if possible? 
              // Prisma doesn't support deep search in relations easily in JSON where but here we are building query
              // For simplicity and performance, keep it to title/desc
            ],
          })
        })
      }
    }

    // Get active categories and subcategories for filtering
    const activeCategories = await prisma.category.findMany({
      where: { isActive: true },
      select: { id: true, slug: true },
    })
    const activeCategoryIds = activeCategories.map(c => c.id)
    const activeCategorySlugs = activeCategories.map(c => c.slug)

    const activeSubcategories = await prisma.subcategory.findMany({
      where: { isActive: true },
      select: { id: true, slug: true },
    })
    const activeSubcategoryIds = activeSubcategories.map(s => s.id)
    const activeSubcategorySlugs = activeSubcategories.map(s => s.slug)

    if (category) {
      // Check if category is active
      const categoryRecord = await prisma.category.findFirst({
        where: {
          OR: [
            { slug: category },
            { id: category },
          ],
        },
        select: { isActive: true, id: true, slug: true },
      })

      if (!categoryRecord || !categoryRecord.isActive) {
        return NextResponse.json({
          recommendations: [],
          total: 0,
          page: 1,
          limit,
        })
      }

      // Add category filter to AND array
      where.AND.push({
        OR: [
          { categoryId: categoryRecord.id },
          { category: categoryRecord.slug },
        ],
      })
    } else {
      // If no category filter, only show recommendations from active categories
      where.AND.push({
        OR: [
          { categoryId: { in: activeCategoryIds } },
          { category: { in: activeCategorySlugs } },
        ],
      })
    }

    if (subcategory) {
      // Check if subcategory is active
      const subcategoryRecord = await prisma.subcategory.findFirst({
        where: {
          OR: [
            { slug: subcategory },
            { id: subcategory },
          ],
          ...(category ? {
            category: {
              OR: [
                { slug: category },
                { id: category },
              ],
            },
          } : {}),
        },
        select: { isActive: true, id: true, slug: true },
      })

      if (!subcategoryRecord || !subcategoryRecord.isActive) {
        return NextResponse.json({
          recommendations: [],
          total: 0,
          page: 1,
          limit,
        })
      }

      // Add subcategory filter to AND array
      where.AND.push({
        OR: [
          { subcategoryId: subcategoryRecord.id },
          { subcategory: subcategoryRecord.slug },
        ],
      })
    } else {
      // If no subcategory filter, only show recommendations from active subcategories (or no subcategory)
      where.AND.push({
        OR: [
          { subcategoryId: null },
          { subcategoryId: { in: activeSubcategoryIds } },
          { subcategory: null },
          { subcategory: { in: activeSubcategorySlugs } },
        ],
      })
    }

    // Only apply city filter if category requires city
    if (city) {
      const categoryConfig = category ? getCategoryConfig(category) : null
      if (categoryConfig?.showCityFilter) {
        where.city = city
      }
    }

    if (minPrice || maxPrice) {
      // Price filter should include free items (price is null) when minPrice is 0 or not set
      const minPriceNum = minPrice ? parseFloat(minPrice) : null
      const maxPriceNum = maxPrice ? parseFloat(maxPrice) : null

      if (minPriceNum !== null || maxPriceNum !== null) {
        // If minPrice is 0 or not set, include free items (price is null)
        if (minPriceNum === null || minPriceNum === 0) {
          // Combine with existing OR if it exists
          const priceConditions: any[] = [
            { price: null }, // Free items
          ]

          const paidPriceCondition: any = {}
          if (maxPriceNum !== null) {
            paidPriceCondition.lte = maxPriceNum
          }
          if (Object.keys(paidPriceCondition).length > 0) {
            priceConditions.push({ price: paidPriceCondition })
          } else {
            priceConditions.push({ price: { not: null } }) // All paid items
          }

          // Add price conditions to AND array
          if (!where.AND) {
            where.AND = []
          }
          where.AND.push({
            OR: priceConditions,
          })
        } else {
          // If minPrice > 0, only show paid items
          where.price = {
            gte: minPriceNum,
            ...(maxPriceNum !== null ? { lte: maxPriceNum } : {}),
          }
        }
      }
    }

    if (isPaid === 'free') {
      where.isPaid = false
    } else if (isPaid === 'paid') {
      where.isPaid = true
    }

    if (userId) {
      where.userId = userId
      // If fetching user's own recommendations, include all statuses and adminStatus
      // User should be able to see their own rejected recommendations
      delete where.status
      // Remove adminStatus filter from AND array
      if (where.AND) {
        where.AND = where.AND.filter((condition: any) => {
          // Remove the adminStatus filter condition
          if (condition.OR && Array.isArray(condition.OR)) {
            const hasAdminStatusFilter = condition.OR.some((orCond: any) =>
              orCond.adminStatus !== undefined
            )
            return !hasAdminStatusFilter
          }
          return true
        })
        // If AND array is empty, remove it
        if (where.AND.length === 0) {
          delete where.AND
        }
      }
    }

    const session = await getServerSession(authOptions)
    const currentUserId = session?.user?.id

    const recommendations = await prisma.recommendation.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            score: true,
          },
        },
        categoryRef: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        subcategoryRef: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        purchases: currentUserId ? {
          where: { userId: currentUserId },
          select: { id: true }
        } : false,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
      skip: offset,
    })

    const total = await prisma.recommendation.count({ where })

    // Helper function to decode HTML entities (recursive)
    const decodeHtmlEntities = (text: string): string => {
      if (!text) return text
      let decoded = text
      let previous = ''
      let iterations = 0
      const maxIterations = 10

      while (decoded !== previous && iterations < maxIterations) {
        previous = decoded
        iterations++
        decoded = decoded
          .replace(/&amp;amp;/g, '&')
          .replace(/&amp;lt;/g, '<')
          .replace(/&amp;gt;/g, '>')
          .replace(/&amp;quot;/g, '"')
          .replace(/&amp;#39;/g, "'")
          .replace(/&amp;#x27;/g, "'")
          .replace(/&amp;nbsp;/g, ' ')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/&#x27;/g, "'")
          .replace(/&nbsp;/g, ' ')
      }
      return decoded
    }

    // Helper function to get category name from slug if categoryRef is null
    const getCategoryName = async (categorySlug: string | null): Promise<string | null> => {
      if (!categorySlug) return null
      try {
        const cat = await prisma.category.findFirst({
          where: {
            OR: [
              { slug: categorySlug },
              { id: categorySlug },
            ],
            isActive: true,
          },
        })
        return cat ? decodeHtmlEntities(cat.name) : categorySlug
      } catch {
        return categorySlug
      }
    }

    // Helper function to get subcategory name from slug if subcategoryRef is null
    const getSubcategoryName = async (subcategorySlug: string | null, categoryId: string | null): Promise<string | null> => {
      if (!subcategorySlug) return null
      try {
        const subcat = await prisma.subcategory.findFirst({
          where: {
            OR: [
              { slug: subcategorySlug },
              { id: subcategorySlug },
            ],
            ...(categoryId ? { categoryId } : {}),
            isActive: true,
          },
        })
        return subcat ? decodeHtmlEntities(subcat.name) : subcategorySlug
      } catch {
        return subcategorySlug
      }
    }

    // Minimize response - only return necessary fields
    // Use Promise.all to fetch category names in parallel for better performance
    const minimizedRecommendations = await Promise.all(
      recommendations.map(async (rec) => {
        const categoryName = rec.categoryRef
          ? decodeHtmlEntities(rec.categoryRef.name)
          : await getCategoryName(rec.category)

        const subcategoryName = rec.subcategoryRef
          ? decodeHtmlEntities(rec.subcategoryRef.name)
          : await getSubcategoryName(rec.subcategory, rec.categoryId)

        return {
          id: rec.id,
          title: rec.title,
          description: rec.description,
          isPaid: rec.isPaid,
          isPurchased: rec.isPaid ? (rec.purchases && rec.purchases.length > 0) : false,
          price: rec.price,
          city: rec.city,
          district: rec.district,
          category: categoryName || rec.category,
          subcategory: subcategoryName || rec.subcategory || null,
          images: rec.images,
          sourceLink: rec.sourceLink,
          latitude: rec.latitude,
          longitude: rec.longitude,
          googleMapsLink: rec.googleMapsLink,
          status: rec.status,
          createdAt: rec.createdAt,
          updatedAt: rec.updatedAt,
          user: rec.user ? {
            id: rec.user.id,
            name: rec.user.name,
            photo: rec.user.image || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
            score: rec.user.score || 4.5,
          } : undefined,
        }
      })
    )

    return NextResponse.json({
      recommendations: minimizedRecommendations,
      total,
      hasMore: offset + recommendations.length < total,
    })
  } catch (error) {
    const ip = request.headers.get('x-forwarded-for') ||
      request.headers.get('x-real-ip') ||
      'unknown'
    const userAgent = request.headers.get('user-agent') || undefined

    await logger.error(
      'Error fetching recommendations',
      error,
      {
        endpoint: '/api/recommendations',
        method: 'GET',
        ipAddress: ip.split(',')[0].trim(),
        userAgent,
      }
    )

    return NextResponse.json(
      { error: 'Öneriler yüklenirken bir hata oluştu' },
      { status: 500 }
    )
  }
})

// POST: Create a new recommendation
export const POST = withDDoSProtection(async function POST(request: NextRequest) {
  let session: any = null
  let requestBody: any = null
  try {
    session = await getServerSession(authOptions)

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Öneri paylaşmak için giriş yapmalısınız' },
        { status: 401 }
      )
    }

    requestBody = await request.json()
    const {
      title,
      description,
      category,
      subcategory,
      city,
      district,
      images,
      isPaid,
      price,
      latitude,
      longitude,
      googleMapsLink,
      customFields,
      requestId,
    } = sanitizeInput(requestBody)

    // Bypass sanitization for sourceLink to prevent it from being cleared if it contains special characters
    const sourceLink = requestBody.sourceLink

    // Validation
    if (!title || !title.trim()) {
      return NextResponse.json(
        { error: 'Başlık gereklidir' },
        { status: 400 }
      )
    }

    if (!category) {
      return NextResponse.json(
        { error: 'Kategori seçiniz' },
        { status: 400 }
      )
    }

    const categoryConfig = getCategoryConfig(category)
    if (!categoryConfig) {
      return NextResponse.json(
        { error: 'Geçersiz kategori' },
        { status: 400 }
      )
    }

    // Category-specific validations
    if (categoryConfig.requiresCity && !city) {
      return NextResponse.json(
        { error: 'Şehir seçiniz' },
        { status: 400 }
      )
    }

    if (categoryConfig.requiresSourceLink && (!sourceLink || !sourceLink.trim())) {
      return NextResponse.json(
        { error: 'Kaynak linki gereklidir' },
        { status: 400 }
      )
    }

    if (!description || !description.trim()) {
      return NextResponse.json(
        { error: 'Açıklama gereklidir' },
        { status: 400 }
      )
    }

    if (isPaid && (!price || price <= 0)) {
      return NextResponse.json(
        { error: 'Ücretli öneri için geçerli bir fiyat giriniz' },
        { status: 400 }
      )
    }

    // Validate location for categories that require it
    if (categoryConfig.requiresLocation) {
      const hasCoordinates = latitude != null && longitude != null && !isNaN(latitude) && !isNaN(longitude)
      const hasValidLink = googleMapsLink && typeof googleMapsLink === 'string' && googleMapsLink.trim().length > 0

      if (!hasCoordinates && !hasValidLink) {
        return NextResponse.json(
          { error: 'Bu kategori için haritadan konum seçin veya geçerli bir Google Maps linki girin' },
          { status: 400 }
        )
      }
    }

    // Validate custom fields
    if (categoryConfig.customFields && customFields) {
      for (const field of categoryConfig.customFields) {
        if (field.required) {
          const value = customFields[field.id]
          if (!value || (typeof value === 'string' && !value.trim())) {
            return NextResponse.json(
              { error: `${field.label} gereklidir` },
              { status: 400 }
            )
          }
        }
      }
    }

    // Validate requestId if provided
    if (requestId) {
      const request = await prisma.recommendationRequest.findUnique({
        where: { id: requestId },
      })
      if (!request) {
        return NextResponse.json(
          { error: 'Geçersiz talep ID' },
          { status: 400 }
        )
      }
      // Check if request is still open
      if (request.status !== 'open') {
        return NextResponse.json(
          { error: 'Bu talep artık açık değil' },
          { status: 400 }
        )
      }
    }

    // Find category and subcategory IDs from slugs
    let categoryId: string | null = null
    let subcategoryId: string | null = null

    if (category) {
      const categoryRecord = await prisma.category.findFirst({
        where: {
          OR: [
            { slug: category },
            { id: category },
          ],
          isActive: true,
        },
      })
      if (categoryRecord) {
        categoryId = categoryRecord.id
      }
    }

    if (subcategory && categoryId) {
      const subcategoryRecord = await prisma.subcategory.findFirst({
        where: {
          OR: [
            { slug: subcategory },
            { id: subcategory },
          ],
          categoryId: categoryId,
          isActive: true,
        },
      })
      if (subcategoryRecord) {
        subcategoryId = subcategoryRecord.id
      }
    }

    // Prepare data for Prisma
    const prismaData: any = {
      title: title.trim(),
      description: description.trim(),
      category,
      categoryId: categoryId || null,
      subcategory: subcategory || null,
      subcategoryId: subcategoryId || null,
      city,
      district: district || null,
      images: images || [],
      isPaid: isPaid || false,
      price: isPaid ? price : null,
      sourceLink: sourceLink || null,
      status: 'active',
      userId: session.user.id,
      requestId: requestId || null,
      customFields: customFields && Object.keys(customFields).length > 0 ? customFields : null,
    }

    // Only add location fields for categories that require location
    if (categoryConfig.requiresLocation) {
      if (latitude != null && longitude != null) {
        prismaData.latitude = latitude
        prismaData.longitude = longitude
        prismaData.googleMapsLink = null
      } else if (googleMapsLink) {
        // Try to parse coordinates from Google Maps link
        try {
          const coords = await parseGoogleMapsUrl(googleMapsLink)
          if (coords) {
            prismaData.latitude = coords.latitude
            prismaData.longitude = coords.longitude
          }
        } catch (parseError) {
          console.warn('Could not parse Google Maps link:', parseError)
        }
        // Always save the link as fallback
        prismaData.googleMapsLink = googleMapsLink
      }
    }

    const recommendation = await prisma.recommendation.create({
      data: prismaData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            score: true,
          },
        },
      },
    })

    // Minimize response
    const minimizedRecommendation = {
      id: recommendation.id,
      title: recommendation.title,
      description: recommendation.description,
      isPaid: recommendation.isPaid,
      price: recommendation.price,
      city: recommendation.city,
      district: recommendation.district,
      category: recommendation.category,
      subcategory: recommendation.subcategory,
      images: recommendation.images,
      sourceLink: recommendation.sourceLink,
      latitude: recommendation.latitude,
      longitude: recommendation.longitude,
      googleMapsLink: recommendation.googleMapsLink,
      status: recommendation.status,
      createdAt: recommendation.createdAt,
      updatedAt: recommendation.updatedAt,
      user: recommendation.user,
    }

    return NextResponse.json({
      success: true,
      recommendation: minimizedRecommendation,
    })
  } catch (error: any) {
    const ip = request.headers.get('x-forwarded-for') ||
      request.headers.get('x-real-ip') ||
      'unknown'
    const userAgent = request.headers.get('user-agent') || undefined

    console.error('Error creating recommendation:', error)
    console.error('Error details:', {
      message: error?.message,
      stack: error?.stack,
      body: requestBody,
    })

    await logger.error(
      'Error creating recommendation',
      error,
      {
        endpoint: '/api/recommendations',
        method: 'POST',
        userId: session?.user?.id || undefined,
        ipAddress: ip.split(',')[0].trim(),
        userAgent,
      }
    )

    // Never expose internal error details to client
    return NextResponse.json(
      { error: 'Öneri oluşturulurken bir hata oluştu' },
      { status: 500 }
    )
  }
}, {
  customRateLimit: {
    maxRequests: 10, // Stricter for write operations
    windowMs: 60 * 60 * 1000, // 1 hour
  },
})

