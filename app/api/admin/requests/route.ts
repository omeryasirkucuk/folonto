import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'
import { sanitizeInput } from '@/lib/api-helpers'

// Helper function to check admin access
async function checkAdminAccess(session: any) {
  if (!session?.user?.id) {
    return { error: 'Giriş yapmalısınız', status: 401 }
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isAdmin: true },
  })

  if (!user?.isAdmin) {
    return { error: 'Bu işlem için admin yetkisi gereklidir', status: 403 }
  }

  return null
}

// Get all requests (Admin only)
export const GET = withDDoSProtection(async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const adminCheck = await checkAdminAccess(session)
    if (adminCheck) {
      return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || 'all' // 'all', 'open', 'closed'
    const skip = (page - 1) * limit

    const where: any = {}
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (status !== 'all') {
      where.status = status
    }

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

    const [requests, total] = await Promise.all([
      prisma.recommendationRequest.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          requester: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          targetUser: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          _count: {
            select: {
              responses: true,
            },
          },
        },
      }),
      prisma.recommendationRequest.count({ where }),
    ])

    // Helper function to get category name from slug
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

    // Helper function to get subcategory name from slug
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

    // Add category and subcategory names to requests
    const requestsWithNames = await Promise.all(
      requests.map(async (req) => {
        try {
          const categoryName = await getCategoryName(req.category)
          // First get category to find categoryId for subcategory lookup
          let categoryId: string | null = null
          if (req.category) {
            const cat = await prisma.category.findFirst({
              where: {
                OR: [
                  { slug: req.category },
                  { id: req.category },
                ],
                isActive: true,
              },
            })
            if (cat) {
              categoryId = cat.id
            }
          }
          const subcategoryName = await getSubcategoryName(req.subcategory, categoryId)
          
          return {
            ...req,
            categoryName: categoryName || req.category,
            subcategoryName: subcategoryName || req.subcategory || null,
            closeReason: req.closeReason || null,
          }
        } catch (error) {
          console.error('Error processing request:', error)
          // Return request without category names if there's an error
          return {
            ...req,
            categoryName: req.category,
            subcategoryName: req.subcategory || null,
            closeReason: req.closeReason || null,
          }
        }
      })
    )

    return NextResponse.json({
      requests: requestsWithNames,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching requests:', error)
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 })
  }
})

// Update request status (Admin only)
export const PATCH = withDDoSProtection(async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const adminCheck = await checkAdminAccess(session)
    if (adminCheck) {
      return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status })
    }

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Giriş yapmalısınız' }, { status: 401 })
    }

    const adminId = session.user.id

    const body = await request.json()
    const sanitizedBody = sanitizeInput(body)
    const { requestId, status, reason } = sanitizedBody

    if (!requestId || !status) {
      return NextResponse.json({ error: 'Talep ID ve durum gerekli' }, { status: 400 })
    }

    if (!['open', 'closed'].includes(status)) {
      return NextResponse.json({ error: 'Geçersiz durum' }, { status: 400 })
    }

    // If closing, reason is required
    if (status === 'closed' && (!reason || reason.trim().length < 10)) {
      return NextResponse.json(
        { error: 'Talep kapatmak için sebep gereklidir (en az 10 karakter)' },
        { status: 400 }
      )
    }

    // Get the request first to get requester info
    const existingRequest = await prisma.recommendationRequest.findUnique({
      where: { id: requestId },
      include: {
        requester: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    if (!existingRequest) {
      return NextResponse.json({ error: 'Talep bulunamadı' }, { status: 404 })
    }

    // Prepare update data
    const updateData: any = { status }
    
    if (status === 'closed') {
      updateData.closeReason = reason.trim()
      updateData.closedAt = new Date()
      updateData.closedBy = adminId
    } else if (status === 'open') {
      // If reopening, clear close reason
      updateData.closeReason = null
      updateData.closedAt = null
      updateData.closedBy = null
    }

    const updatedRequest = await prisma.recommendationRequest.update({
      where: { id: requestId },
      data: updateData,
      include: {
        requester: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    // Create notification if closing
    if (status === 'closed') {
      try {
        await prisma.notification.create({
          data: {
            userId: existingRequest.requesterId,
            type: 'request_closed',
            title: 'Talebiniz Kapatıldı',
            message: `"${existingRequest.title}" başlıklı talebiniz admin tarafından kapatıldı.\n\nSebep: ${reason.trim()}`,
            link: `/request/${requestId}`,
          },
        })
      } catch (notificationError) {
        // Log error but don't fail the request
        console.error('Error creating notification:', notificationError)
      }
    }

    return NextResponse.json({ success: true, request: updatedRequest })
  } catch (error) {
    console.error('Error updating request:', error)
    return NextResponse.json({ error: 'Güncelleme sırasında bir hata oluştu' }, { status: 500 })
  }
}, {
  customRateLimit: {
    maxRequests: 30,
    windowMs: 60 * 1000, // 1 minute
  },
})

// Delete request (Admin only)
export const DELETE = withDDoSProtection(async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const adminCheck = await checkAdminAccess(session)
    if (adminCheck) {
      return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status })
    }

    const { searchParams } = new URL(request.url)
    const requestId = searchParams.get('requestId')

    if (!requestId) {
      return NextResponse.json({ error: 'Talep ID gerekli' }, { status: 400 })
    }

    await prisma.recommendationRequest.delete({
      where: { id: requestId },
    })

    return NextResponse.json({ success: true, message: 'Talep silindi' })
  } catch (error) {
    console.error('Error deleting request:', error)
    return NextResponse.json({ error: 'Silme sırasında bir hata oluştu' }, { status: 500 })
  }
}, {
  customRateLimit: {
    maxRequests: 20,
    windowMs: 60 * 1000, // 1 minute
  },
})
