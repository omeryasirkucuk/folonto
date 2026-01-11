import Link from 'next/link'
import { notFound } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import RecommendationCard from '@/components/ListingCard'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/authOptions'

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

async function getUserAndRecommendations(userId: string, currentUserId?: string) {
  // Try to fetch from database
  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        recommendations: {
          where: {
            status: 'active',
            // Exclude recommendations that were rejected by admin
            OR: [
              { adminStatus: null },
              { adminStatus: { not: 'rejected' } },
            ],
          },
          include: {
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
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!dbUser) {
      return null
    }

    // Get current user's purchases if logged in
    const purchasedIds = new Set<string>()
    if (currentUserId) {
      const purchases = await prisma.purchase.findMany({
        where: { userId: currentUserId },
        select: { recommendationId: true }
      })
      purchases.forEach(p => purchasedIds.add(p.recommendationId))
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

    // Calculate subcategory expertise (top subcategories by recommendation count)
    // Only count recommendations that have a subcategory
    // First, collect all unique subcategory slugs that need lookup
    const subcategorySlugsToLookup = new Set<string>()
    const categorySlugsToLookup = new Set<string>()

    for (const rec of dbUser.recommendations) {
      if (rec.subcategory && !rec.subcategoryRef) {
        subcategorySlugsToLookup.add(rec.subcategory)
      }
      if (rec.category && !rec.categoryRef) {
        categorySlugsToLookup.add(rec.category)
      }
    }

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

    for (const rec of dbUser.recommendations) {
      const subcatKey = rec.subcategoryId || rec.subcategory
      if (!subcatKey) continue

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
    }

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

    const recommendations = await Promise.all(
      dbUser.recommendations.map(async (rec) => {
        const categoryName = rec.categoryRef
          ? decodeHtmlEntities(rec.categoryRef.name)
          : (await getCategoryName(rec.category)) || (categoryNames[rec.category] || rec.category)

        const subcategoryName = rec.subcategoryRef
          ? decodeHtmlEntities(rec.subcategoryRef.name)
          : (await getSubcategoryName(rec.subcategory, rec.categoryId)) || (rec.subcategory ? (subcategoryNames[rec.subcategory] || rec.subcategory) : undefined)

        const isPurchasedResult = purchasedIds.has(rec.id)

        return {
          id: rec.id,
          title: rec.title,
          isPaid: rec.isPaid,
          isPurchased: isPurchasedResult,
          price: rec.price,
          location: rec.district ? `${rec.district} / ${rec.city}` : rec.city,
          image: rec.images.length > 0 ? rec.images[0] : 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
          category: categoryName || rec.category,
          subcategory: subcategoryName || rec.subcategory || undefined,
          date: formatDate(rec.createdAt),
          recommender: {
            id: dbUser.id,
            name: dbUser.name || 'Kullanıcı',
            photo: dbUser.image || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
            score: dbUser.score || 4.5,
          },
        }
      })
    )

    return {
      user: {
        id: dbUser.id,
        name: dbUser.name || 'Kullanıcı',
        photo: dbUser.image || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
        score: dbUser.score || 4.5,
        totalRecommendations: dbUser.recommendations.length,
        joinDate: dbUser.createdAt.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }),
        bio: '',
        topSubcategories,
      },
      recommendations,
    }
  } catch (error) {
    console.error('Error fetching user:', error)
    return null
  }
}

export const revalidate = 0

export default async function UserProfilePage({
  params,
}: {
  params: { id: string }
}) {
  const session = await getServerSession(authOptions)
  const data = await getUserAndRecommendations(params.id, session?.user?.id)

  if (!data) {
    notFound()
  }

  const { user, recommendations } = data

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 bg-secondary min-h-[calc(100vh-64px)]">
        <div className="w-full px-4 py-6">
          {/* Breadcrumb */}
          <nav className="mb-6">
            <ol className="flex items-center space-x-2 text-sm text-gray-500">
              <li><Link href="/" className="hover:text-text">Ana Sayfa</Link></li>
              <li>/</li>
              <li className="text-text font-medium">{user.name}</li>
            </ol>
          </nav>

          {/* User Profile Header */}
          <div className="bg-background-light rounded-lg border border-gray-200 p-6 mb-6">
            <div className="flex items-start space-x-6">
              <div className="relative w-24 h-24 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={user.photo}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-text mb-2">{user.name}</h1>
                <div className="flex items-center space-x-4 mb-3">
                  <div className="flex items-center space-x-1">
                    <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="font-semibold text-text-light">{user.score.toFixed(1)}/5</span>
                  </div>
                  <span className="text-gray-400">•</span>
                  <span className="text-gray-600">{user.totalRecommendations} öneri</span>
                  <span className="text-gray-400">•</span>
                  <span className="text-gray-600">Üye: {user.joinDate}</span>
                </div>

                {/* Expertise Badges */}
                {user.topSubcategories && user.topSubcategories.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="text-sm text-gray-500 font-medium">Uzmanlık Alanları:</span>
                    {user.topSubcategories.map((subcat: any, index: number) => (
                      <span
                        key={subcat.subcategory}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${index === 0
                          ? 'bg-yellow-100 text-yellow-800 border border-yellow-300'
                          : index === 1
                            ? 'bg-blue-100 text-blue-800 border border-blue-300'
                            : 'bg-purple-100 text-purple-800 border border-purple-300'
                          }`}
                        title={`${subcat.count} öneri`}
                      >
                        {index === 0 && (
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        )}
                        {subcat.displayName}
                        <span className="text-xs opacity-75">({subcat.count})</span>
                      </span>
                    ))}
                  </div>
                )}

                {user.bio && (
                  <p className="text-gray-600">{user.bio}</p>
                )}

                <div className="mt-4">
                  <Link
                    href={`/request/new?targetUser=${user.id}`}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-brand text-white font-semibold rounded-lg hover:bg-brand-dark transition"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    {user.name}'ten öneri talep et
                  </Link>
                  <p className="text-xs text-gray-500 mt-2">
                    Bu talep sana özel olur; sadece sen ve {user.name} görebilir.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* User Recommendations */}
          <div className="mb-6">
            <h2 className="text-xl font-bold text-text mb-4">
              {user.name} Tarafından Paylaşılan Öneriler
            </h2>

            {recommendations.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {recommendations.map((rec: any) => (
                  <RecommendationCard
                    key={rec.id}
                    id={rec.id}
                    title={rec.title}
                    isPaid={rec.isPaid}
                    isPurchased={rec.isPurchased}
                    price={rec.price}
                    location={rec.location}
                    image={rec.image}
                    category={rec.category}
                    subcategory={rec.subcategory}
                    date={rec.date}
                    recommender={rec.recommender}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-background-light rounded-lg border border-gray-200 p-12 text-center">
                <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <p className="text-gray-500">Bu kullanıcı henüz öneri paylaşmamış.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
