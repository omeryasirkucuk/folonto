'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Sidebar from '@/components/Sidebar'
import { getCategoryConfig } from '@/lib/category-config'

const categories = [
  { id: 'products', name: 'Ürünler', subcategories: ['Elektronik', 'Giyim & Aksesuar', 'Ev & Yaşam', 'Kozmetik', 'Spor & Outdoor'] },
  { id: 'books-media', name: 'Kitap & Medya', subcategories: ['Kitaplar', 'Film & Dizi', 'Müzik', 'Podcast'] },
  { id: 'services', name: 'Hizmetler', subcategories: ['Eğitim', 'Sağlık & Fitness', 'Yazılım & Teknoloji', 'Danışmanlık'] },
  { id: 'places', name: 'Mekan', subcategories: ['Restoran & Kafe', 'Tatil Yerleri', 'Etkinlikler', 'Mağazalar'] },
  { id: 'listing-recommendations', name: 'İlan Önerileri', subcategories: ['Araç İlanları', 'Emlak İlanları', 'İş İlanları', 'Diğer İlanlar'] },
  { id: 'other', name: 'Diğer', subcategories: [] },
]

const cities = [
  'İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Konya', 'Gaziantep',
  'Mersin', 'Diyarbakır', 'Kayseri', 'Eskişehir', 'Samsun', 'Denizli', 'Malatya'
]

