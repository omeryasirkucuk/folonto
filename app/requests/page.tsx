'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import Image from 'next/image'
import Sidebar from '@/components/Sidebar'
import Pagination from '@/components/Pagination'

interface RequestItem {
  id: string
  title: string
  description: string
  category: string
  subcategory: string | null
  city: string | null
  district: string | null
  budget: number | null
  isPublic: boolean
  status: string
  closeReason: string | null
  createdAt: string
  requester: {
    id: string
    name: string
    image: string | null
    score: number
  }
  targetUser: {
    id: string
    name: string
    image: string | null
    score: number
  } | null
  _count: {
    responses: number
  }
}

const categoryNames: Record<string, string> = {
  'products': 'Ürünler',
  'books-media': 'Kitap & Medya',
  'services': 'Hizmetler',
  'places': 'Mekan',
  'listing-recommendations': 'İlan Önerileri',
  'other': 'Diğer',
}

const statusColors: Record<string, string> = {
  'open': 'bg-green-100 text-green-700',
  'answered': 'bg-blue-100 text-blue-700',
  'closed': 'bg-secondary text-gray-600',
}

const statusNames: Record<string, string> = {
  'open': 'Açık',
  'answered': 'Yanıtlandı',
  'closed': 'Kapatıldı',
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffHours < 1) return 'Az önce'
  if (diffHours < 24) return `${diffHours} saat önce`
  if (diffDays < 7) return `${diffDays} gün önce`
  return date.toLocaleDateString('tr-TR')
}

