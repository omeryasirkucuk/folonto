'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { toast } from 'react-toastify'
import RecommendationCard from '@/components/ListingCard'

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

interface ProfileData {
  user: {
    id: string
    name: string
    email: string
    phone?: string
    image?: string
    score: number
    createdAt: string
    topSubcategories?: Array<{
      subcategory: string
      count: number
    }>
  }
  stats: {
    recommendations: number
    favorites: number
    purchases: number
  }
  recentRecommendations: any[]
  recentPurchases: any[]
  recentActivities: any[]
  viewHistory: any[]
}

export default function ProfilePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [profileData, setProfileData] = useState<ProfileData | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
      return
    }

    const fetchProfileData = async () => {
      try {
        const res = await fetch('/api/profile')
        if (!res.ok) throw new Error('Profil bilgileri alınamadı')
        const data = await res.json()
        setProfileData(data)
        setName(data.user.name)
        setPhone(data.user.phone || '')
      } catch (err) {
        console.error(err)
        toast.error('Profil yüklenirken bir hata oluştu')
      } finally {
        setLoading(false)
      }
    }

    if (status === 'authenticated') {
      fetchProfileData()
    }
  }, [status, router])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone }),
      })

      if (!res.ok) throw new Error('Güncelleme başarısız')
      
      const data = await res.json()
      setProfileData(prev => prev ? { ...prev, user: { ...prev.user, name, phone } } : null)
      toast.success('Profil güncellendi')
      setIsEditing(false)
    } catch (err) {
      console.error(err)
      toast.error('Güncelleme sırasında bir hata oluştu')
    } finally {
      setIsSaving(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-secondary flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-heading"></div>
      </div>
    )
  }

  if (!profileData) return null

  return (
    <div className="min-h-screen bg-secondary py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm text-gray-500">
          <Link href="/" className="hover:text-text">Ana Sayfa</Link>
          <span className="mx-2">/</span>
          <span className="text-text font-medium">Profilim</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Column: Profile Card & Stats */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="h-24 bg-brand"></div>
              <div className="px-6 pb-6 text-center">
                <div className="relative w-24 h-24 mx-auto -mt-12 mb-4">
                  {profileData.user.image ? (
                    <Image
                      src={profileData.user.image}
                      alt={profileData.user.name}
                      fill
                      sizes="96px"
                      className="rounded-full border-4 border-white object-cover shadow-md"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-brand border-4 border-white shadow-md flex items-center justify-center text-3xl font-bold text-white">
                      {profileData.user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                
                {isEditing ? (
                  <div className="space-y-3 text-left">
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Ad Soyad</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-heading outline-none text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Telefon</label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-heading outline-none text-sm"
                      />
                    </div>
                    <div className="flex gap-2 pt-2">
                      <button onClick={handleSave} disabled={isSaving} className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition">
                        {isSaving ? '...' : 'Kaydet'}
                      </button>
                      <button onClick={() => setIsEditing(false)} className="flex-1 bg-secondary text-text-light py-2 rounded-lg text-sm font-semibold hover:bg-gray-200 transition">
                        İptal
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="text-xl font-bold text-text">{profileData.user.name}</h2>
                    <p className="text-sm text-gray-500 mb-3">{profileData.user.email}</p>
                    
                    {/* Expertise Badges */}
                    {profileData.user.topSubcategories && profileData.user.topSubcategories.length > 0 && (
                      <div className="mb-4">
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          {profileData.user.topSubcategories.map((subcat, index) => (
                            <span
                              key={subcat.subcategory}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                                index === 0
                                  ? 'bg-yellow-100 text-yellow-800 border border-yellow-300'
                                  : index === 1
                                  ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                  : 'bg-purple-100 text-purple-800 border border-purple-300'
                              }`}
                              title={`${subcat.count} öneri`}
                            >
                              {index === 0 && (
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              )}
                              {subcategoryNames[subcat.subcategory] || subcat.subcategory}
                              <span className="text-xs opacity-75">({subcat.count})</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <button 
                      onClick={() => setIsEditing(true)}
                      className="w-full border border-heading text-text py-2 rounded-lg text-sm font-semibold hover:bg-blue-50 transition flex items-center justify-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                      Profili Düzenle
                    </button>
                  </>
                )}
              </div>
              
              <div className="grid grid-cols-3 border-t divide-x text-center bg-secondary">
                <div className="py-4">
                  <div className="text-lg font-bold text-text">{profileData.stats.recommendations}</div>
                  <div className="text-[10px] text-gray-500 uppercase font-bold">Öneri</div>
                </div>
                <div className="py-4">
                  <div className="text-lg font-bold text-text">{profileData.user.score.toFixed(1)}</div>
                  <div className="text-[10px] text-gray-500 uppercase font-bold">Puan</div>
                </div>
                <div className="py-4">
                  <div className="text-lg font-bold text-text">{profileData.stats.purchases}</div>
                  <div className="text-[10px] text-gray-500 uppercase font-bold">Satın Alım</div>
                </div>
              </div>
            </div>

            <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-4 space-y-3">
              <Link href="/my-recommendations" className="flex items-center gap-3 p-2 hover:bg-secondary rounded-lg transition text-text-light">
                <svg className="w-5 h-5 text-text" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                <span className="text-sm font-medium">Önerilerim</span>
              </Link>
              <Link href="/favorites" className="flex items-center gap-3 p-2 hover:bg-secondary rounded-lg transition text-text-light">
                <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                <span className="text-sm font-medium">Favorilerim</span>
              </Link>
              <Link href="/purchases" className="flex items-center gap-3 p-2 hover:bg-secondary rounded-lg transition text-text-light">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                <span className="text-sm font-medium">Satın Aldıklarım</span>
              </Link>
              <Link href="/settings" className="flex items-center gap-3 p-2 hover:bg-secondary rounded-lg transition text-text-light">
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                <span className="text-sm font-medium">Ayarlar</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Activities & View History */}
          <div className="lg:col-span-3 space-y-8">
            {/* Recent Activities */}
            <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b bg-secondary flex items-center justify-between">
                <h3 className="font-bold text-text">Son Aktiviteler</h3>
              </div>
              <div className="p-6">
                {profileData.recentActivities.length === 0 ? (
                  <div className="text-center py-10 text-gray-500">
                    <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <p>Henüz bir aktiviteniz bulunmuyor.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {profileData.recentActivities.map((activity: any) => {
                      const getIcon = () => {
                        switch (activity.type) {
                          case 'recommendation':
                            return (
                              <div className="w-10 h-10 rounded bg-blue-100 flex items-center justify-center text-blue-600">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                              </div>
                            )
                          case 'purchase':
                            return (
                              <div className="w-10 h-10 rounded bg-green-100 flex items-center justify-center text-green-600">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                </svg>
                              </div>
                            )
                          case 'favorite':
                            return (
                              <div className="w-10 h-10 rounded bg-red-100 flex items-center justify-center text-red-600">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                              </div>
                            )
                          case 'request':
                            return (
                              <div className="w-10 h-10 rounded bg-orange-100 flex items-center justify-center text-orange-600">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </div>
                            )
                          default:
                            return null
                        }
                      }

                      const getText = () => {
                        switch (activity.type) {
                          case 'recommendation':
                            return `Yeni bir öneri paylaştınız: "${activity.title}"`
                          case 'purchase':
                            return `Bir öneri satın aldınız: "${activity.title}"`
                          case 'favorite':
                            return `Bir öneriyi favorilerinize eklediniz: "${activity.title}"`
                          case 'request':
                            return `Yeni bir öneri talebi oluşturdunuz: "${activity.title}"`
                          default:
                            return ''
                        }
                      }

                      const getLink = () => {
                        if (activity.type === 'recommendation' || activity.type === 'purchase' || activity.type === 'favorite') {
                          return `/listing/${activity.recommendationId || activity.id}`
                        } else if (activity.type === 'request') {
                          return `/request/${activity.id}`
                        }
                        return '#'
                      }

                      return (
                        <div key={`${activity.type}-${activity.id}`} className="flex items-center gap-4 p-3 hover:bg-secondary rounded-lg transition border border-transparent hover:border-gray-100">
                          {getIcon()}
                          <div className="flex-1">
                            <p className="text-sm font-medium text-text">{getText()}</p>
                            <p className="text-xs text-gray-500">{new Date(activity.createdAt).toLocaleDateString('tr-TR', { 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}</p>
                          </div>
                          <Link href={getLink()} className="text-xs font-semibold text-text hover:underline">Görüntüle</Link>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Last Viewed Listings */}
            <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b bg-secondary">
                <h3 className="font-bold text-text">Son Baktığım İlanlar</h3>
              </div>
              <div className="p-6">
                {profileData.viewHistory.length === 0 ? (
                  <div className="text-center py-10 text-gray-500">
                    <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    <p>Henüz baktığınız bir ilan bulunmuyor.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {profileData.viewHistory.map(rec => (
                      <RecommendationCard 
                        key={rec.id} 
                        id={rec.id}
                        title={rec.title}
                        isPaid={rec.isPaid}
                        price={rec.price}
                        location={rec.district ? `${rec.district} / ${rec.city}` : rec.city}
                        image={rec.images && rec.images.length > 0 ? rec.images[0] : undefined}
                        category={categoryNames[rec.category] || rec.category}
                        subcategory={rec.subcategory ? (subcategoryNames[rec.subcategory] || rec.subcategory) : undefined}
                        date={new Date(rec.viewedAt).toLocaleDateString('tr-TR')}
                        recommender={rec.user ? {
                          name: rec.user.name,
                          photo: rec.user.image || '',
                          score: rec.user.score || 4.5,
                        } : {
                          name: 'Bilinmeyen',
                          photo: '',
                          score: 4.5,
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
