import Link from 'next/link'
import { notFound } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import RateRecommender from '@/components/RateRecommender'
import FavoriteButton from '@/components/FavoriteButton'
import RecommendationViewTracker from '@/components/RecommendationViewTracker'
import ImageGallery from '@/components/ImageGallery'
import PaidContentProtection from '@/components/PaidContentProtection'
import dynamic from 'next/dynamic'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/authOptions'
import { generateGoogleMapsUrl } from '@/lib/google-maps-parser'
import { getCategoryConfig, CategoryField } from '@/lib/category-config'

// Dynamically import LocationMap to avoid SSR issues
const LocationMap = dynamic(() => import('@/components/LocationMap'), {
  ssr: false,
})

// Category display names
const categoryNames: Record<string, string> = {
  'products': 'Ürünler',
  'books-media': 'Kitap & Medya',
  'services': 'Hizmetler',
  'places': 'Mekan',
  'listing-recommendations': 'İlan Önerileri',
  'other': 'Diğer',
}

const subcategoryNames: Record<string, string> = {
  'electronics': 'Elektronik',
  'clothing': 'Giyim & Aksesuar',
  'home-living': 'Ev & Yaşam',
  'cosmetics': 'Kozmetik',
  'sports': 'Spor & Outdoor',
  'books': 'Kitaplar',
  'movies-shows': 'Film & Dizi',
  'music': 'Müzik',
  'podcast': 'Podcast',
  'education': 'Eğitim',
  'health-fitness': 'Sağlık & Fitness',
  'software-tech': 'Yazılım & Teknoloji',
  'consulting': 'Danışmanlık',
  'entertainment': 'Eğlence',
  'restaurants': 'Restoran & Kafe',
  'vacation': 'Tatil Yerleri',
  'events': 'Etkinlikler',
  'stores': 'Mağazalar',
  'hotels': 'Oteller',
  'vehicle-listings': 'Araç İlanları',
  'real-estate-listings': 'Emlak İlanları',
  'job-listings': 'İş İlanları',
  'other-listings': 'Diğer İlanlar',
}

// Helper function to decode HTML entities (recursive)
function decodeHtmlEntities(text: string): string {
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

function formatDate(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 7) {
    return date.toLocaleDateString('tr-TR')
  } else if (days > 0) {
    return `${days} gün önce`
  } else if (hours > 0) {
    return `${hours} saat önce`
  } else if (minutes > 0) {
    return `${minutes} dakika önce`
  } else {
    return 'Az önce'
  }
}

