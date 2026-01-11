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
  'hotels': 'Oteller',
  'vehicle-listings': 'Araç İlanları',
  'real-estate-listings': 'Emlak İlanları',
  'job-listings': 'İş İlanları',
  'other-listings': 'Diğer İlanlar',
}

interface PurchaseItem {
  id: string
  title: string
  category: string
  subcategory: string | null
  images: string[]
  price: number | null
  purchaseId: string
  amount: number
  status: string
  createdAt: string
  user: {
    id: string
    name: string
    image: string | null
    score: number
  }
}

export default function PurchasesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [purchases, setPurchases] = useState<PurchaseItem[]>([])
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
      fetchPurchases()
    }
  }, [status, router, currentPage])

  const fetchPurchases = async (page: number = currentPage) => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      params.append('page', page.toString())
      params.append('limit', itemsPerPage.toString())
      
      const res = await fetch(`/api/purchases?${params.toString()}`)
      if (!res.ok) {
        throw new Error('Satın almalar yüklenemedi')
      }
      const data = await res.json()
      setPurchases(data.purchases || [])
      setTotal(data.total || 0)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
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

  const totalSpent = purchases.reduce((sum, p) => sum + (p.amount || 0), 0)

  return (
    <div className="min-h-screen bg-secondary py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <ol className="flex items-center space-x-2 text-sm text-gray-500">
            <li><Link href="/" className="hover:text-text">Ana Sayfa</Link></li>
            <li>/</li>
            <li className="text-text font-medium">Satın Aldıklarım</li>
          </ol>
        </nav>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-text">Satın Aldıklarım</h1>
            <p className="text-gray-500 mt-1">{total} ücretli öneri satın aldınız</p>
          </div>
          <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 px-4 py-3">
            <p className="text-sm text-gray-500">Toplam Harcama</p>
            <p className="text-2xl font-bold text-green-600">₺{totalSpent}</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
            {error}
          </div>
        )}

        {/* Purchases List */}
        {purchases.length > 0 ? (
          <>
            <div className="space-y-4">
              {purchases.map((purchase) => (
                <div key={purchase.id} className="bg-background-light rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition">
                  <div className="flex items-start p-4">
                    {/* Image */}
                    <div className="relative w-32 h-24 flex-shrink-0 bg-secondary rounded-lg overflow-hidden">
                      {purchase.images && purchase.images.length > 0 ? (
                        <Image
                          src={purchase.images[0]}
                          alt={purchase.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 ml-4 min-w-0">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="text-xs bg-secondary text-gray-600 px-2 py-0.5 rounded">{categoryNames[purchase.category] || purchase.category}</span>
                            {purchase.subcategory && (
                              <span className="text-xs bg-secondary text-gray-500 px-2 py-0.5 rounded">{subcategoryNames[purchase.subcategory] || purchase.subcategory}</span>
                            )}
                          </div>
                          <Link href={`/listing/${purchase.id}`}>
                            <h3 className="text-lg font-semibold text-text hover:text-text transition">{purchase.title}</h3>
                          </Link>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-green-600">₺{purchase.amount || purchase.price || 0}</p>
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            Tamamlandı
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center overflow-hidden">
                              {purchase.user.image ? (
                                <Image
                                  src={purchase.user.image}
                                  alt={purchase.user.name}
                                  width={32}
                                  height={32}
                                  className="object-cover"
                                />
                              ) : (
                                <span className="text-sm font-bold text-text">
                                  {purchase.user.name.charAt(0)}
                                </span>
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-text">{purchase.user.name}</p>
                              <div className="flex items-center text-xs text-gray-500">
                                <svg className="w-3 h-3 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                                {purchase.user.score.toFixed(1)}/5
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="text-sm text-gray-500">
                          <span>Satın Alım: {new Date(purchase.createdAt).toLocaleDateString('tr-TR')}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="bg-secondary px-4 py-3 flex items-center justify-end space-x-3 border-t border-gray-100">
                    <Link
                      href={`/listing/${purchase.id}`}
                      className="px-4 py-2 text-sm font-medium text-text hover:text-text transition"
                    >
                      İçeriği Görüntüle
                    </Link>
                    <button className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition">
                      Fatura İndir
                    </button>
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <h3 className="text-lg font-medium text-text mb-2">Henüz satın alma yok</h3>
            <p className="text-gray-500 mb-6">Ücretli önerileri satın alarak değerli içeriklere erişebilirsiniz.</p>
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

