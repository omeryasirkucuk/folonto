'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import Pagination from '@/components/Pagination'

interface Recommendation {
  id: string
  title: string
  description: string
  category: string
  subcategory: string | null
  city: string
  district: string | null
  images: string[]
  isPaid: boolean
  price: number | null
  sourceLink: string | null
  status: string
  createdAt: string
  user: {
    id: string
    name: string
    image: string | null
    score: number
  }
}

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

function formatDate(dateString: string): string {
  const date = new Date(dateString)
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

export default function MyRecommendationsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'active' | 'pending' | 'archived'>('active')
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [archiveConfirm, setArchiveConfirm] = useState<string | null>(null)
  const [archiving, setArchiving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [activating, setActivating] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [total, setTotal] = useState(0)
  const itemsPerPage = 20

  const fetchRecommendations = useCallback(async (page: number) => {
    if (!session?.user?.id) return

    try {
      setLoading(true)
      const params = new URLSearchParams()
      params.append('userId', session.user.id)
      params.append('page', page.toString())
      params.append('limit', itemsPerPage.toString())
      
      const response = await fetch(`/api/recommendations?${params.toString()}`)
      const data = await response.json()

      if (response.ok) {
        setRecommendations(data.recommendations || [])
        setTotal(data.total || 0)
      } else {
        setError(data.error || 'Öneriler yüklenirken hata oluştu')
      }
    } catch (err) {
      setError('Öneriler yüklenirken hata oluştu')
    } finally {
      setLoading(false)
    }
  }, [session?.user?.id])

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (session?.user?.id) {
      fetchRecommendations(currentPage)
    }
  }, [session?.user?.id, currentPage, fetchRecommendations])

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleArchive = async (id: string) => {
    if (archiving) return

    try {
      setArchiving(true)
      const response = await fetch(`/api/recommendations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'archived' }),
      })

      if (response.ok) {
        // Update status to archived in local state
        setRecommendations(prev => prev.map(r => 
          r.id === id ? { ...r, status: 'archived' } : r
        ))
        setArchiveConfirm(null)
      } else {
        const data = await response.json()
        alert(data.error || 'Arşivleme işlemi başarısız')
      }
    } catch (err) {
      alert('Arşivleme işlemi sırasında bir hata oluştu')
    } finally {
      setArchiving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (deleting) return

    try {
      setDeleting(true)
      const response = await fetch(`/api/recommendations/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        // Remove from local state
        setRecommendations(prev => prev.filter(r => r.id !== id))
        setDeleteConfirm(null)
      } else {
        const data = await response.json()
        alert(data.error || 'Silme işlemi başarısız')
      }
    } catch (err) {
      alert('Silme işlemi sırasında bir hata oluştu')
    } finally {
      setDeleting(false)
    }
  }

  const handleActivate = async (id: string) => {
    if (activating) return

    try {
      setActivating(true)
      const response = await fetch(`/api/recommendations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'active' }),
      })

      if (response.ok) {
        // Update status to active in local state
        setRecommendations(prev => prev.map(r => 
          r.id === id ? { ...r, status: 'active' } : r
        ))
      } else {
        const data = await response.json()
        alert(data.error || 'Aktifleştirme işlemi başarısız')
      }
    } catch (err) {
      alert('Aktifleştirme işlemi sırasında bir hata oluştu')
    } finally {
      setActivating(false)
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

  const filteredRecommendations = recommendations.filter(r => r.status === activeTab)

  return (
    <div className="min-h-screen bg-secondary py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <ol className="flex items-center space-x-2 text-sm text-gray-500">
            <li><Link href="/" className="hover:text-text">Ana Sayfa</Link></li>
            <li>/</li>
            <li className="text-text font-medium">Önerilerim</li>
          </ol>
        </nav>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-text">Önerilerim</h1>
          <Link
            href="/post"
            className="px-4 py-2 bg-brand text-white rounded-lg hover:bg-brand-dark transition font-medium flex items-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Yeni Öneri</span>
          </Link>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Tabs */}
        <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('active')}
              className={`flex-1 py-3 text-sm font-medium transition ${
                activeTab === 'active'
                  ? 'text-text border-b-2 border-heading'
                  : 'text-gray-500 hover:text-text-light'
              }`}
            >
              Aktif ({recommendations.filter(r => r.status === 'active').length})
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`flex-1 py-3 text-sm font-medium transition ${
                activeTab === 'pending'
                  ? 'text-text border-b-2 border-heading'
                  : 'text-gray-500 hover:text-text-light'
              }`}
            >
              Beklemede ({recommendations.filter(r => r.status === 'pending').length})
            </button>
            <button
              onClick={() => setActiveTab('archived')}
              className={`flex-1 py-3 text-sm font-medium transition ${
                activeTab === 'archived'
                  ? 'text-text border-b-2 border-heading'
                  : 'text-gray-500 hover:text-text-light'
              }`}
            >
              Arşiv ({recommendations.filter(r => r.status === 'archived').length})
            </button>
          </div>
        </div>

        {/* Recommendations List */}
        {filteredRecommendations.length > 0 ? (
          <>
            <div className="space-y-4">
              {filteredRecommendations.map((rec) => (
              <div key={rec.id} className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition">
                <div className="flex items-start gap-4">
                  {/* Image */}
                  <div className="relative w-32 h-24 flex-shrink-0 bg-secondary rounded-lg overflow-hidden">
                    {rec.images && rec.images.length > 0 ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={rec.images[0]}
                          alt={rec.title}
                          className="w-full h-full object-cover"
                        />
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    {rec.isPaid && (
                      <span className="absolute top-1 left-1 bg-accent text-white text-xs font-bold px-2 py-0.5 rounded shadow-md">
                        ÜCRETLİ
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="text-lg font-semibold text-text truncate flex-1">{rec.title}</h3>
                        {rec.isPaid && rec.price && (
                          <span className="text-lg font-bold text-green-600 whitespace-nowrap ml-2">₺{rec.price.toLocaleString()}</span>
                        )}
                      </div>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs bg-secondary text-gray-600 px-2 py-0.5 rounded">
                          {categoryNames[rec.category] || rec.category}
                        </span>
                        {rec.subcategory && (
                          <span className="text-xs bg-secondary text-gray-500 px-2 py-0.5 rounded">
                            {subcategoryNames[rec.subcategory] || rec.subcategory}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500">
                        <span className="flex items-center">
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          {rec.district ? `${rec.district} / ${rec.city}` : rec.city}
                        </span>
                        <span>{formatDate(rec.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2 flex-shrink-0">
                    <Link
                      href={`/listing/${rec.id}`}
                      className="p-2 text-gray-400 hover:text-text transition"
                      title="Görüntüle"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </Link>
                    {activeTab !== 'archived' && (
                      <Link
                        href={`/post/edit/${rec.id}`}
                        className="p-2 text-gray-400 hover:text-text transition"
                        title="Düzenle"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </Link>
                    )}
                    
                    {/* Active Tab: Archive + Delete buttons */}
                    {activeTab === 'active' && (
                      <>
                        {archiveConfirm === rec.id ? (
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={() => handleArchive(rec.id)}
                              disabled={archiving}
                              className="p-2 bg-orange-500 text-white rounded hover:bg-orange-600 transition text-xs"
                            >
                              {archiving ? '...' : 'Evet'}
                            </button>
                            <button
                              onClick={() => setArchiveConfirm(null)}
                              className="p-2 bg-gray-300 text-text-light rounded hover:bg-gray-400 transition text-xs"
                            >
                              İptal
                            </button>
                          </div>
                        ) : deleteConfirm === rec.id ? (
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={() => handleDelete(rec.id)}
                              disabled={deleting}
                              className="p-2 bg-red-500 text-white rounded hover:bg-red-600 transition text-xs"
                            >
                              {deleting ? '...' : 'Evet'}
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(null)}
                              className="p-2 bg-gray-300 text-text-light rounded hover:bg-gray-400 transition text-xs"
                            >
                              İptal
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => setArchiveConfirm(rec.id)}
                              className="p-2 text-gray-400 hover:text-orange-500 transition"
                              title="Arşivle"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                              </svg>
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(rec.id)}
                              className="p-2 text-gray-400 hover:text-red-500 transition"
                              title="Sil"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </>
                        )}
                      </>
                    )}

                    {/* Archived Tab: Activate + Delete buttons */}
                    {activeTab === 'archived' && (
                      <>
                        {deleteConfirm === rec.id ? (
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={() => handleDelete(rec.id)}
                              disabled={deleting}
                              className="p-2 bg-red-500 text-white rounded hover:bg-red-600 transition text-xs"
                            >
                              {deleting ? '...' : 'Evet'}
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(null)}
                              className="p-2 bg-gray-300 text-text-light rounded hover:bg-gray-400 transition text-xs"
                            >
                              İptal
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => handleActivate(rec.id)}
                              disabled={activating}
                              className="p-2 text-gray-400 hover:text-green-500 transition disabled:opacity-50"
                              title="Tekrar Aktifleştir"
                            >
                              {activating ? (
                                <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                              ) : (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              )}
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(rec.id)}
                              className="p-2 text-gray-400 hover:text-red-500 transition"
                              title="Kalıcı Olarak Sil"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </>
                        )}
                      </>
                    )}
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <h3 className="text-lg font-medium text-text mb-2">Henüz öneri yok</h3>
            <p className="text-gray-500 mb-6">İlk önerinizi paylaşarak başlayın!</p>
            <Link
              href="/post"
              className="inline-flex items-center px-4 py-2 bg-brand text-white rounded-lg hover:bg-brand-dark transition font-medium"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Öneri Paylaş
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
