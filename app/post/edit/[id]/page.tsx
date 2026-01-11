'use client'

import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { parseGoogleMapsUrl, isGoogleMapsUrl } from '@/lib/google-maps-parser'

// Dynamically import LocationPicker to avoid SSR issues
const LocationPicker = dynamic(() => import('@/components/LocationPicker'), {
  ssr: false,
})

const categories = [
  {
    id: 'products',
    name: 'Ürünler',
    icon: '🛍️',
    subcategories: [
      { id: 'electronics', name: 'Elektronik' },
      { id: 'clothing', name: 'Giyim & Aksesuar' },
      { id: 'home-living', name: 'Ev & Yaşam' },
      { id: 'cosmetics', name: 'Kozmetik' },
      { id: 'sports', name: 'Spor & Outdoor' },
    ],
  },
  {
    id: 'books-media',
    name: 'Kitap & Medya',
    icon: '📚',
    subcategories: [
      { id: 'books', name: 'Kitaplar' },
      { id: 'movies-shows', name: 'Film & Dizi' },
      { id: 'music', name: 'Müzik' },
      { id: 'podcast', name: 'Podcast' },
    ],
  },
  {
    id: 'services',
    name: 'Hizmetler',
    icon: '🔧',
    subcategories: [
      { id: 'education', name: 'Eğitim' },
      { id: 'health-fitness', name: 'Sağlık & Fitness' },
      { id: 'software-tech', name: 'Yazılım & Teknoloji' },
      { id: 'consulting', name: 'Danışmanlık' },
      { id: 'entertainment', name: 'Eğlence' },
    ],
  },
  {
    id: 'places',
    name: 'Mekan',
    icon: '📍',
    subcategories: [
      { id: 'restaurants', name: 'Restoran & Kafe' },
      { id: 'vacation', name: 'Tatil Yerleri' },
      { id: 'events', name: 'Etkinlikler' },
      { id: 'stores', name: 'Mağazalar' },
      { id: 'hotels', name: 'Oteller' },
    ],
  },
  {
    id: 'listing-recommendations',
    name: 'İlan Önerileri',
    icon: '🚗',
    subcategories: [
      { id: 'vehicle-listings', name: 'Araç İlanları' },
      { id: 'real-estate-listings', name: 'Emlak İlanları' },
      { id: 'job-listings', name: 'İş İlanları' },
      { id: 'other-listings', name: 'Diğer İlanlar' },
    ],
  },
  {
    id: 'other',
    name: 'Diğer',
    icon: '💡',
    subcategories: [],
  },
]

const cities = [
  'İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Konya', 
  'Gaziantep', 'Mersin', 'Diyarbakır', 'Kayseri', 'Eskişehir', 'Samsun',
  'Denizli', 'Şanlıurfa', 'Malatya', 'Kahramanmaraş', 'Erzurum', 'Van',
  'Batman', 'Elazığ', 'Manisa', 'Sakarya', 'Balıkesir', 'Kocaeli',
  'Trabzon', 'Muğla', 'Aydın', 'Tekirdağ', 'Edirne', 'Çanakkale'
]