async function getRecommendation(id: string, userId?: string, isAdmin?: boolean) {
  // Try to fetch from database
  try {
    const dbRecommendation = await prisma.recommendation.findUnique({
      where: { id },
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
      },
    })

    if (!dbRecommendation) {
      return null
    }

    // Check if recommendation is accessible
    const isOwner = userId === dbRecommendation.userId
    const isInactive = dbRecommendation.status !== 'active' || dbRecommendation.adminStatus === 'rejected'

    // If inactive and user is not admin or owner, return null
    if (isInactive && !isAdmin && !isOwner) {
      return null
    }

    // Check if user has purchased this recommendation
    let isPurchased = false
    if (userId) {
      const purchase = await prisma.purchase.findUnique({
        where: {
          userId_recommendationId: {
            userId: userId,
            recommendationId: dbRecommendation.id,
          },
        },
      })
      isPurchased = !!purchase
    }

    // Calculate user's top subcategories (expertise badges)
    const userRecommendations = await prisma.recommendation.findMany({
      where: {
        userId: dbRecommendation.user.id,
        status: 'active',
        OR: [
          { subcategory: { not: null } },
          { subcategoryId: { not: null } },
        ],
      },
      select: {
        category: true,
        subcategory: true,
        categoryId: true,
        subcategoryId: true,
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
      },
    })

    // Count by subcategory, keeping track of category too
    // First, collect all unique slugs that need lookup
    const subcategorySlugsToLookup = new Set<string>()
    const categorySlugsToLookup = new Set<string>()

    userRecommendations.forEach((rec) => {
      if (rec.subcategory && !rec.subcategoryRef) {
        subcategorySlugsToLookup.add(rec.subcategory)
      }
      if (rec.category && !rec.categoryRef) {
        categorySlugsToLookup.add(rec.category)
      }
    })

    // Lookup subcategory names from database
    const subcategoryNameMap: Record<string, string> = {}
    if (subcategorySlugsToLookup.size > 0) {
      const subcats = await prisma.subcategory.findMany({
        where: {
          OR: Array.from(subcategorySlugsToLookup).map(slug => ({
            OR: [{ slug }, { id: slug }]
          }))
        },
        select: { id: true, slug: true, name: true }
      })
      for (const subcat of subcats) {
        subcategoryNameMap[subcat.slug] = subcat.name
        subcategoryNameMap[subcat.id] = subcat.name
      }
    }

    // Lookup category names from database
    const categoryNameMap: Record<string, string> = {}
    if (categorySlugsToLookup.size > 0) {
      const cats = await prisma.category.findMany({
        where: {
          OR: Array.from(categorySlugsToLookup).map(slug => ({
            OR: [{ slug }, { id: slug }]
          }))
        },
        select: { id: true, slug: true, name: true }
      })
      for (const cat of cats) {
        categoryNameMap[cat.slug] = cat.name
        categoryNameMap[cat.id] = cat.name
      }
    }

    const subcategoryCounts: Record<string, { count: number; categoryName?: string; subcategoryName?: string }> = {}
    userRecommendations.forEach((rec) => {
      // Get the subcategory identifier (prefer ID, fallback to slug)
      const subcatKey = rec.subcategoryId || rec.subcategory
      if (!subcatKey) return

      // Get display names from refs, database lookup, or fallback to static maps
      let subcategoryName: string | undefined
      if (rec.subcategoryRef?.name) {
        subcategoryName = decodeHtmlEntities(rec.subcategoryRef.name)
      } else if (rec.subcategory && subcategoryNameMap[rec.subcategory]) {
        subcategoryName = decodeHtmlEntities(subcategoryNameMap[rec.subcategory])
      } else {
        subcategoryName = subcategoryNames[rec.subcategory || ''] || rec.subcategory || undefined
      }

      let categoryName: string | undefined
      if (rec.categoryRef?.name) {
        categoryName = decodeHtmlEntities(rec.categoryRef.name)
      } else if (rec.category && categoryNameMap[rec.category]) {
        categoryName = decodeHtmlEntities(categoryNameMap[rec.category])
      } else {
        categoryName = categoryNames[rec.category || ''] || rec.category || undefined
      }

      if (!subcategoryCounts[subcatKey]) {
        subcategoryCounts[subcatKey] = {
          count: 0,
          categoryName: categoryName || undefined,
          subcategoryName: subcategoryName || undefined,
        }
      }
      subcategoryCounts[subcatKey].count++
    })

    // Get top 3 subcategories
    const topSubcategories = Object.entries(subcategoryCounts)
      .sort(([, a], [, b]) => b.count - a.count)
      .slice(0, 3)
      .map(([subcategory, data]) => ({
        subcategory,
        count: data.count,
        categoryName: data.categoryName,
        displayName: data.subcategoryName || subcategoryNames[subcategory] || subcategory,
      }))

    // Transform to match expected format
    // IMPORTANT: Don't send description if paid and not purchased
    return {
      id: dbRecommendation.id,
      title: dbRecommendation.title,
      isPaid: dbRecommendation.isPaid,
      price: dbRecommendation.price,
      status: dbRecommendation.status,
      adminStatus: dbRecommendation.adminStatus,
      adminReason: dbRecommendation.adminReason,
      isInactive: dbRecommendation.status !== 'active' || dbRecommendation.adminStatus === 'rejected',
      location: dbRecommendation.district
        ? `${dbRecommendation.district} / ${dbRecommendation.city}`
        : dbRecommendation.city,
      images: dbRecommendation.images.length > 0
        ? dbRecommendation.images
        : ['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200'],
      category: dbRecommendation.categoryRef
        ? decodeHtmlEntities(dbRecommendation.categoryRef.name)
        : (await (async () => {
          if (!dbRecommendation.category) return categoryNames[dbRecommendation.category] || dbRecommendation.category
          try {
            const cat = await prisma.category.findFirst({
              where: {
                OR: [
                  { slug: dbRecommendation.category },
                  { id: dbRecommendation.category },
                ],
                isActive: true,
              },
            })
            return cat ? decodeHtmlEntities(cat.name) : (categoryNames[dbRecommendation.category] || dbRecommendation.category)
          } catch {
            return categoryNames[dbRecommendation.category] || dbRecommendation.category
          }
        })()),
      subcategory: dbRecommendation.subcategoryRef
        ? decodeHtmlEntities(dbRecommendation.subcategoryRef.name)
        : (await (async () => {
          if (!dbRecommendation.subcategory) return undefined
          try {
            const subcat = await prisma.subcategory.findFirst({
              where: {
                OR: [
                  { slug: dbRecommendation.subcategory },
                  { id: dbRecommendation.subcategory },
                ],
                ...(dbRecommendation.categoryId ? { categoryId: dbRecommendation.categoryId } : {}),
                isActive: true,
              },
            })
            return subcat ? decodeHtmlEntities(subcat.name) : (subcategoryNames[dbRecommendation.subcategory] || dbRecommendation.subcategory)
          } catch {
            return subcategoryNames[dbRecommendation.subcategory] || dbRecommendation.subcategory
          }
        })()),
      date: formatDate(dbRecommendation.createdAt),
      // Only send description if not paid or purchased
      description: (dbRecommendation.isPaid && !isPurchased)
        ? 'Bu içerik ücretlidir. Görüntülemek için satın almanız gerekmektedir.'
        : dbRecommendation.description,
      sourceLink: dbRecommendation.sourceLink,
      latitude: dbRecommendation.latitude,
      longitude: dbRecommendation.longitude,
      googleMapsLink: dbRecommendation.googleMapsLink,
      customFields: dbRecommendation.customFields as Record<string, any> | null,
      categoryId: dbRecommendation.category,
      recommender: {
        id: dbRecommendation.user.id,
        name: dbRecommendation.user.name,
        photo: dbRecommendation.user.image || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
        score: dbRecommendation.user.score || 4.5,
        topSubcategories,
      },
    }
  } catch (error) {
    console.error('Error fetching recommendation:', error)
    return null
  }
}

