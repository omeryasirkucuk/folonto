'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'react-toastify'
import Image from 'next/image'

interface User {
  id: string
  name: string
  email: string
  phone: string | null
  image: string | null
  score: number
  isAdmin: boolean
  createdAt: string
  _count: {
    recommendations: number
    favorites: number
    purchases: number
    requestsMade: number
  }
}

interface Recommendation {
  id: string
  title: string
  description: string
  category: string
  subcategory: string | null
  status: string
  adminStatus: string | null
  adminReason: string | null
  isPaid: boolean
  price: number | null
  city: string | null
  createdAt: string
  user: {
    id: string
    name: string
    email: string
    image: string | null
  }
  _count: {
    favorites: number
    purchases: number
    views: number
  }
}

interface Category {
  id: string
  slug: string
  name: string
  icon: string | null
  order: number
  isActive: boolean
  showOnHomepage: boolean
  showInPostForm: boolean
  subcategories: Subcategory[]
}

interface Subcategory {
  id: string
  slug: string
  name: string
  order: number
  isActive: boolean
}

interface Request {
  id: string
  title: string
  description: string
  category: string
  subcategory: string | null
  categoryName?: string
  subcategoryName?: string | null
  status: string
  closeReason: string | null
  createdAt: string
  requester: {
    id: string
    name: string
    email: string
    image: string | null
  }
  targetUser: {
    id: string
    name: string
    email: string
    image: string | null
  } | null
  _count: {
    responses: number
  }
}

type Tab = 'users' | 'recommendations' | 'requests' | 'categories'

const categoryNames: Record<string, string> = {
  'products': 'Ürünler',
  'books-media': 'Kitap & Medya',
  'services': 'Hizmetler',
  'places': 'Mekan',
  'listing-recommendations': 'İlan Önerileri',
  'other': 'Diğer',
}

