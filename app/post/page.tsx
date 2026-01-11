'use client'

import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { parseGoogleMapsUrl, isGoogleMapsUrl } from '@/lib/google-maps-parser'
import { getCategoryConfig } from '@/lib/category-config'

// Dynamically import LocationPicker to avoid SSR issues
const LocationPicker = dynamic(() => import('@/components/LocationPicker'), {
  ssr: false,
})

// Categories are now fetched from API

const cities = [
  'İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Konya',
  'Gaziantep', 'Mersin', 'Diyarbakır', 'Kayseri', 'Eskişehir', 'Denizli',
  'Samsun', 'Trabzon', 'Muğla', 'Aydın', 'Balıkesir', 'Kocaeli', 'Sakarya',
]

export default function PostPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Form states
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [subcategory, setSubcategory] = useState('')
  const [nestedSubcategory, setNestedSubcategory] = useState('')
  const [city, setCity] = useState('')
  const [district, setDistrict] = useState('')
  const [description, setDescription] = useState('')
  const [isPaid, setIsPaid] = useState(false)
  const [price, setPrice] = useState('')
  const [sourceLink, setSourceLink] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [imageUrl, setImageUrl] = useState('')
  const [imageUploadMode, setImageUploadMode] = useState<'file' | 'url'>('file')
  const [latitude, setLatitude] = useState<number | null>(null)
  const [longitude, setLongitude] = useState<number | null>(null)
  const [googleMapsLink, setGoogleMapsLink] = useState('')
  const [locationInputMode, setLocationInputMode] = useState<'map' | 'link'>('map')
  const [customFields, setCustomFields] = useState<Record<string, any>>({})
  const [categories, setCategories] = useState<any[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [currentStep, setCurrentStep] = useState(1)
  const [requestId, setRequestId] = useState<string | null>(null)
  const [isLoadingRequest, setIsLoadingRequest] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  // Fetch categories for post form
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch('/api/categories/for-post-form')
        if (res.ok) {
          const data = await res.json()
          setCategories(data.categories || [])
        }
      } catch (error) {
        console.error('Error fetching categories:', error)
      } finally {
        setCategoriesLoading(false)
      }
    }
    fetchCategories()
  }, [])

  // Clear irrelevant custom fields when subcategory changes for listing-recommendations
  useEffect(() => {
    if (category === 'listing-recommendations') {
      const newCustomFields: Record<string, any> = {}

      if (subcategory === 'vehicle-listings') {
        // Keep only vehicle-related fields
        if (customFields.year) newCustomFields.year = customFields.year
        if (customFields.mileage) newCustomFields.mileage = customFields.mileage
      } else if (subcategory === 'real-estate-listings') {
        // Keep only real estate-related fields
        if (customFields.listingType) newCustomFields.listingType = customFields.listingType
        if (customFields.rooms) newCustomFields.rooms = customFields.rooms
      } else if (!subcategory) {
        // If no subcategory selected, clear all custom fields
        setCustomFields({})
        return
      }

      // Only update if fields changed
      const fieldsChanged = Object.keys(newCustomFields).length !== Object.keys(customFields).length ||
        Object.keys(newCustomFields).some(key => newCustomFields[key] !== customFields[key])

      if (fieldsChanged) {
        setCustomFields(newCustomFields)
      }
    } else if (category !== 'listing-recommendations') {
      // If category changed away from listing-recommendations, clear custom fields
      setCustomFields({})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, subcategory])

  // Load request data if requestId is provided
  useEffect(() => {
    const requestIdParam = searchParams.get('requestId')
    const categoryParam = searchParams.get('category')
    const subcategoryParam = searchParams.get('subcategory')

    if (requestIdParam) {
      setRequestId(requestIdParam)
      setIsLoadingRequest(true)

      // Fetch request details
      fetch(`/api/requests/${requestIdParam}`)
        .then(res => res.json())
        .then(data => {
          if (data && data.title) {
            // Set title automatically
            setTitle(`${data.title} öneri talebine yanıt`)
            // Set category and subcategory from request
            if (data.category) {
              setCategory(data.category)
            }
            if (data.subcategory) {
              setSubcategory(data.subcategory)
            }
            // Set city if available
            if (data.city) {
              setCity(data.city)
            }
            if (data.district) {
              setDistrict(data.district)
            }
          }
          setIsLoadingRequest(false)
        })
        .catch(err => {
          console.error('Error loading request:', err)
          setIsLoadingRequest(false)
        })
    } else if (categoryParam) {
      // If no requestId but category is provided, just set category
      setCategory(categoryParam)
      if (subcategoryParam) {
        setSubcategory(subcategoryParam)
      }
    }
  }, [searchParams])

  const selectedCategory = categories && categories.length > 0 ? categories.find((c: any) => c.id === category) : null
  const categoryConfig = category ? getCategoryConfig(category) : null

  // Get top-level subcategories (no parent) - check by parentSubcategoryId
  const topLevelSubcategories = selectedCategory?.subcategories?.filter((sub: any) => !sub.parentSubcategoryId) || []

  // Get nested subcategories for selected subcategory
  const selectedSub = selectedCategory?.subcategories?.find((s: any) => s.id === subcategory)
  const nestedSubcategories = selectedSub?.childSubcategories || []

  // Reset custom fields when category changes
  useEffect(() => {
    setCustomFields({})
  }, [category])

  // File upload handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    const remainingSlots = 5 - images.length
    const filesToProcess = Array.from(files).slice(0, remainingSlots)
    const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

    filesToProcess.forEach(async (file) => {
      if (!file.type.startsWith('image/')) {
        setError('Lütfen geçerli bir resim dosyası seçin')
        return
      }

      if (file.size > MAX_FILE_SIZE) {
        setError(`${file.name} dosyası çok büyük. Maksimum dosya boyutu 5MB'dır.`)
        return
      }

      const formData = new FormData()
      formData.append('file', file)

      try {
        setError('Yükleniyor...')
        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        if (!res.ok) throw new Error('Yükleme başarısız')

        const data = await res.json()
        setImages(prev => [...prev, data.url])
        setError('')
      } catch (err) {
        console.error('Upload Error:', err)
        setError('Görsel yüklenirken bir hata oluştu')
      }
    })

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const addImageUrl = () => {
    if (imageUrl.trim() && images.length < 5) {
      // URL uzunluğunu kontrol et (base64 için yaklaşık limit)
      const MAX_URL_LENGTH = 7 * 1024 * 1024 // ~7MB base64 string
      if (imageUrl.trim().length > MAX_URL_LENGTH) {
        setError('Resim URL\'si çok büyük. Maksimum boyut 5MB\'dır.')
        return
      }
      setImages([...images, imageUrl.trim()])
      setImageUrl('')
      setError('')
    }
  }

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index))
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

    if (!title.trim()) {
      setError('Başlık gereklidir')
      return
    }
    if (!category) {
      setError('Kategori seçiniz')
      return
    }

    const categoryConfig = getCategoryConfig(category)

    // Category-specific validations
    if (categoryConfig.requiresCity && !city) {
      setError('Şehir seçiniz')
      return
    }

    if (categoryConfig.requiresSourceLink && !sourceLink?.trim()) {
      setError('Kaynak linki gereklidir')
      return
    }

    // Validate custom fields
    if (categoryConfig.customFields) {
      for (const field of categoryConfig.customFields) {
        if (field.required && !customFields[field.id]?.toString().trim()) {
          setError(`${field.label} gereklidir`)
          return
        }
      }
    }

    if (!description.trim()) {
      setError('Açıklama gereklidir')
      return
    }

    if (isPaid && (!price || parseFloat(price) <= 0)) {
      setError('Ücretli öneri için geçerli bir fiyat giriniz')
      return
    }

    // Validate location for categories that require it
    if (categoryConfig.requiresLocation) {
      if (locationInputMode === 'map' && (!latitude || !longitude)) {
        setError('Bu kategori için haritadan konum seçmelisiniz.')
        setIsSubmitting(false)
        return
      }
      if (locationInputMode === 'link' && (!googleMapsLink || !isGoogleMapsUrl(googleMapsLink))) {
        setError('Bu kategori için geçerli bir Google Maps linki giriniz veya haritadan konum seçiniz.')
        setIsSubmitting(false)
        return
      }
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          subcategory: nestedSubcategory || subcategory || null,
          city,
          district: district || null,
          images,
          isPaid,
          price: isPaid ? parseFloat(price) : null,
          sourceLink: sourceLink || null,
          latitude: categoryConfig?.requiresLocation && locationInputMode === 'map' ? latitude : null,
          longitude: categoryConfig?.requiresLocation && locationInputMode === 'map' ? longitude : null,
          googleMapsLink: categoryConfig?.requiresLocation && locationInputMode === 'link' && googleMapsLink ? googleMapsLink : null,
          customFields: Object.keys(customFields).length > 0 ? customFields : null,
          requestId: requestId || null,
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
            throw new Error('Sunucudan geçersiz yanıt alındı')
          }
        }
      }

      if (!response.ok) {
        throw new Error(data.error || `Sunucu hatası: ${response.status}`)
      }

      router.push('/my-recommendations')
    } catch (err: any) {
      console.error('Submit error:', err)
      setError(err.message || 'Öneri paylaşılırken bir hata oluştu')
      setIsSubmitting(false)
    }
  }

  if (status === 'loading') {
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
    <main className="min-h-screen bg-secondary py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        {/* Breadcrumb */}
        <nav className="mb-6" aria-label="Breadcrumb">
          <ol className="flex items-center space-x-2 text-sm text-gray-500">
            <li><Link href="/" className="hover:text-text">Ana Sayfa</Link></li>
            <li>/</li>
            <li className="text-text font-medium">Öneri Paylaş</li>
          </ol>
        </nav>

        {/* Header */}
        <header className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h1 className="text-2xl font-bold text-text">Yeni Öneri Paylaş</h1>
          <p className="text-gray-500 mt-1">Değerli bilgilerinizi başkalarıyla paylaşın</p>
        </header>

        {/* Progress Steps */}
        <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className={`flex items-center ${currentStep >= 1 ? 'text-text' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${currentStep >= 1 ? 'bg-brand text-white' : 'bg-gray-200'}`}>1</div>
              <span className="ml-2 text-sm font-medium hidden sm:block">Temel Bilgiler</span>
            </div>
            <div className={`flex-1 h-1 mx-4 ${currentStep >= 2 ? 'bg-brand' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center ${currentStep >= 2 ? 'text-text' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${currentStep >= 2 ? 'bg-brand text-white' : 'bg-gray-200'}`}>2</div>
              <span className="ml-2 text-sm font-medium hidden sm:block">Detaylar</span>
            </div>
            <div className={`flex-1 h-1 mx-4 ${currentStep >= 3 ? 'bg-brand' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center ${currentStep >= 3 ? 'text-text' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${currentStep >= 3 ? 'bg-brand text-white' : 'bg-gray-200'}`}>3</div>
              <span className="ml-2 text-sm font-medium hidden sm:block">Önizleme</span>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Step 1: Basic Info */}
          {currentStep === 1 && (
            <section className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-6 space-y-6" aria-labelledby="step1-heading">
              <h2 id="step1-heading" className="text-lg font-semibold text-text border-b pb-3">Temel Bilgiler</h2>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-text-light mb-2">
                  Öneri Başlığı <span className="text-red-500">*</span>
                </label>
                {requestId && (
                  <div className="mb-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <span className="font-medium">Talep Yanıtı:</span> Bu öneri bir talep yanıtı olarak oluşturuluyor. Başlık otomatik olarak ayarlandı.
                    </p>
                  </div>
                )}
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Örn: Beeves Diner, Apple AirPods Pro 2"
                  className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent ${requestId ? 'bg-gray-50 cursor-not-allowed' : ''
                    }`}
                  maxLength={100}
                  readOnly={!!requestId}
                />
                <p className="text-xs text-gray-400 mt-1">{title.length}/100 karakter</p>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-text-light mb-2">
                  Kategori <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {categoriesLoading ? (
                    <div className="col-span-full text-center py-4 text-gray-500">Kategoriler yükleniyor...</div>
                  ) : categories.length === 0 ? (
                    <div className="col-span-full text-center py-4 text-gray-500">Kategori bulunamadı</div>
                  ) : (
                    categories.map((cat: any) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setCategory(cat.id)
                          setSubcategory('')
                          setNestedSubcategory('')
                        }}
                        className={`p-3 border rounded-lg text-left transition ${category === cat.id
                          ? 'border-heading bg-blue-50 text-text'
                          : 'border-gray-200 hover:border-gray-300'
                          }`}
                      >
                        <span className="text-xl">{cat.icon}</span>
                        <span className="block text-sm font-medium mt-1">{cat.name}</span>
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Subcategory */}
              {selectedCategory && topLevelSubcategories.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-text-light mb-2">
                    Alt Kategori
                  </label>
                  <select
                    value={subcategory}
                    onChange={(e) => {
                      setSubcategory(e.target.value)
                      setNestedSubcategory('')
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent"
                  >
                    <option value="">Alt kategori seçin</option>
                    {topLevelSubcategories.map((sub: any) => (
                      <option key={sub.id} value={sub.id}>{sub.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Nested Subcategory */}
              {subcategory && nestedSubcategories && nestedSubcategories.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-text-light mb-2">
                    {category === 'listing-recommendations'
                      ? (selectedSub?.slug === 'vehicle-listings' || selectedSub?.slug?.startsWith('vehicle-') ? 'Araç Tipi' : 'Emlak Tipi')
                      : 'Alt Kategori Detayı'}
                  </label>
                  <select
                    value={nestedSubcategory}
                    onChange={(e) => setNestedSubcategory(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent"
                  >
                    <option value="">Seçiniz</option>
                    {nestedSubcategories.map((sub: any) => (
                      <option key={sub.id} value={sub.id}>{sub.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Location - Only show if category requires city */}
              {categoryConfig?.requiresCity && (
                <div className={`grid gap-4 ${categoryConfig.requiresDistrict ? 'grid-cols-2' : 'grid-cols-1'}`}>
                  <div>
                    <label className="block text-sm font-medium text-text-light mb-2">
                      Şehir <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent"
                    >
                      <option value="">Şehir seçin</option>
                      {cities.map((c) => (
                        <option key={c} value={c}>{c}</option>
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
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        placeholder="Örn: Kadıköy, Çankaya"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Next Button */}
              <div className="flex justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  disabled={!title || !category || (categoryConfig?.requiresCity && !city)}
                  className="px-6 py-3 bg-brand text-white rounded-lg hover:bg-brand transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Devam Et
                </button>
              </div>
            </section>
          )}

          {/* Step 2: Details */}
          {currentStep === 2 && (
            <section className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-6 space-y-6" aria-labelledby="step2-heading">
              <h2 id="step2-heading" className="text-lg font-semibold text-text border-b pb-3">Detaylar</h2>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-text-light mb-2">
                  Açıklama <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={6}
                  placeholder="Önerinizi detaylı bir şekilde açıklayın. Neden tavsiye ediyorsunuz? Ne gibi avantajları var?"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent resize-none"
                  maxLength={2000}
                />
                <p className="text-xs text-gray-400 mt-1">{description.length}/2000 karakter</p>
              </div>

              {/* Images */}
              <div>
                <label className="block text-sm font-medium text-text-light mb-2">
                  Görseller
                </label>

                {/* Upload Mode Toggle */}
                <div className="flex space-x-2 mb-4">
                  <button
                    type="button"
                    onClick={() => setImageUploadMode('file')}
                    className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition ${imageUploadMode === 'file'
                      ? 'bg-brand text-white'
                      : 'bg-secondary text-gray-600 hover:bg-gray-200'
                      }`}
                  >
                    📁 Bilgisayardan Yükle
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageUploadMode('url')}
                    className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition ${imageUploadMode === 'url'
                      ? 'bg-brand text-white'
                      : 'bg-secondary text-gray-600 hover:bg-gray-200'
                      }`}
                  >
                    🔗 URL ile Ekle
                  </button>
                </div>

                {/* File Upload */}
                {imageUploadMode === 'file' && (
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition ${images.length >= 5
                        ? 'border-gray-200 bg-secondary cursor-not-allowed'
                        : 'border-gray-300 hover:border-heading hover:bg-blue-50'
                        }`}
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <svg className="w-10 h-10 mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <p className="mb-2 text-sm text-gray-500">
                          <span className="font-semibold">Tıklayın</span> veya sürükleyip bırakın
                        </p>
                        <p className="text-xs text-gray-400">PNG, JPG, GIF (Maks. 5 görsel)</p>
                      </div>
                    </label>
                    <p className="text-xs text-gray-500 mt-2">
                      💡 İpucu: Sahibinden&apos;deki görsellere sağ tıklayıp &quot;Resmi farklı kaydet&quot; ile bilgisayarınıza indirin, sonra buradan yükleyin.
                    </p>
                  </div>
                )}

                {/* URL Input */}
                {imageUploadMode === 'url' && (
                  <div className="flex space-x-2">
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="Görsel URL'si girin (örn: https://...)"
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent"
                    />
                    <button
                      type="button"
                      onClick={addImageUrl}
                      disabled={!imageUrl.trim() || images.length >= 5}
                      className="px-4 py-3 bg-secondary text-text-light rounded-lg hover:bg-gray-200 transition disabled:opacity-50"
                    >
                      Ekle
                    </button>
                  </div>
                )}

                <p className="text-xs text-gray-400 mt-2">En fazla 5 görsel ekleyebilirsiniz ({images.length}/5)</p>

                {/* Image Preview */}
                {images.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {images.map((img, index) => (
                      <div
                        key={index}
                        className={`relative flex items-center gap-2 p-2 rounded-lg border-2 ${index === 0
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

              {/* Location Picker - Only for categories that require location */}
              {categoryConfig?.requiresLocation && (
                <div>
                  <label className="block text-sm font-medium text-text-light mb-2">
                    Mekan Konumu
                  </label>

                  {/* Input Mode Toggle */}
                  <div className="flex space-x-2 mb-4">
                    <button
                      type="button"
                      onClick={() => setLocationInputMode('map')}
                      className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition ${locationInputMode === 'map'
                        ? 'bg-brand text-white'
                        : 'bg-secondary text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                      🗺️ Haritadan Seç
                    </button>
                    <button
                      type="button"
                      onClick={() => setLocationInputMode('link')}
                      className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition ${locationInputMode === 'link'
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
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent"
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

              {/* Source Link - Show for all categories, required for some */}
              <div>
                <label className="block text-sm font-medium text-text-light mb-2">
                  Kaynak Linki {categoryConfig?.requiresSourceLink && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="url"
                  value={sourceLink}
                  onChange={(e) => setSourceLink(e.target.value)}
                  placeholder={
                    category === 'books-media'
                      ? "Örn: https://www.netflix.com/... veya https://www.amazon.com/..."
                      : "Örn: https://sahibinden.com/ilan/12345"
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent"
                />
                <p className="text-xs text-gray-400 mt-1">
                  {category === 'books-media'
                    ? 'Satın alma, izleme veya dinleme linki (gerekli)'
                    : 'İlan veya ürün sayfası linki'}
                </p>
              </div>

              {/* Category-specific Custom Fields */}
              {categoryConfig?.customFields && categoryConfig.customFields.length > 0 && (() => {
                // Filter custom fields based on subcategory for "listing-recommendations"
                let fieldsToShow = categoryConfig.customFields

                if (category === 'listing-recommendations' && subcategory) {
                  // Get subcategory slug to check type
                  const selectedSub = selectedCategory?.subcategories?.find((s: any) => s.id === subcategory)
                  const subcategorySlug = selectedSub?.slug || ''

                  if (subcategorySlug === 'vehicle-listings' || subcategorySlug.startsWith('vehicle-')) {
                    // Show only vehicle-related fields
                    fieldsToShow = categoryConfig.customFields.filter(field =>
                      field.id === 'year' || field.id === 'mileage'
                    )
                  } else if (subcategorySlug === 'real-estate-listings' || subcategorySlug.startsWith('real-estate-')) {
                    // Show only real estate-related fields
                    fieldsToShow = categoryConfig.customFields.filter(field =>
                      field.id === 'listingType' || field.id === 'rooms'
                    )
                  } else {
                    // For other subcategories, show all fields
                    fieldsToShow = categoryConfig.customFields
                  }
                }

                if (fieldsToShow.length === 0) return null

                return (
                  <div className="space-y-4 border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-semibold text-text-light mb-4">
                      {categoryConfig.name} Özel Bilgileri
                    </h3>
                    {fieldsToShow.map((field) => (
                      <div key={field.id}>
                        <label className="block text-sm font-medium text-text-light mb-2">
                          {field.label} {field.required && <span className="text-red-500">*</span>}
                        </label>
                        {field.type === 'select' ? (
                          <select
                            value={customFields[field.id] || ''}
                            onChange={(e) => setCustomFields(prev => ({ ...prev, [field.id]: e.target.value }))}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent"
                            required={field.required}
                          >
                            <option value="">Seçiniz</option>
                            {field.options?.map((opt) => (
                              <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                          </select>
                        ) : field.type === 'textarea' ? (
                          <textarea
                            value={customFields[field.id] || ''}
                            onChange={(e) => setCustomFields(prev => ({ ...prev, [field.id]: e.target.value }))}
                            placeholder={field.placeholder}
                            rows={3}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent resize-none"
                            required={field.required}
                          />
                        ) : (
                          <input
                            type={field.type}
                            value={customFields[field.id] || ''}
                            onChange={(e) => setCustomFields(prev => ({ ...prev, [field.id]: e.target.value }))}
                            placeholder={field.placeholder}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent"
                            required={field.required}
                            min={field.type === 'number' ? 0 : undefined}
                            step={field.type === 'number' ? field.id === 'rating' ? 0.1 : 1 : undefined}
                            max={field.id === 'rating' ? 5 : undefined}
                          />
                        )}
                        {field.helpText && (
                          <p className="text-xs text-gray-400 mt-1">{field.helpText}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )
              })()}

              {/* Paid Toggle */}
              <div className="bg-secondary rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-text">Ücretli Öneri</p>
                    <p className="text-sm text-gray-500">Bu öneriyi ücretli olarak paylaşmak ister misiniz?</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsPaid(!isPaid)}
                    className={`relative w-14 h-7 rounded-full transition ${isPaid ? 'bg-brand' : 'bg-gray-300'}`}
                  >
                    <span className={`absolute top-1 left-1 w-5 h-5 bg-background-light rounded-full transition-transform ${isPaid ? 'translate-x-7' : ''}`}></span>
                  </button>
                </div>

                {isPaid && (
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-text-light mb-2">
                      Fiyat (₺) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="Örn: 49"
                      min="1"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent"
                    />
                    <p className="text-xs text-gray-400 mt-1">Kullanıcılar bu tutarı ödeyerek öneri detaylarını görebilecek</p>
                  </div>
                )}
              </div>

              {/* Validation Messages */}
              {(!description || (categoryConfig?.requiresSourceLink && !sourceLink?.trim()) || (categoryConfig?.requiresLocation && locationInputMode === 'map' && (!latitude || !longitude)) || (categoryConfig?.requiresLocation && locationInputMode === 'link' && !googleMapsLink?.trim())) && (
                <div className="bg-amber-50 border border-amber-200 text-amber-700 px-4 py-3 rounded-lg text-sm">
                  <p className="font-medium mb-1">Devam etmek için aşağıdaki alanları doldurun:</p>
                  <ul className="list-disc list-inside space-y-1">
                    {!description && <li>Açıklama gereklidir</li>}
                    {categoryConfig?.requiresSourceLink && !sourceLink?.trim() && <li>Kaynak linki gereklidir</li>}
                    {categoryConfig?.requiresLocation && locationInputMode === 'map' && (!latitude || !longitude) && <li>Haritadan konum seçilmelidir</li>}
                    {categoryConfig?.requiresLocation && locationInputMode === 'link' && !googleMapsLink?.trim() && <li>Google Maps linki gereklidir</li>}
                  </ul>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-4">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-6 py-3 bg-secondary text-text-light rounded-lg hover:bg-gray-200 transition font-medium"
                >
                  Geri
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  disabled={
                    !description ||
                    (categoryConfig?.requiresSourceLink && !sourceLink?.trim()) ||
                    (categoryConfig?.requiresLocation && locationInputMode === 'map' && (!latitude || !longitude)) ||
                    (categoryConfig?.requiresLocation && locationInputMode === 'link' && !googleMapsLink?.trim())
                  }
                  className="px-6 py-3 bg-brand text-white rounded-lg hover:bg-brand transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Önizleme
                </button>
              </div>
            </section>
          )}

          {/* Step 3: Preview */}
          {currentStep === 3 && (
            <section className="space-y-6" aria-labelledby="step3-heading">
              <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 id="step3-heading" className="text-lg font-semibold text-text border-b pb-3 mb-6">Önizleme</h2>

                {/* Preview Card */}
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  {images[0] && (
                    <div className="relative h-64">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={images[0]}
                        alt={title}
                        className="w-full h-full object-cover"
                      />
                      {isPaid && (
                        <span className="absolute top-3 left-3 bg-accent text-white text-sm font-bold px-3 py-1 rounded shadow-md">
                          ÜCRETLİ
                        </span>
                      )}
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-xs bg-secondary text-gray-600 px-2 py-0.5 rounded">
                        {categories.find(c => c.id === category)?.name}
                      </span>
                      {subcategory && (
                        <span className="text-xs bg-secondary text-gray-500 px-2 py-0.5 rounded">
                          {selectedCategory?.subcategories.find(s => s.id === subcategory)?.name}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-semibold text-text">{title}</h3>
                    <p className="text-gray-500 mt-1">{city}{district && ` / ${district}`}</p>
                    {isPaid && price && (
                      <p className="text-lg font-bold text-green-600 mt-2">₺{price}</p>
                    )}
                    <p className="text-gray-600 mt-4 line-clamp-3">{description}</p>

                    <div className="flex items-center space-x-3 mt-4 pt-4 border-t border-gray-100">
                      <div className="w-10 h-10 rounded-full bg-brand flex items-center justify-center">
                        <span className="font-bold text-text">
                          {session.user?.name?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-text">{session.user?.name}</p>
                        <p className="text-xs text-gray-500">Şimdi</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* All Images Preview */}
                {images.length > 1 && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-text-light mb-2">Tüm Görseller ({images.length})</p>
                    <div className="grid grid-cols-5 gap-2">
                      {images.map((img, index) => (
                        <div key={index} className="aspect-square rounded-lg overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img}
                            alt={`Görsel ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              {/* Submit Buttons */}
              <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setCurrentStep(2)}
                    className="px-6 py-3 bg-secondary text-text-light rounded-lg hover:bg-gray-200 transition font-medium"
                  >
                    Geri
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-8 py-3 bg-brand text-white rounded-lg hover:bg-brand-dark transition font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-heading"></div>
                        <span>Paylaşılıyor...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Öneriyi Paylaş</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </section>
          )}
        </form>
      </div>
    </main>
  )
}