export const revalidate = 0

import { Metadata } from 'next'

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const recommendation = await getRecommendation(params.id)

  if (!recommendation) {
    return {
      title: 'Öneri Bulunamadı - Folonto',
      description: 'Aradığınız öneri bulunamadı veya yayından kaldırılmış olabilir.',
    }
  }

  // Create a clean description for SEO
  let description = recommendation.description || ''
  if (recommendation.isPaid) {
    description = `${recommendation.title} hakkında detaylı öneri. Bu içerik ücretli bir öneridir. ` +
      (recommendation.price ? `Fiyat: ₺${recommendation.price.toLocaleString()}. ` : '') +
      `Hemen inceleyin ve karar verin.`
  }

  // Truncate description for SEO best practices (usually ~160 chars)
  if (description.length > 160) {
    description = description.substring(0, 157) + '...'
  }

  const images = recommendation.images && recommendation.images.length > 0
    ? recommendation.images
    : ['https://folonto.com/og-image.jpg'] // Default OG image if none

  return {
    title: `${recommendation.title} - ${recommendation.category} Önerisi`,
    description: description,
    openGraph: {
      title: `${recommendation.title} | Folonto`,
      description: description,
      url: `https://folonto.com/listing/${recommendation.id}`,
      siteName: 'Folonto',
      images: [
        {
          url: images[0],
          width: 1200,
          height: 630,
          alt: recommendation.title,
        },
      ],
      type: 'article',
      locale: 'tr_TR',
    },
    twitter: {
      card: 'summary_large_image',
      title: recommendation.title,
      description: description,
      images: [images[0]],
      creator: '@folonto',
    },
  }
}

