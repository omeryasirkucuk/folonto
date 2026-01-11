'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import Sidebar from '@/components/Sidebar'

interface RequestDetail {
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
  closedAt: string | null
  closedBy: string | null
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
  responses: Array<{
    id: string
    title: string
    description: string
    isPaid: boolean
    price: number | null
    images: string[]
    createdAt: string
    user: {
      id: string
      name: string
      image: string | null
      score: number
    }
  }>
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
  'open': 'bg-green-100 text-green-700 border-green-200',
  'answered': 'bg-blue-100 text-blue-700 border-blue-200',
  'closed': 'bg-secondary text-gray-600 border-gray-200',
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

export default function RequestDetailPage() {
  const { data: session } = useSession()
  const params = useParams()
  const router = useRouter()
  const [request, setRequest] = useState<RequestDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (params.id) {
      fetchRequest()
    }
  }, [params.id])

  const fetchRequest = async () => {
    try {
      const response = await fetch(`/api/requests/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setRequest(data)
      } else {
        setError('Talep bulunamadı')
      }
    } catch (err) {
      setError('Bir hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  const handleCloseRequest = async () => {
    if (!confirm('Bu talebi kapatmak istediğinize emin misiniz?')) return

    try {
      const response = await fetch(`/api/requests/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'closed' }),
      })

      if (response.ok) {
        fetchRequest()
      }
    } catch (err) {
      console.error('Error closing request:', err)
    }
  }

  const handleDeleteRequest = async () => {
    if (!confirm('Bu talebi silmek istediğinize emin misiniz?')) return

    try {
      const response = await fetch(`/api/requests/${params.id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        router.push('/requests')
      }
    } catch (err) {
      console.error('Error deleting request:', err)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary">
        <div className="flex justify-center items-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-heading"></div>
        </div>
      </div>
    )
  }

  if (error || !request) {
    return (
      <div className="min-h-screen bg-secondary">
        <main className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-background-light rounded-lg shadow p-8 text-center">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">Talep Bulunamadı</h1>
            <p className="text-gray-600 mb-6">{error || 'Bu talep mevcut değil veya silinmiş olabilir.'}</p>
            <Link
              href="/requests"
              className="inline-block bg-brand text-white px-6 py-3 rounded-lg font-semibold hover:bg-brand-dark transition"
            >
              Taleplere Dön
            </Link>
          </div>
        </main>
      </div>
    )
  }

  const isOwner = session?.user?.id === request.requester.id
  const isTarget = request.targetUser?.id === session?.user?.id
  const canRespond = session?.user &&
    session.user.id !== request.requester.id &&
    request.status === 'open' &&
    (!request.targetUser || isTarget)

  const handleRejectRequest = async () => {
    if (!confirm('Bu talebi reddetmek istediğinize emin misiniz?')) return

    try {
      const response = await fetch(`/api/requests/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'closed', closeReason: 'Hedef kullanıcı tarafından reddedildi' }),
      })

      if (response.ok) {
        fetchRequest()
      }
    } catch (err) {
      console.error('Error rejecting request:', err)
    }
  }

  return (
    <div className="flex min-h-screen bg-secondary">
      <Sidebar />
      <div className="flex-1">
        <main className="container mx-auto px-4 py-6">
          <div className="w-full">
            <div className="mb-4">
              <Link href="/requests" className="text-text hover:underline text-sm">
                ← Taleplere Dön
              </Link>
            </div>

            {/* Main Content */}
            <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              {/* Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium border ${statusColors[request.status]}`}>
                        {statusNames[request.status]}
                      </span>
                      {request.status === 'closed' && request.closeReason && (
                        <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                          Admin Tarafından Kapatıldı
                        </span>
                      )}
                      <span className="px-3 py-1 bg-secondary text-gray-600 rounded text-sm font-medium">
                        {categoryNames[request.category] || request.category}
                      </span>
                      {request.subcategory && (
                        <span className="px-3 py-1 bg-secondary text-gray-500 rounded text-sm">
                          {request.subcategory}
                        </span>
                      )}
                    </div>

                    <h1 className="text-2xl font-bold text-gray-800 mb-2">
                      {request.title}
                    </h1>

                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      {request.city && (
                        <span className="flex items-center space-x-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          </svg>
                          <span>{request.district ? `${request.district}, ${request.city}` : request.city}</span>
                        </span>
                      )}
                      <span>{formatDate(request.createdAt)}</span>
                    </div>
                  </div>

                  {request.budget && (
                    <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-center">
                      <p className="text-xs text-green-600 mb-1">Bütçe</p>
                      <p className="text-xl font-bold text-green-700">₺{request.budget.toLocaleString()}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="p-6 border-b border-gray-200">
                {request.status === 'closed' && request.closeReason && (
                  <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm font-semibold text-red-800 mb-1">Talep Kapatıldı</p>
                    <p className="text-sm text-red-700">{request.closeReason}</p>
                  </div>
                )}
                <h2 className="text-lg font-semibold text-gray-800 mb-3">Talep Detayı</h2>
                <p className="text-text-light whitespace-pre-wrap leading-relaxed">
                  {request.description}
                </p>
              </div>

              {/* Requester Info */}
              <div className="p-6 bg-secondary">
                <h3 className="text-sm font-semibold text-gray-600 mb-3">Talep Eden</h3>
                <Link
                  href={`/user/${request.requester.id}`}
                  className="flex items-center space-x-3 hover:bg-secondary p-2 rounded-lg transition -m-2"
                >
                  <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-200">
                    <Image
                      src={request.requester.image || '/default-avatar.png'}
                      alt={request.requester.name}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{request.requester.name}</p>
                    <div className="flex items-center space-x-1">
                      <svg className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="text-sm text-gray-600">{request.requester.score.toFixed(1)}/5</span>
                    </div>
                  </div>
                </Link>
              </div>

              {/* Actions */}
              {/* Actions */}
              {(isOwner || isTarget) && request.status !== 'closed' && (
                <div className="p-6 border-t border-gray-200 flex space-x-4">
                  {isOwner && (
                    <button
                      onClick={handleCloseRequest}
                      className="px-4 py-2 bg-secondary text-text-light rounded-lg hover:bg-gray-200 transition text-sm font-medium"
                    >
                      Talebi Kapat
                    </button>
                  )}
                  {isTarget && (
                    <button
                      onClick={handleRejectRequest}
                      className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition text-sm font-medium"
                    >
                      Talebi Reddet
                    </button>
                  )}
                  {isOwner && (
                    <button
                      onClick={handleDeleteRequest}
                      className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition text-sm font-medium"
                    >
                      Talebi Sil
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Response Section */}
            <div className="mt-6">
              {canRespond && (
                <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Bu Talebe Yanıt Ver</h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Bu talebe uygun bir öneriniz varsa, yeni bir öneri oluşturarak yanıt verebilirsiniz.
                  </p>
                  <Link
                    href={`/post?requestId=${request.id}&category=${request.category}&subcategory=${request.subcategory || ''}`}
                    className="inline-block bg-brand text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-brand-dark transition"
                  >
                    Öneri Oluştur
                  </Link>
                </div>
              )}

              {/* Responses List */}
              <div className="bg-background-light rounded-lg shadow-sm border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-800">
                    Yanıtlar ({request.responses.length})
                  </h3>
                </div>

                {request.responses.length === 0 ? (
                  <div className="p-12 text-center">
                    <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                    </svg>
                    <p className="text-gray-500">Henüz yanıt verilmemiş</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {request.responses.map((response) => (
                      <Link
                        key={response.id}
                        href={`/listing/${response.id}`}
                        className="block p-6 hover:bg-secondary transition"
                      >
                        <div className="flex space-x-4">
                          {response.images.length > 0 && (
                            <div className="relative w-24 h-24 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                              <Image
                                src={response.images[0]}
                                alt={response.title}
                                fill
                                className={`object-cover ${response.isPaid ? 'blur-sm' : ''}`}
                                sizes="96px"
                              />
                              {response.isPaid && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20">
                                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                  </svg>
                                </div>
                              )}
                            </div>
                          )}

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              {response.isPaid && (
                                <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs font-medium rounded">
                                  ÜCRETLİ
                                </span>
                              )}
                              <h4 className="font-semibold text-gray-800 truncate">
                                {response.title}
                              </h4>
                            </div>

                            <p className={`text-sm text-gray-600 line-clamp-2 mb-2 ${response.isPaid ? 'blur-sm select-none' : ''}`}>
                              {response.description}
                            </p>

                            <div className="flex items-center space-x-3 text-sm">
                              <div className="flex items-center space-x-1">
                                <div className="relative w-5 h-5 rounded-full overflow-hidden bg-gray-200">
                                  <Image
                                    src={response.user.image || '/default-avatar.png'}
                                    alt={response.user.name}
                                    fill
                                    className="object-cover"
                                    sizes="20px"
                                  />
                                </div>
                                <span className="text-gray-600">{response.user.name}</span>
                              </div>
                              {response.isPaid && response.price && (
                                <span className="text-green-600 font-semibold">₺{response.price.toLocaleString()}</span>
                              )}
                              <span className="text-gray-400">{formatDate(response.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