export default function EditRecommendationPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Form fields
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [subcategory, setSubcategory] = useState('')
  const [city, setCity] = useState('')
  const [district, setDistrict] = useState('')
  const [description, setDescription] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [isPaid, setIsPaid] = useState(false)
  const [price, setPrice] = useState('')
  const [sourceLink, setSourceLink] = useState('')
  const [latitude, setLatitude] = useState<number | null>(null)
  const [longitude, setLongitude] = useState<number | null>(null)
  const [googleMapsLink, setGoogleMapsLink] = useState('')
  const [locationInputMode, setLocationInputMode] = useState<'map' | 'link'>('map')

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  // Fetch recommendation data
  useEffect(() => {
    const fetchRecommendation = async () => {
      try {
        const response = await fetch(`/api/recommendations/${id}`)
        
        // Check if response has content before parsing JSON
        const contentType = response.headers.get('content-type')
        let data: any = {}
        
        if (contentType && contentType.includes('application/json')) {
          const text = await response.text()
          if (text) {
            try {
              data = JSON.parse(text)
            } catch (parseError) {
              console.error('JSON parse error:', parseError)
              setError('Öneri yüklenirken hata oluştu')
              return
            }
          }
        }

        if (!response.ok) {
          setError(data.error || 'Öneri yüklenirken hata oluştu')
          return
        }

        const rec = data.recommendation
        setTitle(rec.title)
        setCategory(rec.category)
        setSubcategory(rec.subcategory || '')
        setCity(rec.city)
        setDistrict(rec.district || '')
        setDescription(rec.description)
        setImages(rec.images || [])
        setIsPaid(rec.isPaid)
        setPrice(rec.price?.toString() || '')
        setSourceLink(rec.sourceLink || '')
        setLatitude(rec.latitude || null)
        setLongitude(rec.longitude || null)
      } catch (err) {
        setError('Öneri yüklenirken hata oluştu')
      } finally {
        setLoading(false)
      }
    }

    if (id && session?.user?.id) {
      fetchRecommendation()
    }
  }, [id, session?.user?.id])

  const selectedCategory = categories.find(c => c.id === category)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    const remainingSlots = 5 - images.length
    const filesToProcess = Array.from(files).slice(0, remainingSlots)
    const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

    filesToProcess.forEach(file => {
      if (!file.type.startsWith('image/')) {
        setError('Lütfen geçerli bir resim dosyası seçin')
        return
      }

      if (file.size > MAX_FILE_SIZE) {
        setError(`${file.name} dosyası çok büyük. Maksimum dosya boyutu 5MB'dır.`)
        return
      }

      const reader = new FileReader()
      reader.onload = (event) => {
        const result = event.target?.result as string
        if (result) {
          // Base64 string boyutunu kontrol et
          if (result.length > MAX_FILE_SIZE * 1.35) {
            setError(`${file.name} dosyası çok büyük. Maksimum dosya boyutu 5MB'dır.`)
            return
          }
          if (images.length < 5) {
            setImages(prev => [...prev, result])
            setError('')
          }
        }
      }
      reader.onerror = () => {
        setError('Dosya okunurken bir hata oluştu')
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index))
  }

  const moveImage = (index: number, direction: 'up' | 'down') => {
    const newImages = [...images]
    if (direction === 'up' && index > 0) {
      [newImages[index - 1], newImages[index]] = [newImages[index], newImages[index - 1]]
      setImages(newImages)
    } else if (direction === 'down' && index < images.length - 1) {
      [newImages[index], newImages[index + 1]] = [newImages[index + 1], newImages[index]]
      setImages(newImages)
    }
  }

  const setCoverImage = (index: number) => {
    if (index === 0) return // Zaten kapak fotoğrafı
    const newImages = [...images]
    const coverImage = newImages[index]
    newImages.splice(index, 1)
    newImages.unshift(coverImage)
    setImages(newImages)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!title.trim()) {
      setError('Başlık gereklidir')
      return
    }
    if (!category) {
      setError('Kategori seçiniz')
      return
    }
    if (!city) {
      setError('Şehir seçiniz')
      return
    }
    if (!description.trim()) {
      setError('Açıklama gereklidir')
      return
    }
    if (isPaid && (!price || parseFloat(price) <= 0)) {
      setError('Ücretli öneriler için geçerli bir fiyat giriniz')
      return
    }

    // Validate location for places category - either map selection or Google Maps link
    if (category === 'places') {
      if (locationInputMode === 'map' && (!latitude || !longitude)) {
        setError('Mekan önerileri için haritadan konum seçmelisiniz.')
        setSaving(false)
        return
      }
      if (locationInputMode === 'link' && (!googleMapsLink || !isGoogleMapsUrl(googleMapsLink))) {
        setError('Mekan önerileri için geçerli bir Google Maps linki giriniz veya haritadan konum seçiniz.')
        setSaving(false)
        return
      }
    }

    setSaving(true)

    try {
      const response = await fetch(`/api/recommendations/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          subcategory: subcategory || null,
          city,
          district: district || null,
          images,
          isPaid,
          price: isPaid ? parseFloat(price) : null,
          sourceLink: sourceLink || null,
          latitude: category === 'places' && locationInputMode === 'map' ? latitude : null,
          longitude: category === 'places' && locationInputMode === 'map' ? longitude : null,
          googleMapsLink: category === 'places' && locationInputMode === 'link' && googleMapsLink ? googleMapsLink : null,
        }),
      })

      // Check if response has content before parsing JSON
      const contentType = response.headers.get('content-type')
      let data: any = {}
      
      if (contentType && contentType.includes('application/json')) {
        const text = await response.text()
        if (text) {
          try {
            data = JSON.parse(text)
          } catch (parseError) {
            console.error('JSON parse error:', parseError)
            setError('Sunucudan geçersiz yanıt alındı')
            setSaving(false)
            return
          }
        }
      }

      if (!response.ok) {
        setError(data.error || `Sunucu hatası: ${response.status}`)
        setSaving(false)
        return
      }

      setSuccess('Öneri başarıyla güncellendi!')
      setTimeout(() => {
        router.push('/my-recommendations')
      }, 1500)
    } catch (err: any) {
      console.error('Update error:', err)
      setError(err.message || 'Öneri güncellenirken bir hata oluştu')
    } finally {
      setSaving(false)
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

  return (
    <div className="min-h-screen bg-secondary py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <ol className="flex items-center space-x-2 text-sm text-gray-500">
            <li><Link href="/" className="hover:text-text">Ana Sayfa</Link></li>
            <li>/</li>
            <li><Link href="/my-recommendations" className="hover:text-text">Önerilerim</Link></li>
            <li>/</li>
            <li className="text-text font-medium">Düzenle</li>
          </ol>
        </nav>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-text">Öneriyi Düzenle</h1>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
            {success}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-6">
          {/* Title */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-text-light mb-2">
              Öneri Başlığı <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn: En iyi hamburgerci, Harika bir kitap..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
              maxLength={100}
            />
          </div>

          {/* Category */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-text-light mb-2">
              Kategori <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategory(cat.id)
                    setSubcategory('')
                  }}
                  className={`p-3 rounded-lg border text-left transition ${
                    category === cat.id
                      ? 'border-brand bg-yellow-50 text-text'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="text-xl mr-2">{cat.icon}</span>
                  <span className="text-sm font-medium">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Subcategory */}
          {selectedCategory && selectedCategory.subcategories.length > 0 && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-text-light mb-2">
                Alt Kategori
              </label>
              <select
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
              >
                <option value="">Seçiniz</option>
                {selectedCategory.subcategories.map((sub) => (
                  <option key={sub.id} value={sub.id}>{sub.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Location */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-text-light mb-2">
                Şehir <span className="text-red-500">*</span>
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
              >
                <option value="">Şehir seçiniz</option>
                {cities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-light mb-2">
                İlçe
              </label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="İlçe"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
              />
            </div>
          </div>

          {/* Description */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-text-light mb-2">
              Açıklama <span className="text-red-500">*</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Önerinizi detaylıca açıklayın..."
              rows={6}
              maxLength={2000}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent resize-none"
            />
            <p className="mt-1 text-sm text-gray-500">{description.length}/2000</p>
          </div>

          {/* Images */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-text-light mb-2">
              Görseller
            </label>
            
            {/* Upload area */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-brand transition"
            >
              <svg className="w-10 h-10 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-sm text-gray-600">Tıklayın veya sürükleyip bırakın</p>
              <p className="text-xs text-gray-400 mt-1">PNG, JPG, GIF (max 5 görsel)</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
            />

            {/* Image previews */}
            {images.length > 0 && (
              <div className="mt-4 space-y-2">
                {images.map((img, index) => (
                  <div
                    key={index}
                    className={`relative flex items-center gap-2 p-2 rounded-lg border-2 ${
                      index === 0
                        ? 'border-brand bg-brand/5'
                        : 'border-gray-200 bg-white'
                    }`}
                  >
                    {/* Image Thumbnail */}
                    <div className="relative w-20 h-20 flex-shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img}
                        alt={`Görsel ${index + 1}`}
                        className="w-full h-full object-cover rounded"
                      />
                      {index === 0 && (
                        <div className="absolute top-0 left-0 bg-brand text-white text-xs px-1.5 py-0.5 rounded-br">
                          Kapak
                        </div>
                      )}
                    </div>

                    {/* Image Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-700">
                        Görsel {index + 1}
                        {index === 0 && (
                          <span className="ml-2 text-xs text-brand font-semibold">(Kapak Fotoğrafı)</span>
                        )}
                      </p>
                      <p className="text-xs text-gray-500">
                        {index === 0
                          ? 'Bu görsel liste ve detay sayfalarında gösterilecek'
                          : 'Bu görsel detay sayfasında gösterilecek'}
                      </p>
                    </div>

                    {/* Controls */}
                    <div className="flex flex-col gap-1">
                      {/* Move Up */}
                      <button
                        type="button"
                        onClick={() => moveImage(index, 'up')}
                        disabled={index === 0}
                        className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded disabled:opacity-30 disabled:cursor-not-allowed transition"
                        title="Yukarı taşı"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                        </svg>
                      </button>
                      {/* Set as Cover */}
                      {index !== 0 && (
                        <button
                          type="button"
                          onClick={() => setCoverImage(index)}
                          className="p-1.5 bg-brand text-white hover:bg-brand-dark rounded transition text-xs font-medium"
                          title="Kapak fotoğrafı yap"
                        >
                          ⭐
                        </button>
                      )}
                      {/* Move Down */}
                      <button
                        type="button"
                        onClick={() => moveImage(index, 'down')}
                        disabled={index === images.length - 1}
                        className="p-1.5 bg-gray-100 hover:bg-gray-200 rounded disabled:opacity-30 disabled:cursor-not-allowed transition"
                        title="Aşağı taşı"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      {/* Remove */}
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="p-1.5 bg-red-100 hover:bg-red-200 text-red-600 rounded transition"
                        title="Sil"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Location Picker - Only for places category */}
          {category === 'places' && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-text-light mb-2">
                Mekan Konumu
              </label>
              
              {/* Input Mode Toggle */}
              <div className="flex space-x-2 mb-4">
                <button
                  type="button"
                  onClick={() => setLocationInputMode('map')}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition ${
                    locationInputMode === 'map'
                      ? 'bg-brand text-white'
                      : 'bg-secondary text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  🗺️ Haritadan Seç
                </button>
                <button
                  type="button"
                  onClick={() => setLocationInputMode('link')}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition ${
                    locationInputMode === 'link'
                      ? 'bg-brand text-white'
                      : 'bg-secondary text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  🔗 Google Maps Linki
                </button>
              </div>

              {/* Map Picker */}
              {locationInputMode === 'map' && (
                <div className="border border-gray-300 rounded-lg overflow-hidden">
                  <LocationPicker
                    latitude={latitude}
                    longitude={longitude}
                    onLocationChange={(lat, lng) => {
                      setLatitude(lat)
                      setLongitude(lng)
                      setGoogleMapsLink('') // Clear link when map is used
                    }}
                  />
                </div>
              )}

              {/* Google Maps Link Input */}
              {locationInputMode === 'link' && (
                <div>
                  <input
                    type="url"
                    value={googleMapsLink}
                    onChange={(e) => {
                      setGoogleMapsLink(e.target.value)
                    }}
                    placeholder="Örn: https://www.google.com/maps/place/... veya https://maps.app.goo.gl/..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Google Maps linkini yapıştırın. Link direkt olarak kaydedilecektir.
                  </p>
                  {googleMapsLink && !isGoogleMapsUrl(googleMapsLink) && (
                    <p className="text-xs text-red-500 mt-1">
                      ⚠ Geçerli bir Google Maps linki giriniz
                    </p>
                  )}
                  {googleMapsLink && isGoogleMapsUrl(googleMapsLink) && (
                    <p className="text-xs text-green-600 mt-1">
                      ✓ Google Maps linki kaydedilecek
                    </p>
                  )}
                </div>
              )}

              <p className="text-xs text-gray-400 mt-2">
                Mekanın tam konumunu belirleyin (opsiyonel)
              </p>
            </div>
          )}

          {/* Source Link */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-text-light mb-2">
              Kaynak Link
            </label>
            <input
              type="url"
              value={sourceLink}
              onChange={(e) => setSourceLink(e.target.value)}
              placeholder="https://..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
            />
          </div>

          {/* Paid toggle */}
          <div className="mb-6">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isPaid}
                onChange={(e) => setIsPaid(e.target.checked)}
                className="w-5 h-5 text-brand border-gray-300 rounded focus:ring-brand"
              />
              <span className="ml-3 text-sm font-medium text-text-light">
                Bu ücretli bir öneri
              </span>
            </label>
          </div>

          {/* Price */}
          {isPaid && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-text-light mb-2">
                Fiyat (₺) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Örn: 49"
                min="1"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
              />
            </div>
          )}

          {/* Submit */}
          <div className="flex items-center space-x-4">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 bg-brand text-white rounded-lg font-semibold hover:bg-brand-dark transition disabled:opacity-50"
            >
              {saving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
            </button>
            <Link
              href="/my-recommendations"
              className="px-6 py-3 bg-gray-200 text-text-light rounded-lg font-semibold hover:bg-gray-300 transition text-center"
            >
              İptal
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