export default function NewRequestPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const targetUserId = searchParams.get('targetUser')

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    subcategory: '',
    city: '',
    district: '',
    budget: '',
    isPublic: true,
    targetUserId: targetUserId || '',
  })
  
  const [targetUser, setTargetUser] = useState<{ id: string; name: string; image: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Hedef kullanıcı bilgilerini getir
  useEffect(() => {
    if (targetUserId) {
      fetch(`/api/users/${targetUserId}`)
        .then(res => res.json())
        .then(data => {
          if (data && !data.error) {
            setTargetUser(data)
            setFormData(prev => ({ ...prev, targetUserId: data.id, isPublic: false }))
          }
        })
        .catch(console.error)
    }
  }, [targetUserId])

  const selectedCategory = categories.find(c => c.id === formData.category)
  const categoryConfig = formData.category ? getCategoryConfig(formData.category) : null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!session?.user) {
      setError('Bu işlem için giriş yapmalısınız')
      return
    }

    if (!formData.title || !formData.description || !formData.category) {
      setError('Lütfen zorunlu alanları doldurun')
      return
    }

    // Category-specific validations
    if (categoryConfig?.requiresCity && !formData.city) {
      setError('Şehir seçiniz')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Talep oluşturulamadı')
      }

      const newRequest = await response.json()
      router.push(`/request/${newRequest.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-secondary">
        <div className="flex justify-center items-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-heading"></div>
        </div>
      </div>
    )
  }

  if (!session?.user) {
    return (
      <div className="min-h-screen bg-secondary">
        <main className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-background-light rounded-lg shadow p-8 text-center">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">Giriş Yapmalısınız</h1>
            <p className="text-gray-600 mb-6">Öneri talebi oluşturmak için giriş yapmanız gerekiyor.</p>
            <Link
              href="/login"
              className="inline-block bg-brand text-white px-6 py-3 rounded-lg font-semibold hover:bg-brand-dark transition"
            >
              Giriş Yap
            </Link>
          </div>
        </main>
      </div>
    )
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
            
            <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-6">
              <h1 className="text-2xl font-bold text-gray-800 mb-6">Yeni Öneri Talebi</h1>
              
              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {error}
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Hedef Kullanıcı Bilgisi */}
                {targetUser && (
                  <div className="p-6 bg-orange-50 border border-orange-200 rounded-lg flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="relative w-16 h-16 rounded-full overflow-hidden bg-gray-200 border-2 border-white shadow-sm">
                        <img
                          src={targetUser.image || '/default-avatar.png'}
                          alt={targetUser.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-sm text-orange-700 font-medium">Şu kişiden öneri istiyorsunuz:</p>
                        <h2 className="text-xl font-bold text-text">{targetUser.name}</h2>
                        <p className="text-xs text-orange-600 mt-0.5">Bu talep sadece size özel olarak yanıtlanacaktır.</p>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Başlık */}
                <div>
                  <label className="block text-sm font-medium text-text-light mb-2">
                    Talep Başlığı <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Örn: İstanbul'da iyi bir sushi restoranı arıyorum"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
                    required
                  />
                </div>
                
                {/* Açıklama */}
                <div>
                  <label className="block text-sm font-medium text-text-light mb-2">
                    Detaylı Açıklama <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Ne tür bir öneri aradığınızı detaylı açıklayın. Tercihlerinizi, bütçenizi, beklentilerinizi yazın..."
                    rows={5}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
                    required
                  />
                </div>
                
                {/* Kategori */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-text-light mb-2">
                      Kategori <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value, subcategory: '' }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
                      required
                    >
                      <option value="">Kategori seçin</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  
                  {selectedCategory && selectedCategory.subcategories.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-text-light mb-2">
                        Alt Kategori
                      </label>
                      <select
                        value={formData.subcategory}
                        onChange={(e) => setFormData(prev => ({ ...prev, subcategory: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
                      >
                        <option value="">Alt kategori seçin</option>
                        {selectedCategory.subcategories.map(sub => (
                          <option key={sub} value={sub}>{sub}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
                
                {/* Konum - Only show if category requires city */}
                {categoryConfig?.requiresCity && (
                  <div className={`grid gap-4 ${categoryConfig.requiresDistrict ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
                    <div>
                      <label className="block text-sm font-medium text-text-light mb-2">
                        Şehir <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.city}
                        onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
                        required={categoryConfig.requiresCity}
                      >
                        <option value="">Şehir seçin</option>
                        {cities.map(city => (
                          <option key={city} value={city}>{city}</option>
                        ))}
                      </select>
                    </div>
                    
                    {categoryConfig.requiresDistrict && (
                      <div>
                        <label className="block text-sm font-medium text-text-light mb-2">
                          İlçe <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formData.district}
                          onChange={(e) => setFormData(prev => ({ ...prev, district: e.target.value }))}
                          placeholder="Örn: Kadıköy"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
                          required={categoryConfig.requiresDistrict}
                        />
                      </div>
                    )}
                  </div>
                )}
                
                {/* Bütçe */}
                <div>
                  <label className="block text-sm font-medium text-text-light mb-2">
                    Bütçe (₺)
                  </label>
                  <input
                    type="number"
                    value={formData.budget}
                    onChange={(e) => setFormData(prev => ({ ...prev, budget: e.target.value }))}
                    placeholder="Öneri için ödemeye hazır olduğunuz tutar"
                    min="0"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Ücretli öneri almak istiyorsanız bütçenizi belirtin
                  </p>
                </div>
                
                {/* Görünürlük */}
                {!targetUser && (
                  <div className="p-4 bg-secondary rounded-lg">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isPublic}
                        onChange={(e) => setFormData(prev => ({ ...prev, isPublic: e.target.checked }))}
                        className="w-5 h-5 text-brand border-gray-300 rounded focus:ring-brand"
                      />
                      <div>
                        <span className="font-medium text-text-light">Herkese açık talep</span>
                        <p className="text-sm text-gray-500">
                          Tüm önericiler talebinizi görebilir ve yanıt verebilir
                        </p>
                      </div>
                    </label>
                  </div>
                )}
                
                {/* Submit */}
                <div className="flex justify-end space-x-4 pt-4 border-t">
                  <Link
                    href="/requests"
                    className="px-6 py-3 border border-gray-300 text-text-light rounded-lg hover:bg-secondary transition"
                  >
                    İptal
                  </Link>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-3 bg-brand text-white font-semibold rounded-lg hover:bg-brand-dark transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Oluşturuluyor...' : 'Talep Oluştur'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