export default function RequestsPage() {
  const { data: session } = useSession()
  const [requests, setRequests] = useState<RequestItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'pool' | 'open' | 'private' | 'answered'>('pool')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [total, setTotal] = useState(0)
  const itemsPerPage = 20

  useEffect(() => {
    setCurrentPage(1) // Filter değiştiğinde sayfayı sıfırla
    fetchRequests(1)
  }, [filter, categoryFilter, session])

  const fetchRequests = async (page: number = currentPage) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      // Only add status filter for 'open' filter, not for 'private' (private should show all statuses)
      if (filter === 'open') {
        params.append('status', 'open')
      }
      if (filter) params.append('filter', filter)
      if (categoryFilter) params.append('category', categoryFilter)
      params.append('page', page.toString())
      params.append('limit', itemsPerPage.toString())

      const response = await fetch(`/api/requests?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setRequests(data.requests || data)
        setTotal(data.total || data.length || 0)
      }
    } catch (error) {
      console.error('Error fetching requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    fetchRequests(page)
  }

  return (
    <div className="flex min-h-screen bg-secondary">
      <Sidebar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-6">
          <div className="w-full">
            {/* Header */}
            <header className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Öneri Talepleri</h1>
                <p className="text-gray-600 mt-1 text-sm sm:text-base">Kullanıcıların öneri beklediği talepler</p>
              </div>
              {session?.user && (
                <Link
                  href="/request/new"
                  className="bg-brand text-white px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg font-semibold hover:bg-brand-dark transition flex items-center justify-center space-x-2 w-full sm:w-auto"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span>Talep Oluştur</span>
                </Link>
              )}
            </header>
            
            {/* Filters */}
            <section className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-4 mb-6" aria-label="Filtreler">
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 items-stretch sm:items-center">
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFilter('pool')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      filter === 'pool' 
                        ? 'bg-brand text-white' 
                        : 'bg-secondary text-text-light hover:bg-gray-200'
                    }`}
                  >
                    Talep Havuzu
                  </button>
                  <button
                    onClick={() => setFilter('open')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      filter === 'open' 
                        ? 'bg-brand text-white' 
                        : 'bg-secondary text-text-light hover:bg-gray-200'
                    }`}
                  >
                    Açık Talepler
                  </button>
                  {session?.user && (
                    <>
                      <button
                        onClick={() => setFilter('private')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                          filter === 'private' 
                            ? 'bg-brand text-white' 
                            : 'bg-secondary text-text-light hover:bg-gray-200'
                        }`}
                      >
                        Bana Özel
                      </button>
                      <button
                        onClick={() => setFilter('answered')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                          filter === 'answered' 
                            ? 'bg-brand text-white' 
                            : 'bg-secondary text-text-light hover:bg-gray-200'
                        }`}
                      >
                        Yanıtladıklarım
                      </button>
                    </>
                  )}
                </div>
                
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand focus:border-transparent w-full sm:w-auto"
                >
                  <option value="">Tüm Kategoriler</option>
                  {Object.entries(categoryNames).map(([key, name]) => (
                    <option key={key} value={key}>{name}</option>
                  ))}
                </select>
              </div>
            </section>
            
            {/* Requests List */}
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-heading"></div>
              </div>
            ) : requests.length === 0 ? (
              <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-lg font-semibold text-text-light mb-2">Henüz talep yok</h3>
                <p className="text-gray-500 mb-4">İlk öneri talebini sen oluştur!</p>
                {session?.user && (
                  <Link
                    href="/request/new"
                    className="inline-block bg-brand text-white px-6 py-3 rounded-lg font-semibold hover:bg-brand-dark transition"
                  >
                    Talep Oluştur
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {requests.map((request) => (
                  <Link
                    key={request.id}
                    href={`/request/${request.id}`}
                    className="block bg-background-light rounded-lg shadow-sm border border-gray-200 p-5 hover:shadow-md hover:border-gray-300 transition"
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[request.status]}`}>
                            {statusNames[request.status]}
                          </span>
                          {request.status === 'closed' && request.closeReason && (
                            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              Admin Tarafından Kapatıldı
                            </span>
                          )}
                          <span className="px-2.5 py-1 bg-secondary text-gray-600 rounded text-xs font-medium">
                            {categoryNames[request.category] || request.category}
                          </span>
                          {request.subcategory && (
                            <span className="px-2.5 py-1 bg-secondary text-gray-500 rounded text-xs">
                              {request.subcategory}
                            </span>
                          )}
                        </div>
                        
                        <h3 className="text-lg font-semibold text-gray-800 mb-2 hover:text-text">
                          {request.title}
                        </h3>
                        
                        <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                          {request.description}
                        </p>
                        
                        {request.status === 'closed' && request.closeReason && (
                          <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-sm font-semibold text-red-800 mb-1">Talep Kapatıldı</p>
                            <p className="text-sm text-red-700">{request.closeReason}</p>
                          </div>
                        )}
                        
                        <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-sm text-gray-500">
                          {request.city && (
                            <span className="flex items-center space-x-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              <span>{request.district ? `${request.district}, ${request.city}` : request.city}</span>
                            </span>
                          )}
                          {request.budget && (
                            <span className="flex items-center space-x-1 text-green-600 font-medium">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <span>Bütçe: ₺{request.budget.toLocaleString()}</span>
                            </span>
                          )}
                          <span>{formatDate(request.createdAt)}</span>
                        </div>
                      </div>
                      
                      <div className="w-full sm:w-auto sm:ml-6 flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3 sm:space-y-3">
                        {/* Requester */}
                        <div className="flex items-center space-x-2">
                          <div className="relative w-8 h-8 rounded-full overflow-hidden bg-gray-200">
                            <Image
                              src={request.requester.image || '/default-avatar.png'}
                              alt={request.requester.name}
                              fill
                              className="object-cover"
                              sizes="32px"
                            />
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-text-light">{request.requester.name}</p>
                            <div className="flex items-center space-x-1">
                              <svg className="w-3 h-3 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                              <span className="text-xs text-gray-500">{request.requester.score.toFixed(1)}</span>
                            </div>
                          </div>
                        </div>
                        
                        {/* Response Count */}
                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                          </svg>
                          <span>{request._count.responses} yanıt</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            
            {/* Pagination */}
            {!loading && requests.length > 0 && (
              <Pagination
                currentPage={currentPage}
                totalPages={Math.ceil(total / itemsPerPage)}
                totalItems={total}
                itemsPerPage={itemsPerPage}
                onPageChange={handlePageChange}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