export default function AdminPanel() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<Tab>('users')
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  // Users state
  const [users, setUsers] = useState<User[]>([])
  const [usersPage, setUsersPage] = useState(1)
  const [usersTotal, setUsersTotal] = useState(0)
  const [usersSearch, setUsersSearch] = useState('')
  const [usersLoading, setUsersLoading] = useState(false)

  // Recommendations state
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [recommendationsPage, setRecommendationsPage] = useState(1)
  const [recommendationsTotal, setRecommendationsTotal] = useState(0)
  const [recommendationsSearch, setRecommendationsSearch] = useState('')
  const [recommendationsStatus, setRecommendationsStatus] = useState('all')
  const [recommendationsLoading, setRecommendationsLoading] = useState(false)

  // Requests state
  const [requests, setRequests] = useState<Request[]>([])
  const [requestsPage, setRequestsPage] = useState(1)
  const [requestsTotal, setRequestsTotal] = useState(0)
  const [requestsSearch, setRequestsSearch] = useState('')
  const [requestsStatus, setRequestsStatus] = useState('all')
  const [requestsLoading, setRequestsLoading] = useState(false)

  // Categories state
  const [categories, setCategories] = useState<Category[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false)

  // Reject modal state
  const [rejectModalOpen, setRejectModalOpen] = useState(false)
  const [rejectingRecommendation, setRejectingRecommendation] = useState<Recommendation | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  // Close request modal state
  const [closeRequestModalOpen, setCloseRequestModalOpen] = useState(false)
  const [closingRequest, setClosingRequest] = useState<Request | null>(null)
  const [closeRequestReason, setCloseRequestReason] = useState('')

  // Check admin access
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
      return
    }

    if (status === 'authenticated' && session?.user) {
      const checkAdmin = async () => {
        try {
          const res = await fetch('/api/admin/users?page=1&limit=1')
          if (res.status === 403 || res.status === 401) {
            toast.error('Bu sayfaya erişim yetkiniz yok')
            router.push('/')
            return
          }
          if (!res.ok) throw new Error('Admin kontrolü başarısız')
          setIsAdmin(true)
          setLoading(false)
          // Load categories count immediately
          fetchCategories()
        } catch (error) {
          console.error(error)
          toast.error('Admin kontrolü yapılamadı')
          router.push('/')
        }
      }
      checkAdmin()
    }
  }, [status, session, router])

  // Fetch users
  const fetchUsers = async (page: number = 1, search: string = '') => {
    setUsersLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
      })
      if (search) params.append('search', search)

      const res = await fetch(`/api/admin/users?${params}`)
      if (!res.ok) throw new Error('Kullanıcılar yüklenemedi')
      const data = await res.json()
      setUsers(data.users)
      setUsersTotal(data.pagination.total)
    } catch (error) {
      console.error(error)
      toast.error('Kullanıcılar yüklenirken bir hata oluştu')
    } finally {
      setUsersLoading(false)
    }
  }

  // Fetch recommendations
  const fetchRecommendations = async (page: number = 1, search: string = '', status: string = 'all') => {
    setRecommendationsLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
      })
      if (search) params.append('search', search)
      if (status !== 'all') params.append('status', status)

      const res = await fetch(`/api/admin/recommendations?${params}`)
      if (!res.ok) throw new Error('Öneriler yüklenemedi')
      const data = await res.json()
      setRecommendations(data.recommendations)
      setRecommendationsTotal(data.pagination.total)
    } catch (error) {
      console.error(error)
      toast.error('Öneriler yüklenirken bir hata oluştu')
    } finally {
      setRecommendationsLoading(false)
    }
  }

  // Fetch requests
  const fetchRequests = async (page: number = 1, search: string = '', status: string = 'all') => {
    setRequestsLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
      })
      if (search) params.append('search', search)
      if (status !== 'all') params.append('status', status)

      const res = await fetch(`/api/admin/requests?${params}`)
      if (!res.ok) throw new Error('Talepler yüklenemedi')
      const data = await res.json()
      setRequests(data.requests)
      setRequestsTotal(data.pagination.total)
    } catch (error) {
      console.error(error)
      toast.error('Talepler yüklenirken bir hata oluştu')
    } finally {
      setRequestsLoading(false)
    }
  }

  // Load all data on initial load (for tab badges)
  useEffect(() => {
    if (!isAdmin) return

    // Fetch all data for tab badges
    fetchUsers(1, '')
    fetchRecommendations(1, '', 'all')
    fetchRequests(1, '', 'all')
    fetchCategories()
  }, [isAdmin])

  // Load data when tab changes (for search/filter/pagination)
  useEffect(() => {
    if (!isAdmin) return

    if (activeTab === 'users' && usersPage > 1) {
      fetchUsers(usersPage, usersSearch)
    } else if (activeTab === 'recommendations' && (recommendationsPage > 1 || recommendationsSearch || recommendationsStatus !== 'all')) {
      fetchRecommendations(recommendationsPage, recommendationsSearch, recommendationsStatus)
    } else if (activeTab === 'requests') {
      // Always fetch requests when tab is active
      fetchRequests(requestsPage, requestsSearch, requestsStatus)
    }
  }, [activeTab, usersPage, usersSearch, recommendationsPage, recommendationsSearch, recommendationsStatus, requestsPage, requestsSearch, requestsStatus, isAdmin])

  // Fetch categories
  const fetchCategories = async () => {
    setCategoriesLoading(true)
    try {
      const res = await fetch('/api/admin/categories')
      if (!res.ok) throw new Error('Kategoriler yüklenemedi')
      const data = await res.json()
      setCategories(data.categories)
    } catch (error) {
      console.error(error)
      toast.error('Kategoriler yüklenirken bir hata oluştu')
    } finally {
      setCategoriesLoading(false)
    }
  }

  // Handle user admin toggle
  const handleToggleAdmin = async (userId: string, currentIsAdmin: boolean) => {
    if (!confirm(`Bu kullanıcıyı ${currentIsAdmin ? 'admin yetkisinden çıkarmak' : 'admin yapmak'} istediğinize emin misiniz?`)) {
      return
    }

    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, isAdmin: !currentIsAdmin }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'İşlem başarısız')
      }

      toast.success(`Kullanıcı ${!currentIsAdmin ? 'admin yapıldı' : 'admin yetkisi kaldırıldı'}`)
      fetchUsers(usersPage, usersSearch)
    } catch (error: any) {
      toast.error(error.message || 'İşlem başarısız')
    }
  }

  // Handle delete user
  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!confirm(`${userName} kullanıcısını silmek istediğinize emin misiniz? Bu işlem geri alınamaz!`)) {
      return
    }

    try {
      const res = await fetch(`/api/admin/users?userId=${userId}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Silme başarısız')
      }

      toast.success('Kullanıcı silindi')
      fetchUsers(usersPage, usersSearch)
    } catch (error: any) {
      toast.error(error.message || 'Silme başarısız')
    }
  }

  // Handle recommendation status change
  const handleRecommendationStatus = async (recommendationId: string, newStatus: string) => {
    try {
      const res = await fetch('/api/admin/recommendations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recommendationId, status: newStatus }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'İşlem başarısız')
      }

      toast.success('Öneri durumu güncellendi')
      fetchRecommendations(recommendationsPage, recommendationsSearch, recommendationsStatus)
    } catch (error: any) {
      toast.error(error.message || 'İşlem başarısız')
    }
  }

  // Handle reject recommendation (open modal)
  const handleRejectRecommendation = (rec: Recommendation) => {
    setRejectingRecommendation(rec)
    setRejectReason('')
    setRejectModalOpen(true)
  }

  // Submit reject recommendation
  const handleSubmitReject = async () => {
    if (!rejectingRecommendation) return

    if (!rejectReason.trim() || rejectReason.trim().length < 10) {
      toast.error('Sebep en az 10 karakter olmalıdır')
      return
    }

    try {
      const res = await fetch(`/api/admin/recommendations/${rejectingRecommendation.id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: rejectReason.trim() }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'İşlem başarısız')
      }

      toast.success('Öneri pasife çekildi')
      setRejectModalOpen(false)
      setRejectingRecommendation(null)
      setRejectReason('')
      fetchRecommendations(recommendationsPage, recommendationsSearch, recommendationsStatus)
    } catch (error: any) {
      toast.error(error.message || 'İşlem başarısız')
    }
  }

  // Handle approve recommendation
  const handleApproveRecommendation = async (recommendationId: string) => {
    try {
      const res = await fetch(`/api/admin/recommendations/${recommendationId}/reject`, {
        method: 'PATCH',
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'İşlem başarısız')
      }

      toast.success('Öneri onaylandı ve aktifleştirildi')
      fetchRecommendations(recommendationsPage, recommendationsSearch, recommendationsStatus)
    } catch (error: any) {
      toast.error(error.message || 'İşlem başarısız')
    }
  }

  // Handle delete recommendation
  const handleDeleteRecommendation = async (recommendationId: string, title: string) => {
    if (!confirm(`"${title}" önerisini silmek istediğinize emin misiniz? Bu işlem geri alınamaz!`)) {
      return
    }

    try {
      const res = await fetch(`/api/admin/recommendations?recommendationId=${recommendationId}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Silme başarısız')
      }

      toast.success('Öneri silindi')
      fetchRecommendations(recommendationsPage, recommendationsSearch, recommendationsStatus)
    } catch (error: any) {
      toast.error(error.message || 'Silme başarısız')
    }
  }

  // Handle close request (open modal)
  const handleCloseRequest = (req: Request) => {
    setClosingRequest(req)
    setCloseRequestReason('')
    setCloseRequestModalOpen(true)
  }

  // Submit close request
  const handleSubmitCloseRequest = async () => {
    if (!closingRequest) return

    if (!closeRequestReason.trim() || closeRequestReason.trim().length < 10) {
      toast.error('Sebep en az 10 karakter olmalıdır')
      return
    }

    try {
      const res = await fetch('/api/admin/requests', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          requestId: closingRequest.id, 
          status: 'closed',
          reason: closeRequestReason.trim(),
        }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'İşlem başarısız')
      }

      toast.success('Talep kapatıldı')
      setCloseRequestModalOpen(false)
      setClosingRequest(null)
      setCloseRequestReason('')
      fetchRequests(requestsPage, requestsSearch, requestsStatus)
    } catch (error: any) {
      toast.error(error.message || 'İşlem başarısız')
    }
  }

  // Handle request status change (for opening)
  const handleRequestStatus = async (requestId: string, newStatus: string) => {
    try {
      const res = await fetch('/api/admin/requests', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, status: newStatus }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'İşlem başarısız')
      }

      toast.success('Talep durumu güncellendi')
      fetchRequests(requestsPage, requestsSearch, requestsStatus)
    } catch (error: any) {
      toast.error(error.message || 'İşlem başarısız')
    }
  }

  // Handle delete request
  const handleDeleteRequest = async (requestId: string, title: string) => {
    if (!confirm(`"${title}" talebini silmek istediğinize emin misiniz? Bu işlem geri alınamaz!`)) {
      return
    }

    try {
      const res = await fetch(`/api/admin/requests?requestId=${requestId}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Silme başarısız')
      }

      toast.success('Talep silindi')
      fetchRequests(requestsPage, requestsSearch, requestsStatus)
    } catch (error: any) {
      toast.error(error.message || 'Silme başarısız')
    }
  }

  if (loading || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand mx-auto mb-4"></div>
          <p className="text-gray-600">Yükleniyor...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {/* Header */}
          <div className="px-6 py-4 border-b bg-gradient-to-r from-blue-600 to-blue-700">
            <h1 className="text-2xl font-bold text-white">Admin Paneli</h1>
            <p className="text-blue-100 text-sm mt-1">Sistem yönetimi ve kullanıcı yönetimi</p>
          </div>

          {/* Tabs */}
          <div className="border-b flex">
            <button
              onClick={() => {
                setActiveTab('users')
                fetchUsers(1, usersSearch)
              }}
              className={`px-6 py-4 font-medium transition-colors ${
                activeTab === 'users'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Kullanıcılar ({usersTotal})
            </button>
            <button
              onClick={() => {
                setActiveTab('recommendations')
                fetchRecommendations(1, recommendationsSearch, recommendationsStatus)
              }}
              className={`px-6 py-4 font-medium transition-colors ${
                activeTab === 'recommendations'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Öneriler ({recommendationsTotal})
            </button>
            <button
              onClick={() => {
                setActiveTab('requests')
                // Always fetch requests when tab is clicked
                fetchRequests(1, requestsSearch, requestsStatus)
              }}
              className={`px-6 py-4 font-medium transition-colors ${
                activeTab === 'requests'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Talepler ({requestsTotal})
            </button>
            <button
              onClick={() => {
                setActiveTab('categories')
                fetchCategories()
              }}
              className={`px-6 py-4 font-medium transition-colors ${
                activeTab === 'categories'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Kategoriler ({categories.length})
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Users Tab */}
            {activeTab === 'users' && (
              <div>
                <div className="mb-4 flex gap-4">
                  <input
                    type="text"
                    placeholder="Kullanıcı ara (isim, email)..."
                    value={usersSearch}
                    onChange={(e) => {
                      setUsersSearch(e.target.value)
                      setUsersPage(1)
                    }}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        fetchUsers(1, usersSearch)
                      }
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => fetchUsers(1, usersSearch)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Ara
                  </button>
                </div>

                {usersLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  </div>
                ) : (
                  <>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kullanıcı</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">İstatistikler</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durum</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">İşlemler</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {users.map((user) => (
                            <tr key={user.id} className="hover:bg-gray-50">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                  {user.image ? (
                                    <Image
                                      src={user.image}
                                      alt={user.name}
                                      width={40}
                                      height={40}
                                      className="rounded-full"
                                    />
                                  ) : (
                                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                                      <span className="text-gray-600 font-medium">
                                        {user.name.charAt(0).toUpperCase()}
                                      </span>
                                    </div>
                                  )}
                                  <div>
                                    <div className="font-medium text-gray-900">{user.name}</div>
                                    <div className="text-sm text-gray-500">Skor: {user.score.toFixed(1)}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600">{user.email}</td>
                              <td className="px-4 py-3 text-sm text-gray-600">
                                <div className="space-y-1">
                                  <div>Öneriler: {user._count.recommendations}</div>
                                  <div>Favoriler: {user._count.favorites}</div>
                                  <div>Satın Almalar: {user._count.purchases}</div>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                {user.isAdmin ? (
                                  <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                                    Admin
                                  </span>
                                ) : (
                                  <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
                                    Kullanıcı
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleToggleAdmin(user.id, user.isAdmin)}
                                    className={`px-3 py-1 text-xs rounded ${
                                      user.isAdmin
                                        ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                                        : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                                    }`}
                                  >
                                    {user.isAdmin ? 'Admin Kaldır' : 'Admin Yap'}
                                  </button>
                                  {user.id !== session?.user?.id && (
                                    <button
                                      onClick={() => handleDeleteUser(user.id, user.name)}
                                      className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200"
                                    >
                                      Sil
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {users.length === 0 && (
                      <div className="text-center py-8 text-gray-500">Kullanıcı bulunamadı</div>
                    )}

                    {/* Pagination */}
                    {Math.ceil(usersTotal / 20) > 1 && (
                      <div className="mt-4 flex justify-center gap-2">
                        <button
                          onClick={() => {
                            const newPage = usersPage - 1
                            if (newPage >= 1) {
                              setUsersPage(newPage)
                              fetchUsers(newPage, usersSearch)
                            }
                          }}
                          disabled={usersPage === 1}
                          className="px-4 py-2 border rounded-lg disabled:opacity-50"
                        >
                          Önceki
                        </button>
                        <span className="px-4 py-2">
                          Sayfa {usersPage} / {Math.ceil(usersTotal / 20)}
                        </span>
                        <button
                          onClick={() => {
                            const newPage = usersPage + 1
                            if (newPage <= Math.ceil(usersTotal / 20)) {
                              setUsersPage(newPage)
                              fetchUsers(newPage, usersSearch)
                            }
                          }}
                          disabled={usersPage >= Math.ceil(usersTotal / 20)}
                          className="px-4 py-2 border rounded-lg disabled:opacity-50"
                        >
                          Sonraki
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Recommendations Tab */}
            {activeTab === 'recommendations' && (
              <div>
                <div className="mb-4 flex gap-4">
                  <input
                    type="text"
                    placeholder="Öneri ara..."
                    value={recommendationsSearch}
                    onChange={(e) => setRecommendationsSearch(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        fetchRecommendations(1, recommendationsSearch, recommendationsStatus)
                      }
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <select
                    value={recommendationsStatus}
                    onChange={(e) => {
                      setRecommendationsStatus(e.target.value)
                      setRecommendationsPage(1)
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">Tüm Durumlar</option>
                    <option value="active">Aktif</option>
                    <option value="archived">Arşivlenmiş</option>
                  </select>
                  <button
                    onClick={() => fetchRecommendations(1, recommendationsSearch, recommendationsStatus)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Ara
                  </button>
                </div>

                {recommendationsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  </div>
                ) : (
                  <>
                    <div className="space-y-4">
                      {recommendations.map((rec) => (
                        <div key={rec.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Link 
                                  href={`/listing/${rec.id}`}
                                  target="_blank"
                                  className="font-semibold text-blue-600 hover:text-blue-800 hover:underline"
                                >
                                  {rec.title}
                                </Link>
                                <span className={`px-2 py-1 text-xs rounded ${
                                  rec.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                }`}>
                                  {rec.status === 'active' ? 'Aktif' : 'Arşivlenmiş'}
                                </span>
                                {rec.adminStatus === 'rejected' && (
                                  <span className="px-2 py-1 text-xs rounded bg-red-100 text-red-800">
                                    Admin Pasife Çekti
                                  </span>
                                )}
                              </div>
                              {rec.adminReason && (
                                <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                                  <strong>Admin Sebebi:</strong> {rec.adminReason}
                                </div>
                              )}
                              <p className="text-sm text-gray-600 mb-2 line-clamp-2">{rec.description}</p>
                              <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                                <span>Kategori: {categoryNames[rec.category] || rec.category}</span>
                                {rec.subcategory && <span>Alt Kategori: {rec.subcategory}</span>}
                                {rec.city && <span>Şehir: {rec.city}</span>}
                                {rec.isPaid && rec.price && <span>Fiyat: {rec.price} ₺</span>}
                                <span>Favoriler: {rec._count.favorites}</span>
                                <span>Görüntülenme: {rec._count.views}</span>
                              </div>
                              <div className="mt-2 text-sm text-gray-500">
                                Oluşturan: {rec.user.name} ({rec.user.email})
                              </div>
                            </div>
                            <div className="flex flex-col gap-2 ml-4">
                              {rec.adminStatus === 'rejected' ? (
                                <button
                                  onClick={() => handleApproveRecommendation(rec.id)}
                                  className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200"
                                >
                                  Aktive Et
                                </button>
                              ) : rec.status === 'active' ? (
                                <>
                                  <button
                                    onClick={() => handleRejectRecommendation(rec)}
                                    className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200"
                                  >
                                    Pasife Çek
                                  </button>
                                  <button
                                    onClick={() => handleRecommendationStatus(rec.id, 'archived')}
                                    className="px-3 py-1 text-xs bg-orange-100 text-orange-700 rounded hover:bg-orange-200"
                                  >
                                    Arşivle
                                  </button>
                                </>
                              ) : (
                                <button
                                  onClick={() => handleRecommendationStatus(rec.id, 'active')}
                                  className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200"
                                >
                                  Aktifleştir
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteRecommendation(rec.id, rec.title)}
                                className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200"
                              >
                                Sil
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {recommendations.length === 0 && (
                      <div className="text-center py-8 text-gray-500">Öneri bulunamadı</div>
                    )}

                    {/* Pagination */}
                    {Math.ceil(recommendationsTotal / 20) > 1 && (
                      <div className="mt-4 flex justify-center gap-2">
                        <button
                          onClick={() => {
                            const newPage = recommendationsPage - 1
                            if (newPage >= 1) {
                              setRecommendationsPage(newPage)
                              fetchRecommendations(newPage, recommendationsSearch, recommendationsStatus)
                            }
                          }}
                          disabled={recommendationsPage === 1}
                          className="px-4 py-2 border rounded-lg disabled:opacity-50"
                        >
                          Önceki
                        </button>
                        <span className="px-4 py-2">
                          Sayfa {recommendationsPage} / {Math.ceil(recommendationsTotal / 20)}
                        </span>
                        <button
                          onClick={() => {
                            const newPage = recommendationsPage + 1
                            if (newPage <= Math.ceil(recommendationsTotal / 20)) {
                              setRecommendationsPage(newPage)
                              fetchRecommendations(newPage, recommendationsSearch, recommendationsStatus)
                            }
                          }}
                          disabled={recommendationsPage >= Math.ceil(recommendationsTotal / 20)}
                          className="px-4 py-2 border rounded-lg disabled:opacity-50"
                        >
                          Sonraki
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Requests Tab */}
            {activeTab === 'requests' && (
              <div>
                <div className="mb-4 flex gap-4">
                  <input
                    type="text"
                    placeholder="Talep ara..."
                    value={requestsSearch}
                    onChange={(e) => setRequestsSearch(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        fetchRequests(1, requestsSearch, requestsStatus)
                      }
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <select
                    value={requestsStatus}
                    onChange={(e) => {
                      setRequestsStatus(e.target.value)
                      setRequestsPage(1)
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">Tüm Durumlar</option>
                    <option value="open">Açık</option>
                    <option value="closed">Kapalı</option>
                  </select>
                  <button
                    onClick={() => fetchRequests(1, requestsSearch, requestsStatus)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Ara
                  </button>
                </div>

                {requestsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  </div>
                ) : (
                  <>
                    <div className="space-y-4">
                      {requests.map((req) => (
                        <div key={req.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Link 
                                  href={`/request/${req.id}`}
                                  target="_blank"
                                  className="font-semibold text-blue-600 hover:text-blue-800 hover:underline"
                                >
                                  {req.title}
                                </Link>
                                <span className={`px-2 py-1 text-xs rounded ${
                                  req.status === 'open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                }`}>
                                  {req.status === 'open' ? 'Açık' : 'Kapalı'}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600 mb-2 line-clamp-2">{req.description}</p>
                              {req.status === 'closed' && req.closeReason && (
                                <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                                  <strong>Kapatılma Sebebi:</strong> {req.closeReason}
                                </div>
                              )}
                              <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                                <span>Kategori: {req.categoryName || categoryNames[req.category] || req.category}</span>
                                {req.subcategoryName && <span>Alt Kategori: {req.subcategoryName}</span>}
                                <span>Yanıtlar: {req._count.responses}</span>
                              </div>
                              <div className="mt-2 text-sm text-gray-500">
                                Talep Eden: {req.requester.name} ({req.requester.email})
                                {req.targetUser && (
                                  <> → {req.targetUser.name} ({req.targetUser.email})</>
                                )}
                              </div>
                            </div>
                            <div className="flex flex-col gap-2 ml-4">
                              {req.status === 'open' ? (
                                <button
                                  onClick={() => handleCloseRequest(req)}
                                  className="px-3 py-1 text-xs bg-orange-100 text-orange-700 rounded hover:bg-orange-200"
                                >
                                  Kapat
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleRequestStatus(req.id, 'open')}
                                  className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200"
                                >
                                  Aç
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteRequest(req.id, req.title)}
                                className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200"
                              >
                                Sil
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {requests.length === 0 && (
                      <div className="text-center py-8 text-gray-500">Talep bulunamadı</div>
                    )}

                    {/* Pagination */}
                    {Math.ceil(requestsTotal / 20) > 1 && (
                      <div className="mt-4 flex justify-center gap-2">
                        <button
                          onClick={() => {
                            const newPage = requestsPage - 1
                            if (newPage >= 1) {
                              setRequestsPage(newPage)
                              fetchRequests(newPage, requestsSearch, requestsStatus)
                            }
                          }}
                          disabled={requestsPage === 1}
                          className="px-4 py-2 border rounded-lg disabled:opacity-50"
                        >
                          Önceki
                        </button>
                        <span className="px-4 py-2">
                          Sayfa {requestsPage} / {Math.ceil(requestsTotal / 20)}
                        </span>
                        <button
                          onClick={() => {
                            const newPage = requestsPage + 1
                            if (newPage <= Math.ceil(requestsTotal / 20)) {
                              setRequestsPage(newPage)
                              fetchRequests(newPage, requestsSearch, requestsStatus)
                            }
                          }}
                          disabled={requestsPage >= Math.ceil(requestsTotal / 20)}
                          className="px-4 py-2 border rounded-lg disabled:opacity-50"
                        >
                          Sonraki
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Categories Tab */}
            {activeTab === 'categories' && (
              <div>
                <div className="mb-4 flex justify-between items-center">
                  <h2 className="text-xl font-semibold">Kategori Yönetimi</h2>
                  <button
                    onClick={() => {
                      setEditingCategory(null)
                      setIsCategoryModalOpen(true)
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    + Yeni Kategori
                  </button>
                </div>

                {categoriesLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="text-gray-600 mt-2">Kategoriler yükleniyor...</p>
                  </div>
                ) : categories.length === 0 ? (
                  <div className="text-center py-12">
                    <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                    <p className="text-gray-500 text-lg mb-2">Henüz kategori bulunmuyor</p>
                    <p className="text-gray-400 text-sm mb-4">İlk kategoriyi oluşturmak için yukarıdaki butona tıklayın</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {categories.map((category) => (
                      <div key={category.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-2xl">{category.icon || '📁'}</span>
                              <h3 className="font-semibold text-lg">{category.name}</h3>
                              {!category.isActive && (
                                <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                                  Pasif
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-500">Slug: <code className="bg-gray-100 px-1 rounded">{category.slug}</code></p>
                            <p className="text-sm text-gray-500">Sıra: {category.order}</p>
                            <div className="flex gap-2 mt-1">
                              {category.showOnHomepage && (
                                <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded">Ana Sayfa</span>
                              )}
                              {category.showInPostForm && (
                                <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded">Öneri Formu</span>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setEditingCategory(category)
                                setIsCategoryModalOpen(true)
                              }}
                              className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                            >
                              Düzenle
                            </button>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <h4 className="text-sm font-medium mb-2 text-gray-700">
                            Alt Kategoriler ({category.subcategories.length}):
                          </h4>
                          {category.subcategories.length === 0 ? (
                            <p className="text-sm text-gray-400 italic">Alt kategori bulunmuyor</p>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {category.subcategories.map((sub) => (
                                <span
                                  key={sub.id}
                                  className={`px-2 py-1 text-xs rounded ${
                                    sub.isActive
                                      ? 'bg-blue-100 text-blue-700'
                                      : 'bg-gray-100 text-gray-500'
                                  }`}
                                >
                                  {sub.name}
                                  {!sub.isActive && ' (Pasif)'}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      {rejectModalOpen && rejectingRecommendation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4">Öneriyi Pasife Çek</h3>
            <p className="text-sm text-gray-600 mb-2">
              <strong>{rejectingRecommendation.title}</strong> önerisini pasife çekmek için bir sebep belirtin.
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Sebep (en az 10 karakter)..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 mb-4"
              rows={4}
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setRejectModalOpen(false)
                  setRejectingRecommendation(null)
                  setRejectReason('')
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                İptal
              </button>
              <button
                onClick={handleSubmitReject}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Pasife Çek
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Close Request Modal */}
      {closeRequestModalOpen && closingRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4">Talebi Kapat</h3>
            <p className="text-sm text-gray-600 mb-2">
              <strong>{closingRequest.title}</strong> talebini kapatmak için bir sebep belirtin.
            </p>
            <textarea
              value={closeRequestReason}
              onChange={(e) => setCloseRequestReason(e.target.value)}
              placeholder="Sebep (en az 10 karakter)..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 mb-4"
              rows={4}
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setCloseRequestModalOpen(false)
                  setClosingRequest(null)
                  setCloseRequestReason('')
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                İptal
              </button>
              <button
                onClick={handleSubmitCloseRequest}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {isCategoryModalOpen && (
        <CategoryModal
          category={editingCategory}
          onClose={() => {
            setIsCategoryModalOpen(false)
            setEditingCategory(null)
          }}
          onSave={async (categoryData: any) => {
            console.log('onSave called with:', categoryData)
            try {
              const res = await fetch('/api/admin/categories', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(categoryData),
              })

              console.log('Response status:', res.status)

              if (!res.ok) {
                const error = await res.json()
                console.error('API error:', error)
                throw new Error(error.error || 'Kaydetme başarısız')
              }

              const result = await res.json()
              console.log('Success:', result)

              toast.success('Kategori kaydedildi')
              setIsCategoryModalOpen(false)
              setEditingCategory(null)
              fetchCategories()
            } catch (error: any) {
              console.error('Category save error:', error)
              toast.error(error.message || 'Kaydetme başarısız')
            }
          }}
        />
      )}
    </div>
  )
}

// Category Modal Component
function CategoryModal({ category, onClose, onSave }: { category: Category | null, onClose: () => void, onSave: (data: any) => void }) {
  const [slug, setSlug] = useState(category?.slug || '')
  const [name, setName] = useState(category?.name || '')
  const [icon, setIcon] = useState(category?.icon || '')
  const [order, setOrder] = useState(category?.order || 0)
  const [isActive, setIsActive] = useState(category?.isActive !== false)
  const [showOnHomepage, setShowOnHomepage] = useState(category?.showOnHomepage !== false)
  const [showInPostForm, setShowInPostForm] = useState(category?.showInPostForm !== false)
  const [subcategories, setSubcategories] = useState<Subcategory[]>(category?.subcategories || [])

  const addSubcategory = () => {
    setSubcategories([...subcategories, { id: '', slug: '', name: '', order: subcategories.length + 1, isActive: true } as Subcategory])
  }

  const removeSubcategory = (index: number) => {
    setSubcategories(subcategories.filter((_, i) => i !== index))
  }

  const updateSubcategory = (index: number, field: keyof Subcategory, value: any) => {
    const updated = [...subcategories]
    updated[index] = { ...updated[index], [field]: value }
    setSubcategories(updated)
  }

  const handleSave = (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault()
    }
    
    if (!slug || !name) {
      toast.error('Slug ve isim gerekli')
      return
    }

    console.log('Saving category:', {
      id: category?.id,
      slug,
      name,
      icon,
      order,
      isActive,
      showOnHomepage,
      showInPostForm,
      subcategories: subcategories.map((s, i) => ({
        id: s.id || undefined,
        slug: s.slug,
        name: s.name,
        order: s.order || i + 1,
        isActive: s.isActive !== false,
      })),
    })

    onSave({
      id: category?.id,
      slug,
      name,
      icon,
      order,
      isActive,
      showOnHomepage,
      showInPostForm,
      subcategories: subcategories.map((s, i) => ({
        id: s.id || undefined,
        slug: s.slug,
        name: s.name,
        order: s.order || i + 1,
        isActive: s.isActive !== false,
      })),
    })
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl font-semibold mb-4">{category ? 'Kategori Düzenle' : 'Yeni Kategori'}</h3>
        
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Slug *</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              placeholder="products"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">İsim *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              placeholder="Ürünler"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">İkon</label>
            <input
              type="text"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              placeholder="🛍️"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Sıra</label>
            <input
              type="number"
              value={order}
              onChange={(e) => setOrder(parseInt(e.target.value) || 0)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="mr-2"
              />
              <label className="text-sm font-medium">Aktif</label>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={showOnHomepage}
                onChange={(e) => setShowOnHomepage(e.target.checked)}
                className="mr-2"
              />
              <label className="text-sm font-medium">Ana Sayfada Göster</label>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={showInPostForm}
                onChange={(e) => setShowInPostForm(e.target.checked)}
                className="mr-2"
              />
              <label className="text-sm font-medium">Öneri Girişi Sayfasında Göster</label>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium">Alt Kategoriler</label>
              <button
                type="button"
                onClick={addSubcategory}
                className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
              >
                + Alt Kategori Ekle
              </button>
            </div>
            <div className="space-y-2">
              {subcategories.map((sub, index) => (
                <div key={index} className="flex gap-2 items-start p-2 border rounded">
                  <input
                    type="text"
                    placeholder="Slug"
                    value={sub.slug}
                    onChange={(e) => updateSubcategory(index, 'slug', e.target.value)}
                    className="flex-1 px-2 py-1 border rounded text-sm"
                  />
                  <input
                    type="text"
                    placeholder="İsim"
                    value={sub.name}
                    onChange={(e) => updateSubcategory(index, 'name', e.target.value)}
                    className="flex-1 px-2 py-1 border rounded text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Sıra"
                    value={sub.order}
                    onChange={(e) => updateSubcategory(index, 'order', parseInt(e.target.value) || 0)}
                    className="w-20 px-2 py-1 border rounded text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeSubcategory(index)}
                    className="px-2 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                  >
                    Sil
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2 justify-end mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
