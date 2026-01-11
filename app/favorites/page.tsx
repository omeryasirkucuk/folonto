'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import Pagination from '@/components/Pagination'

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
  'restaurants': 'Restoran & Kafe',
  'vacation': 'Tatil Yerleri',
  'events': 'Etkinlikler',
  'stores': 'Mağazalar',
  'vehicle-listings': 'Araç İlanları',
  'real-estate-listings': 'Emlak İlanları',
  'job-listings': 'İş İlanları',
  'other-listings': 'Diğer İlanlar',
}

interface FavoriteItem {
  id: string
  title: string
  isPaid: boolean
  price?: number | null
  city?: string | null
  district?: string | null
  category: string
  subcategory?: string | null
  images: string[]
  createdAt: string
  isPurchased?: boolean
  user: {
    id: string
    name: string
    image: string | null
    score: number
  }
}

export default function FavoritesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [favorites, setFavorites] = useState<FavoriteItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [total, setTotal] = useState(0)
  const itemsPerPage = 20

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
      return
    }
    if (status === 'authenticated') {
      fetchFavorites()
    }
  }, [status, router])

  const fetchFavorites = async (page: number = currentPage) => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      params.append('page', page.toString())
      params.append('limit', itemsPerPage.toString())
      
      const res = await fetch(`/api/favorites?${params.toString()}`)
      if (!res.ok) {
        throw new Error('Favoriler yüklenemedi')
      }
      const data = await res.json()
      setFavorites(data.favorites || data)
      setTotal(data.total || data.length || 0)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    fetchFavorites(page)
  }

  const removeFavorite = async (id: string) => {
    try {
      const res = await fetch('/api/favorites', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recommendationId: id }),
      })
      if (res.ok) {
        setFavorites((prev) => prev.filter((f) => f.id !== id))
      }
    } catch (err) {
      // ignore
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-secondary flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-heading"></div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-screen bg-secondary py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <ol className="flex items-center space-x-2 text-sm text-gray-500">
            <li><Link href="/" className="hover:text-text">Ana Sayfa</Link></li>
            <li>/</li>
            <li className="text-text font-medium">Favorilerim</li>
          </ol>
        </nav>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-text">Favorilerim</h1>
            <p className="text-gray-500 mt-1">{favorites.length} öneri favorilerinizde</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
            {error}
          </div>
        )}

        {/* Favorites Grid */}
        {favorites.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.map((fav) => (
              <div key={fav.id} className="bg-background-light rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition group">
                {/* Image */}
                <div className="relative h-48 bg-secondary">
                  <Image
                    src={(fav.images && fav.images[0]) || '/default-placeholder.png'}
                    alt={fav.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className={`object-cover ${fav.isPaid && !fav.isPurchased ? 'blur-sm' : ''}`}
                  />
                  {fav.isPaid && !fav.isPurchased && (
                    <span className="absolute top-2 left-2 bg-accent text-white text-xs font-bold px-2 py-1 rounded shadow-md">
                      ÜCRETLİ
                    </span>
                  )}
                  {fav.isPaid && fav.isPurchased && (
                    <span className="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded shadow-md flex items-center gap-1">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      SATIN ALINDI
                    </span>
                  )}
                  <button
                    onClick={() => removeFavorite(fav.id)}
                    className="absolute top-2 right-2 p-2 bg-background-light rounded-full shadow-md text-red-500 hover:bg-red-50 transition opacity-0 group-hover:opacity-100"
                    title="Favorilerden çıkar"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-xs bg-secondary text-gray-600 px-2 py-0.5 rounded">
                      {categoryNames[fav.category] || fav.category}
                    </span>
                    {fav.subcategory && (
                      <span className="text-xs bg-secondary text-gray-500 px-2 py-0.5 rounded">
                        {subcategoryNames[fav.subcategory] || fav.subcategory}
                      </span>
                    )}
                  </div>
                  
                  <Link href={`/listing/${fav.id}`}>
                    <h3 className="text-lg font-semibold text-text hover:text-text transition">{fav.title}</h3>
                  </Link>

                  <div className="flex items-center space-x-1 mt-2 text-sm text-gray-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                  <span>{fav.district ? `${fav.district} / ${fav.city || ''}` : (fav.city || 'Konum yok')}</span>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center overflow-hidden">
                        {fav.user.image ? (
                          <Image
                            src={fav.user.image}
                            alt={fav.user.name}
                            width={32}
                            height={32}
                            className="object-cover"
                          />
                        ) : (
                          <span className="text-sm font-bold text-text">
                            {fav.user.name.charAt(0)}
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-text">{fav.user.name}</p>
                        <div className="flex items-center text-xs text-gray-500">
                          <svg className="w-3 h-3 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          {fav.user.score}/5
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-gray-400">
                      {new Date(fav.createdAt).toLocaleDateString('tr-TR')}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            </div>
            <Pagination
              currentPage={currentPage}
              totalPages={Math.ceil(total / itemsPerPage)}
              totalItems={total}
              itemsPerPage={itemsPerPage}
              onPageChange={handlePageChange}
            />
          </>
        ) : (
          <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <svg className="w-20 h-20 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            <h3 className="text-lg font-medium text-text mb-2">Henüz favori yok</h3>
            <p className="text-gray-500 mb-6">Beğendiğiniz önerileri favorilere ekleyerek daha sonra kolayca bulabilirsiniz.</p>
            <Link
              href="/"
              className="inline-flex items-center px-4 py-2 bg-brand text-white rounded-lg hover:bg-brand transition font-medium"
            >
              Önerileri Keşfet
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