export default async function RecommendationDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await getServerSession(authOptions)

  // Check if current user is admin
  let isAdmin = false
  if (session?.user?.id) {
    const adminUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { isAdmin: true },
    })
    isAdmin = adminUser?.isAdmin || false
  }

  const recommendation = await getRecommendation(params.id, session?.user?.id, isAdmin)

  if (!recommendation) {
    notFound()
  }

  const isPurchased = session?.user?.id
    ? !!(await prisma.purchase.findUnique({
      where: {
        userId_recommendationId: {
          userId: session.user.id,
          recommendationId: recommendation.id,
        },
      },
    }))
    : false

  const canViewPaid = !recommendation.isPaid || isPurchased

  // Record view history if user is logged in
  if (session?.user?.id) {
    try {
      await prisma.viewHistory.upsert({
        where: {
          userId_recommendationId: {
            userId: session.user.id,
            recommendationId: recommendation.id,
          },
        },
        update: {
          viewedAt: new Date(),
        },
        create: {
          userId: session.user.id,
          recommendationId: recommendation.id,
        },
      })
    } catch (error) {
      console.error('Error recording view history:', error)
    }
  }

  return (
    <div className="flex">
      <RecommendationViewTracker recommendationId={recommendation.id} />
      <Sidebar />
      <main className="flex-1 bg-gray-50 min-h-[calc(100vh-64px)]">
        <div className="w-full px-4 py-6">
          {/* Inactive Recommendation Warning */}
          {recommendation.isInactive && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start gap-3">
                <svg className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div>
                  <p className="font-semibold text-red-800">
                    {recommendation.adminStatus === 'rejected'
                      ? 'Bu öneri admin tarafından pasife çekildi'
                      : 'Bu öneri şu anda pasif durumda'}
                  </p>
                  {recommendation.adminReason && (
                    <p className="text-red-700 mt-1">
                      <strong>Sebep:</strong> {recommendation.adminReason}
                    </p>
                  )}
                  <p className="text-red-600 text-sm mt-2">
                    Bu öneri herkese açık değildir. Sadece admin ve öneri sahibi görüntüleyebilir.
                  </p>
                </div>
              </div>
            </div>
          )}

          <nav aria-label="Breadcrumb">
            <Link
              href="/"
              className="text-heading hover:text-heading mb-4 inline-block"
            >
              ← Önerilere Dön
            </Link>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            {/* Main Content */}
            <article className="lg:col-span-2 order-2 lg:order-1">
              <div className="bg-white rounded border border-gray-200 overflow-hidden mb-6">
                {/* Image Gallery */}
                <div className="p-4 sm:p-6">
                  <ImageGallery
                    images={recommendation.images}
                    title={recommendation.title}
                    isPaid={recommendation.isPaid}
                    isPurchased={isPurchased}
                  />

                  {/* ÜCRETLİ Badge */}
                  {recommendation.isPaid && !canViewPaid && (
                    <div className="mt-4 flex justify-end">
                      <div className="bg-accent text-white px-4 py-2 rounded-lg font-bold shadow-lg">
                        ÜCRETLİ ÖNERİ
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-4 sm:p-6 pt-0">
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                    <div className="flex-1 min-w-[200px]">
                      <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        {recommendation.title}
                      </h1>
                      {recommendation.isPaid && recommendation.price && (
                        <p className="text-4xl font-bold text-accent">
                          ₺{recommendation.price.toLocaleString()}
                        </p>
                      )}
                      {!recommendation.isPaid && (
                        <p className="text-lg text-green-600 font-semibold">
                          Ücretsiz Öneri
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex flex-col items-end gap-1">
                        <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm font-medium rounded">
                          {recommendation.category}
                        </span>
                        {recommendation.subcategory && (
                          <span className="px-2 py-0.5 bg-gray-50 text-gray-600 text-xs rounded">
                            {recommendation.subcategory}
                          </span>
                        )}
                      </div>
                      <FavoriteButton recommendationId={recommendation.id} />
                    </div>
                  </div>

                  <div className="flex items-center text-gray-600 mb-6">
                    <svg
                      className="w-5 h-5 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    <span>{recommendation.location}</span>
                    <span className="mx-2">•</span>
                    <span>{recommendation.date}</span>
                  </div>

                  <div className="border-t border-gray-200 pt-6 relative">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                      Öneri Detayları
                    </h2>
                    <PaidContentProtection
                      isPaid={recommendation.isPaid}
                      isPurchased={canViewPaid}
                    >
                      <p className="text-gray-700 whitespace-pre-line">
                        {recommendation.description}
                      </p>
                    </PaidContentProtection>
                  </div>

                  {/* Location Map - For places with coordinates */}
                  {recommendation.latitude && recommendation.longitude && (
                    <div className="border-t border-gray-200 pt-6 mt-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">Konum</h3>
                        <a
                          href={generateGoogleMapsUrl(recommendation.latitude, recommendation.longitude)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                          </svg>
                          Google Maps'te Aç
                        </a>
                      </div>
                      <LocationMap
                        latitude={recommendation.latitude}
                        longitude={recommendation.longitude}
                        title={recommendation.title}
                      />
                    </div>
                  )}

                  {/* Custom Fields - Category-specific information */}
                  {recommendation.customFields && Object.keys(recommendation.customFields).length > 0 && (
                    <div className="border-t border-gray-200 pt-6 mt-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Ek Bilgiler</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(() => {
                          const categoryConfig = recommendation.categoryId ? getCategoryConfig(recommendation.categoryId) : null
                          if (!categoryConfig?.customFields) return null

                          return categoryConfig.customFields.map((field: CategoryField) => {
                            const value = recommendation.customFields?.[field.id]
                            if (!value) return null

                            return (
                              <div key={field.id} className="bg-gray-50 rounded-lg p-4">
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                                  {field.label}
                                </p>
                                <p className="text-gray-900 font-medium">
                                  {field.type === 'select'
                                    ? field.options?.find((opt: { value: string; label: string }) => opt.value === value)?.label || value
                                    : value}
                                </p>
                              </div>
                            )
                          })
                        })()}
                      </div>
                    </div>
                  )}

                  {/* Google Maps Link - For places without parsed coordinates */}
                  {!recommendation.latitude && !recommendation.longitude && recommendation.googleMapsLink && (
                    <div className="border-t border-gray-200 pt-6 mt-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-gray-900">Konum</h3>
                        <a
                          href={recommendation.googleMapsLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                          </svg>
                          Google Maps'te Aç
                        </a>
                      </div>
                      <p className="text-sm text-gray-500 mt-2">
                        Harita görüntülenemiyor. Konumu Google Maps'te görüntüleyebilirsiniz.
                      </p>
                    </div>
                  )}

                  {recommendation.sourceLink && (!recommendation.isPaid || canViewPaid) && (
                    <div className="border-t border-gray-200 pt-6 mt-6">
                      <Link
                        href={`/redirect?url=${encodeURIComponent(recommendation.sourceLink)}&return=${encodeURIComponent(`/listing/${recommendation.id}`)}`}
                        className="text-heading hover:text-heading font-semibold inline-flex items-center gap-2"
                      >
                        → Kaynak İlana Git
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </article>

            {/* Recommender Sidebar */}
            <aside className="lg:col-span-1 order-1 lg:order-2">
              <div className="bg-white rounded border border-gray-200 p-4 sm:p-6 sticky top-20">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
                  Öneren Kişi
                </h3>
                <div className="mb-4">
                  <Link
                    href={`/user/${recommendation.recommender.id || recommendation.recommender.name.toLowerCase().replace(/\s+/g, '-')}`}
                    className="flex items-center space-x-3 mb-3 hover:bg-gray-50 rounded-lg p-2 -m-2 transition"
                  >
                    <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-200">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={recommendation.recommender.photo}
                        alt={recommendation.recommender.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 hover:text-heading">{recommendation.recommender.name}</p>
                      <div className="flex items-center space-x-1 mt-1">
                        <svg className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <span className="text-sm font-semibold text-gray-700">
                          {recommendation.recommender.score.toFixed(1)}/5
                        </span>
                      </div>

                      {/* Expertise Badges */}
                      {recommendation.recommender.topSubcategories && recommendation.recommender.topSubcategories.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                          {recommendation.recommender.topSubcategories.map((subcat: any, index: number) => (
                            <span
                              key={subcat.subcategory}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${index === 0
                                ? 'bg-yellow-100 text-yellow-800 border border-yellow-300'
                                : index === 1
                                  ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                  : 'bg-purple-100 text-purple-800 border border-purple-300'
                                }`}
                              title={subcat.categoryName
                                ? `${subcat.categoryName} • ${subcat.displayName} (${subcat.count} öneri)`
                                : `${subcat.count} öneri`}
                            >
                              {index === 0 && (
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              )}
                              {subcat.categoryName && subcat.displayName
                                ? `${subcat.displayName}`
                                : subcat.displayName}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>

                {/* Rate Recommender Section */}
                <RateRecommender recommendationId={recommendation.id} disabled={recommendation.isPaid && !canViewPaid} />

                {/* Paid Content Purchase */}
                {recommendation.isPaid && !canViewPaid && (
                  <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-gray-700 mb-2">
                      Bu öneri ücretlidir. Öneriyi görüntülemek için ödeme yapmanız gerekmektedir.
                    </p>
                    <Link
                      href={`/purchase/${recommendation.id}`}
                      className="block w-full text-center bg-accent text-white py-3 rounded-lg font-semibold hover:bg-accent-dark transition"
                    >
                      Öneriyi Satın Al (₺{recommendation.price?.toLocaleString()})
                    </Link>
                  </div>
                )}
                {recommendation.isPaid && canViewPaid && (
                  <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm font-semibold">
                    Bu öneri satın alındı. İçeriğe erişebilirsiniz.
                  </div>
                )}

                {/* View Other Recommendations */}
                <Link
                  href={`/user/${recommendation.recommender.id || recommendation.recommender.name.toLowerCase().replace(/\s+/g, '-')}`}
                  className="block w-full text-center py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition mb-3"
                >
                  Diğer Önerilerini Gör →
                </Link>

                {/* Request Recommendation */}
                <Link
                  href={`/request/new?targetUser=${recommendation.recommender.id || recommendation.recommender.name.toLowerCase().replace(/\s+/g, '-')}`}
                  className="block w-full text-center py-3 bg-brand text-white rounded-lg font-semibold hover:bg-brand-dark transition"
                >
                  {recommendation.recommender.name}'ten Öneri İste
                </Link>

                <div className="mt-6 pt-6 border-t border-gray-200">
                  <p className="text-sm text-gray-500">
                    Bu öneri şartlarımızı ihlal ediyorsa bildirin
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  )
}

