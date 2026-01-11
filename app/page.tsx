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

async function getRecommendations(userId?: string) {
  try {
    // Get all active category and subcategory IDs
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

    const dbRecommendations = await prisma.recommendation.findMany({
      where: {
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
          // Only include recommendations from active categories
          {
            OR: [
              { categoryId: { in: activeCategoryIds } },
              { category: { in: activeCategorySlugs } },
            ],
          },
          // Only include recommendations from active subcategories (or no subcategory)
          {
            OR: [
              { subcategoryId: null },
              { subcategoryId: { in: activeSubcategoryIds } },
              { subcategory: null },
              { subcategory: { in: activeSubcategorySlugs } },
            ],
          },
        ],
      },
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
        purchases: userId ? {
          where: {
            userId: userId
          }
        } : false
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 40,
    })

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

    // Transform DB recommendations to match the expected format
    const transformedRecommendations = await Promise.all(
      dbRecommendations.map(async (rec) => {
        const categoryName = rec.categoryRef 
          ? decodeHtmlEntities(rec.categoryRef.name) 
          : (await getCategoryName(rec.category)) || (categoryNames[rec.category] || rec.category)
        
        const subcategoryName = rec.subcategoryRef 
          ? decodeHtmlEntities(rec.subcategoryRef.name) 
          : (await getSubcategoryName(rec.subcategory, rec.categoryId)) || (rec.subcategory ? (subcategoryNames[rec.subcategory] || rec.subcategory) : undefined)

        return {
          id: rec.id,
          title: rec.title,
          isPaid: rec.isPaid,
          isPurchased: rec.purchases && rec.purchases.length > 0,
          price: rec.price || undefined,
          location: rec.district ? `${rec.district} / ${rec.city}` : rec.city,
          image: rec.images && rec.images.length > 0 ? rec.images[0] : 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
          category: categoryName || rec.category,
          subcategory: subcategoryName || rec.subcategory || undefined,
          date: formatDate(rec.createdAt),
          user: {
            name: rec.user.name,
            photo: rec.user.image || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100',
            score: rec.user.score || 4.5,
          },
        }
      })
    )

    return transformedRecommendations
  } catch (error) {
    console.error('Error fetching recommendations:', error)
    return []
  }
}

export const revalidate = 0 // Disable caching for now

export default async function Home() {
  const session = await getServerSession(authOptions)
  const recommendations = await getRecommendations(session?.user?.id)

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 bg-secondary min-h-[calc(100vh-64px)]">
        <div className="w-full px-4 py-6">
          <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <h1 className="text-2xl font-bold text-text">Öne Çıkan Öneriler</h1>
            <a
              href="/listings"
              className="text-brand hover:text-brand-dark font-semibold text-sm whitespace-nowrap"
            >
              Tüm önerileri görüntüle →
            </a>
          </header>

          {/* Promotional Banner */}
          <section className="bg-highlight p-6 rounded-lg mb-6 text-center border border-highlight-dark" aria-label="Platform tanıtımı">
            <p className="text-text font-medium">
              İnsanların birbirine öneriler paylaştığı platform. Ücretsiz veya ücretli önerilerle değerli içeriklere ulaşın.
            </p>
          </section>

          {/* Recommendations Grid */}
          <section aria-label="Öneriler listesi">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {recommendations.map((recommendation) => (
                <RecommendationCard key={recommendation.id} {...recommendation} />
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
