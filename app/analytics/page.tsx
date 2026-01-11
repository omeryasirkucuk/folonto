'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface AnalyticsStats {
  period: string
  startDate: string
  endDate: string
  recommendationViews: {
    total: number
    unique: number
    loggedIn: number
    uniqueLoggedInUsers: number
    anonymous: number
    topViewed: Array<{
      id: string
      title: string
      category: string
      subcategory: string | null
      city: string
      viewCount: number
    }>
  }
  visitors: {
    total: number
    unique: number
  }
  pageViews: {
    total: number
    byPage: Array<{
      page: string
      _count: { id: number }
    }>
  }
  recommendation?: {
    totalViews: number
    loggedInViews: number
    anonymousViews: number
    viewsByDate: Record<string, number>
  }
}

export default function AnalyticsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [period, setPeriod] = useState<'day' | 'week' | 'month' | 'custom'>('day')
  const [startDate, setStartDate] = useState<string>('')
  const [endDate, setEndDate] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<AnalyticsStats | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isForbidden, setIsForbidden] = useState(false)

  useEffect(() => {
    if (status === 'loading') return

    // Redirect if not authenticated (you can add admin check here)
    if (status === 'unauthenticated') {
      router.push('/login')
      return
    }

    fetchStats()
  }, [period, startDate, endDate, status, router])

  const fetchStats = async () => {
    try {
      setLoading(true)
      setError(null)
      
      let url = `/api/analytics/stats?period=${period}`
      if (period === 'custom' && startDate && endDate) {
        url += `&startDate=${startDate}&endDate=${endDate}`
      }
      
      const response = await fetch(url)
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        if (response.status === 403) {
          setIsForbidden(true)
          throw new Error('Bu sayfaya erişim yetkiniz yok. Sadece admin kullanıcılar erişebilir.')
        } else if (response.status === 401) {
          router.push('/login')
          return
        }
        throw new Error(errorData.error || 'İstatistikler yüklenemedi')
      }

      const data = await response.json()
      setStats(data)
    } catch (err: any) {
      setError(err.message || 'Bir hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('tr-TR').format(num)
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand mx-auto mb-4"></div>
          <p className="text-gray-600">Yükleniyor...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md px-4">
          <div className="mb-4">
            <svg className="w-16 h-16 text-red-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <p className="text-red-600 mb-4 text-lg font-semibold">{error}</p>
          {!isForbidden && (
            <button
              onClick={fetchStats}
              className="px-4 py-2 bg-brand text-white rounded-lg hover:bg-brand-dark"
            >
              Tekrar Dene
            </button>
          )}
          {isForbidden && (
            <Link
              href="/"
              className="inline-block px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              Ana Sayfaya Dön
            </Link>
          )}
        </div>
      </div>
    )
  }

  if (!stats) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Analytics Dashboard</h1>
          
          {/* Period Selector */}
          <div className="flex flex-wrap gap-2 mb-4">
            <button
              onClick={() => setPeriod('day')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                period === 'day'
                  ? 'bg-brand text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Günlük
            </button>
            <button
              onClick={() => setPeriod('week')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                period === 'week'
                  ? 'bg-brand text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Haftalık
            </button>
            <button
              onClick={() => setPeriod('month')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                period === 'month'
                  ? 'bg-brand text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Aylık
            </button>
            <button
              onClick={() => setPeriod('custom')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                period === 'custom'
                  ? 'bg-brand text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Özel Tarih
            </button>
          </div>

          {/* Custom Date Range Picker */}
          {period === 'custom' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
              <div className="flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Başlangıç Tarihi
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bitiş Tarihi
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    min={startDate}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
                  />
                </div>
                <button
                  onClick={fetchStats}
                  disabled={!startDate || !endDate}
                  className="px-6 py-2 bg-brand text-white rounded-lg font-medium hover:bg-brand-dark transition disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Uygula
                </button>
              </div>
            </div>
          )}

          <p className="text-sm text-gray-500 mt-2">
            {formatDate(stats.startDate)} - {formatDate(stats.endDate)}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Recommendation Views */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Toplam Öneri Görüntüleme</h3>
            <p className="text-3xl font-bold text-gray-900">
              {formatNumber(stats.recommendationViews.total)}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              {stats.recommendationViews.unique} benzersiz öneri
            </p>
          </div>

          {/* Logged In Views */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Giriş Yapmış Kullanıcı Görüntülemesi</h3>
            <p className="text-3xl font-bold text-blue-600">
              {formatNumber(stats.recommendationViews.loggedIn)}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              {stats.recommendationViews.uniqueLoggedInUsers} eşsiz kullanıcı
            </p>
          </div>

          {/* Anonymous Views */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Anonim Kullanıcı</h3>
            <p className="text-3xl font-bold text-orange-600">
              {formatNumber(stats.recommendationViews.anonymous)}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              {((stats.recommendationViews.anonymous / stats.recommendationViews.total) * 100).toFixed(1)}%
            </p>
          </div>

          {/* Total Visitors */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Toplam Ziyaretçi</h3>
            <p className="text-3xl font-bold text-green-600">
              {formatNumber(stats.visitors.total)}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              {stats.visitors.unique} benzersiz ziyaretçi
            </p>
          </div>
        </div>

        {/* Top Viewed Recommendations */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">En Çok Görüntülenen Öneriler</h2>
          {stats.recommendationViews.topViewed.length === 0 ? (
            <p className="text-gray-500">Henüz görüntüleme yok</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Başlık
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kategori
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Şehir
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Görüntülenme
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {stats.recommendationViews.topViewed.map((rec) => (
                    <tr key={rec.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <a
                          href={`/listing/${rec.id}`}
                          className="text-brand hover:text-brand-dark font-medium"
                        >
                          {rec.title}
                        </a>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {rec.subcategory || rec.category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {rec.city}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        {formatNumber(rec.viewCount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Page Views */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Sayfa Görüntülemeleri</h2>
          <div className="mb-4">
            <p className="text-2xl font-bold text-gray-900">
              {formatNumber(stats.pageViews.total)} toplam görüntüleme
            </p>
          </div>
          {stats.pageViews.byPage.length === 0 ? (
            <p className="text-gray-500">Henüz sayfa görüntüleme yok</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sayfa
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Görüntülenme
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {stats.pageViews.byPage.map((page, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {page.page}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        {formatNumber(page._count.id)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

