'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'react-toastify'

interface Notification {
  id: string
  type: string
  title: string
  message: string
  link: string | null
  read: boolean
  createdAt: string
}

interface RecommendationStatus {
  id: string
  adminStatus: string | null
  status: string
  updatedAt: string
}

type NotificationTab = 'user' | 'admin'

export default function NotificationsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [unreadCount, setUnreadCount] = useState(0)
  const [commentModalOpen, setCommentModalOpen] = useState(false)
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null)
  const [comment, setComment] = useState('')
  const [recommendationStatuses, setRecommendationStatuses] = useState<Record<string, RecommendationStatus>>({})
  const [activeTab, setActiveTab] = useState<NotificationTab>('user')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
      return
    }

    if (status === 'authenticated') {
      fetchNotifications(activeTab)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, router, activeTab])

  const fetchNotifications = async (tab: NotificationTab = activeTab) => {
    try {
      const res = await fetch(`/api/notifications?type=${tab}`)
      if (!res.ok) throw new Error('Bildirimler yüklenemedi')
      const data = await res.json()
      setNotifications(data.notifications)
      setUnreadCount(data.unreadCount)
      
      // Fetch statuses for recommendation_edited notifications (only for admin tab)
      const editedNotifications = tab === 'admin' ? data.notifications.filter(
        (n: Notification) => n.type === 'recommendation_edited' && n.link
      ) : []
      
      if (editedNotifications.length > 0) {
        const statusPromises = editedNotifications.map(async (n: Notification) => {
          if (!n.link) return null
          const recommendationId = n.link.replace('/listing/', '')
          try {
            const statusRes = await fetch(`/api/recommendations/${recommendationId}`)
            if (statusRes.ok) {
              const recData = await statusRes.json()
              return {
                id: recommendationId,
                adminStatus: recData.recommendation.adminStatus,
                status: recData.recommendation.status,
                updatedAt: recData.recommendation.updatedAt,
              }
            }
          } catch (error) {
            console.error('Error fetching recommendation status:', error)
          }
          return null
        })
        
        const statuses = await Promise.all(statusPromises)
        const statusMap: Record<string, RecommendationStatus> = {}
        statuses.forEach((status) => {
          if (status) {
            statusMap[status.id] = status
          }
        })
        setRecommendationStatuses(statusMap)
      }
    } catch (error) {
      console.error(error)
      toast.error('Bildirimler yüklenirken bir hata oluştu')
    } finally {
      setLoading(false)
    }
  }
  
  const shouldShowActionButtons = (notification: Notification): boolean => {
    if (notification.type !== 'recommendation_edited' || !session?.user?.isAdmin) {
      return false
    }
    
    if (!notification.link) return false
    
    const recommendationId = notification.link.replace('/listing/', '')
    const status = recommendationStatuses[recommendationId]
    
    if (!status) {
      // Status not loaded yet, show buttons by default (will be hidden once loaded)
      return true
    }
    
    // Hide buttons if:
    // 1. Admin already approved (adminStatus is null or not 'rejected')
    // 2. Recommendation is active
    // 3. Recommendation was updated after notification was created (user edited it again)
    const notificationDate = new Date(notification.createdAt)
    const recommendationUpdatedDate = new Date(status.updatedAt)
    
    // If admin approved (adminStatus is not 'rejected'), hide buttons
    if (status.adminStatus !== 'rejected') {
      return false
    }
    
    // If recommendation is active, hide buttons
    if (status.status === 'active') {
      return false
    }
    
    // If recommendation was updated after notification was created, hide buttons
    // This means user edited the recommendation after admin was notified
    if (recommendationUpdatedDate > notificationDate) {
      return false
    }
    
    return true
  }

  const markAsRead = async (notificationId: string) => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationId }),
      })
      if (!res.ok) throw new Error('Bildirim okundu işaretlenemedi')
      
      // Update local state
      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      )
      setUnreadCount(prev => Math.max(0, prev - 1))
      
      // Notify Header to update count
      window.dispatchEvent(new CustomEvent('notificationUpdated'))
    } catch (error) {
      console.error(error)
    }
  }

  const markAllAsRead = async () => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAllAsRead: true }),
      })
      if (!res.ok) throw new Error('Bildirimler okundu işaretlenemedi')
      
      // Update local state
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
      setUnreadCount(0)
      toast.success('Tüm bildirimler okundu işaretlendi')
      
      // Notify Header to update count
      window.dispatchEvent(new CustomEvent('notificationUpdated'))
    } catch (error) {
      console.error(error)
      toast.error('Bir hata oluştu')
    }
  }

  const handleApproveRecommendation = async (recommendationId: string, notificationId: string) => {
    try {
      const res = await fetch(`/api/admin/recommendations/${recommendationId}/reject`, {
        method: 'PATCH',
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Öneri onaylanamadı')
      }
      toast.success('Öneri onaylandı ve aktifleştirildi')
      
      // Update local state to hide buttons
      const statusRes = await fetch(`/api/recommendations/${recommendationId}`)
      if (statusRes.ok) {
        const recData = await statusRes.json()
        setRecommendationStatuses(prev => ({
          ...prev,
          [recommendationId]: {
            id: recommendationId,
            adminStatus: recData.recommendation.adminStatus,
            status: recData.recommendation.status,
            updatedAt: recData.recommendation.updatedAt,
          },
        }))
      }
      
      markAsRead(notificationId)
      fetchNotifications()
      
      // Notify Header to update count
      window.dispatchEvent(new CustomEvent('notificationUpdated'))
    } catch (error: any) {
      toast.error(error.message || 'Bir hata oluştu')
    }
  }

  const handleAddComment = async () => {
    if (!selectedNotification || !comment.trim()) {
      toast.error('Yorum boş olamaz')
      return
    }

    if (!selectedNotification.link) {
      toast.error('Geçersiz bildirim')
      return
    }

    const recommendationId = selectedNotification.link.replace('/listing/', '')
    
    try {
      // First, add comment by rejecting with comment (this will create a notification to user)
      const res = await fetch(`/api/admin/recommendations/${recommendationId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: comment.trim() }),
      })
      
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Yorum eklenemedi')
      }
      
      toast.success('Yorum eklendi ve kullanıcıya bildirim gönderildi')
      
      // Update local state to hide buttons
      const statusRes = await fetch(`/api/recommendations/${recommendationId}`)
      if (statusRes.ok) {
        const recData = await statusRes.json()
        setRecommendationStatuses(prev => ({
          ...prev,
          [recommendationId]: {
            id: recommendationId,
            adminStatus: recData.recommendation.adminStatus,
            status: recData.recommendation.status,
            updatedAt: recData.recommendation.updatedAt,
          },
        }))
      }
      
      setCommentModalOpen(false)
      setComment('')
      setSelectedNotification(null)
      markAsRead(selectedNotification.id)
      fetchNotifications()
      
      // Notify Header to update count
      window.dispatchEvent(new CustomEvent('notificationUpdated'))
    } catch (error: any) {
      toast.error(error.message || 'Bir hata oluştu')
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const seconds = Math.floor(diff / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (days > 7) {
      return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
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

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'recommendation_rejected':
        return (
          <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )
      case 'recommendation_approved':
        return (
          <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )
      case 'recommendation_edited':
        return (
          <svg className="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        )
      default:
        return (
          <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        )
    }
  }

  if (loading) {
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
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Bildirimler</h1>
                {unreadCount > 0 && (
                  <p className="text-sm text-gray-500 mt-1">
                    {unreadCount} okunmamış bildirim
                  </p>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Tümünü Okundu İşaretle
                </button>
              )}
            </div>
            
            {/* Tabs - Only show if user is admin */}
            {session?.user?.isAdmin && (
              <div className="flex gap-2 border-b border-gray-200 -mb-4">
                <button
                  onClick={() => {
                    setActiveTab('user')
                    fetchNotifications('user')
                  }}
                  className={`px-4 py-2 text-sm font-medium transition-colors ${
                    activeTab === 'user'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Kullanıcı Bildirimleri
                </button>
                <button
                  onClick={() => {
                    setActiveTab('admin')
                    fetchNotifications('admin')
                  }}
                  className={`px-4 py-2 text-sm font-medium transition-colors ${
                    activeTab === 'admin'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Admin Bildirimleri
                </button>
              </div>
            )}
          </div>

          {/* Notifications List */}
          <div className="divide-y divide-gray-200">
            {notifications.length === 0 ? (
              <div className="text-center py-12">
                <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <p className="text-gray-500 text-lg">Henüz bildirim yok</p>
                <p className="text-gray-400 text-sm mt-2">Yeni bildirimler burada görünecek</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`px-6 py-4 hover:bg-gray-50 transition ${
                    !notification.read ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 mt-1">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className={`text-sm font-semibold ${!notification.read ? 'text-gray-900' : 'text-gray-700'}`}>
                            {notification.title}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">
                            {notification.message}
                          </p>
                          <div className="flex items-center gap-4 mt-3 flex-wrap">
                            {notification.link && (
                              <>
                                <Link
                                  href={notification.link}
                                  onClick={() => markAsRead(notification.id)}
                                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                                >
                                  Detayları Gör
                                </Link>
                                {notification.type === 'recommendation_rejected' && (
                                  <Link
                                    href={`/post/edit/${notification.link.replace('/listing/', '')}`}
                                    onClick={() => markAsRead(notification.id)}
                                    className="text-sm bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700 font-medium transition"
                                  >
                                    Öneri'ni Düzenle
                                  </Link>
                                )}
                                {notification.type === 'recommendation_edited' && session?.user?.isAdmin && shouldShowActionButtons(notification) && (
                                  <>
                                    <button
                                      onClick={() => {
                                        setSelectedNotification(notification)
                                        setCommentModalOpen(true)
                                        markAsRead(notification.id)
                                      }}
                                      className="text-sm bg-orange-600 text-white px-3 py-1.5 rounded-lg hover:bg-orange-700 font-medium transition"
                                    >
                                      Yorum Yap
                                    </button>
                                    <button
                                      onClick={() => {
                                        const recommendationId = notification.link?.replace('/listing/', '')
                                        if (recommendationId) {
                                          handleApproveRecommendation(recommendationId, notification.id)
                                        }
                                      }}
                                      className="text-sm bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 font-medium transition"
                                    >
                                      Aktif Et
                                    </button>
                                  </>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          {!notification.read && (
                            <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                          )}
                          <span className="text-xs text-gray-400 whitespace-nowrap">
                            {formatDate(notification.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Comment Modal */}
      {commentModalOpen && selectedNotification && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4">Yorum Ekle</h3>
            <p className="text-sm text-gray-600 mb-4">
              Kullanıcıya gönderilecek yorumu yazın. Bu yorum kullanıcıya bildirim olarak iletilecektir.
            </p>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Yorumunuzu yazın (en az 10 karakter)..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 mb-4"
              rows={4}
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setCommentModalOpen(false)
                  setComment('')
                  setSelectedNotification(null)
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                İptal
              </button>
              <button
                onClick={handleAddComment}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
              >
                Yorum Gönder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
