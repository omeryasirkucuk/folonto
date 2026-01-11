'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'

interface Recommendation {
  id: string
  title: string
  isPaid: boolean
  price?: number | null
  category: string
  subcategory?: string | null
  city?: string | null
  district?: string | null
  images: string[]
  user?: {
    id: string
    name: string
    photo?: string | null
    score?: number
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

export default function PurchasePage() {
  const { data: session, status } = useSession()
  const params = useParams()
  const router = useRouter()
  const [rec, setRec] = useState<Recommendation | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')

  const recommendationId = params?.id as string | undefined

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (!recommendationId) return
    const fetchRec = async () => {
      try {
        const res = await fetch(`/api/recommendations/${recommendationId}`)
        if (!res.ok) throw new Error('Öneri bulunamadı')
        const data = await res.json()
        const r = data?.recommendation || data
        setRec({
          ...r,
          images: r.images || [],
        })
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Bir hata oluştu')
      } finally {
        setLoading(false)
      }
    }
    fetchRec()
  }, [recommendationId])

  const handlePurchase = async () => {
    if (!rec || !rec.isPaid || !rec.price) return
    setProcessing(true)
    setError('')
    try {
      const res = await fetch('/api/purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recommendationId: rec.id }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Satın alma başarısız')
      }
      // success -> go to listing
      router.push(`/listing/${rec.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu')
    } finally {
      setProcessing(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-heading"></div>
      </div>
    )
  }

  if (!rec) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow border text-center space-y-4">
          <p className="text-lg font-semibold text-gray-800">Öneri bulunamadı</p>
          <Link href="/" className="text-heading hover:underline">Ana sayfaya dön</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="mb-4">
          <Link href={`/listing/${rec.id}`} className="text-heading hover:underline text-sm">
            ← Öneriye dön
          </Link>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-6">Öneriyi Satın Al</h1>

        <div className="flex gap-4 mb-6">
          <div className="w-32 h-32 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0 relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={(rec.images && rec.images[0]) || '/default-placeholder.png'}
              alt={rec.title}
              className="w-full h-full object-cover blur-md scale-110"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-10">
              <svg className="w-8 h-8 text-white opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-500 mb-1">
              {categoryNames[rec.category] || rec.category}
              {rec.subcategory ? ` • ${subcategoryNames[rec.subcategory] || rec.subcategory}` : ''}
            </p>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">{rec.title}</h2>
            <p className="text-gray-600 mb-1">
              {rec.district ? `${rec.district} / ${rec.city || ''}` : rec.city}
            </p>
            <p className="text-sm text-gray-500">
              Öneren: {rec.user?.name || 'Kullanıcı'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500 mb-1">Tutar</p>
            <p className="text-3xl font-bold text-accent">
              ₺{rec.price ? rec.price.toLocaleString() : '-'}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded">
            {error}
          </div>
        )}

        <div className="border-t pt-4 mt-4 flex justify-end gap-3">
          <Link
            href={`/listing/${rec.id}`}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Vazgeç
          </Link>
          <button
            onClick={handlePurchase}
            disabled={processing}
            className="px-5 py-2 bg-accent text-white font-semibold rounded-lg hover:bg-accent-dark transition disabled:opacity-50"
          >
            {processing ? 'İşlem yapılıyor...' : 'Satın al ve gör'}
          </button>
        </div>
      </div>
    </div>
  )
}

