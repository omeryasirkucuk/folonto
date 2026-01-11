'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from '@/components/Sidebar'

const categories = [
  {
    id: 'products',
    name: 'Ürünler',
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
    subcategories: [],
  },
]

const cities = [
  'İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Konya', 'Gaziantep', 'Mersin', 'Kayseri'
]

export default function DetailedSearchPage() {
  const router = useRouter()
  const [filters, setFilters] = useState({
    keyword: '',
    category: '',
    subcategory: '',
    city: '',
    minPrice: '',
    maxPrice: '',
    isPaid: 'all', // all, free, paid
  })

  const selectedCategory = categories.find(c => c.id === filters.category)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const query = new URLSearchParams()
    if (filters.keyword) query.set('q', filters.keyword)
    if (filters.category) query.set('category', filters.category)
    if (filters.subcategory) query.set('subcategory', filters.subcategory)
    if (filters.city) query.set('city', filters.city)
    if (filters.minPrice) query.set('minPrice', filters.minPrice)
    if (filters.maxPrice) query.set('maxPrice', filters.maxPrice)
    if (filters.isPaid !== 'all') query.set('isPaid', filters.isPaid)
    
    router.push(`/listings?${query.toString()}`)
  }

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 bg-secondary min-h-[calc(100vh-64px)]">
        <div className="w-full px-4 py-6 sm:px-6 lg:px-8">
          <div className="w-full max-w-4xl mx-auto">
            <header>
              <h1 className="text-2xl sm:text-3xl font-bold text-text mb-6 sm:mb-8">Detaylı Arama</h1>
            </header>
            
            <form onSubmit={handleSearch} className="bg-background-light rounded-lg shadow-md border border-gray-200 p-4 sm:p-6 lg:p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Keyword */}
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-semibold text-text-light mb-2">
                    Kelime ile Ara
                  </label>
                  <input
                    type="text"
                    placeholder="Örneğin: Tesla, AirPods, Restoran..."
                    value={filters.keyword}
                    onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent outline-none"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-semibold text-text-light mb-2">
                    Kategori
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) => setFilters({ ...filters, category: e.target.value, subcategory: '' })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent outline-none bg-background-light"
                  >
                    <option value="">Tüm Kategoriler</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                {/* Subcategory - Only show if category is selected and has subcategories */}
                {selectedCategory && selectedCategory.subcategories.length > 0 && (
                  <div>
                    <label className="block text-sm font-semibold text-text-light mb-2">
                      Alt Kategori
                    </label>
                    <select
                      value={filters.subcategory}
                      onChange={(e) => setFilters({ ...filters, subcategory: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent outline-none bg-background-light"
                    >
                      <option value="">Tüm Alt Kategoriler</option>
                      {selectedCategory.subcategories.map((sub) => (
                        <option key={sub.id} value={sub.id}>{sub.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* City - Always show, but move to next row if subcategory is shown */}
                <div className={selectedCategory && selectedCategory.subcategories.length > 0 ? 'col-span-1 md:col-span-1' : ''}>
                  <label className="block text-sm font-semibold text-text-light mb-2">
                    Şehir
                  </label>
                  <select
                    value={filters.city}
                    onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent outline-none bg-background-light"
                  >
                    <option value="">Tüm Türkiye</option>
                    {cities.map((city) => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>

                {/* Price Range */}
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-semibold text-text-light mb-2">
                    Fiyat Aralığı (₺)
                  </label>
                  <div className="flex flex-wrap items-center gap-4">
                    {/* Min Price */}
                    <div className="flex gap-1 flex-1 min-w-[200px]">
                      <button
                        type="button"
                        onClick={() => {
                          const current = parseFloat(filters.minPrice) || 0
                          const newValue = Math.max(0, current - 10)
                          setFilters({ ...filters, minPrice: newValue.toString() })
                        }}
                        className="px-3 py-3 border border-gray-300 rounded-l-lg hover:bg-gray-100 transition text-gray-600 font-semibold"
                        title="10 TL azalt"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        placeholder="Min"
                        min="0"
                        step="10"
                        value={filters.minPrice}
                        onChange={(e) => {
                          const value = e.target.value
                          if (value === '' || parseFloat(value) >= 0) {
                            setFilters({ ...filters, minPrice: value })
                          }
                        }}
                        className="flex-1 px-4 py-3 border-y border-gray-300 focus:ring-2 focus:ring-brand focus:border-transparent outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const current = parseFloat(filters.minPrice) || 0
                          const newValue = current + 10
                          setFilters({ ...filters, minPrice: newValue.toString() })
                        }}
                        className="px-3 py-3 border border-gray-300 rounded-r-lg hover:bg-gray-100 transition text-gray-600 font-semibold"
                        title="10 TL artır"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-gray-400">-</span>
                    {/* Max Price */}
                    <div className="flex gap-1 flex-1 min-w-[200px]">
                      <button
                        type="button"
                        onClick={() => {
                          const current = parseFloat(filters.maxPrice) || 0
                          const newValue = Math.max(0, current - 10)
                          setFilters({ ...filters, maxPrice: newValue.toString() })
                        }}
                        className="px-3 py-3 border border-gray-300 rounded-l-lg hover:bg-gray-100 transition text-gray-600 font-semibold"
                        title="10 TL azalt"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        placeholder="Max"
                        min="0"
                        step="10"
                        value={filters.maxPrice}
                        onChange={(e) => {
                          const value = e.target.value
                          if (value === '' || parseFloat(value) >= 0) {
                            setFilters({ ...filters, maxPrice: value })
                          }
                        }}
                        className="flex-1 px-4 py-3 border-y border-gray-300 focus:ring-2 focus:ring-brand focus:border-transparent outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const current = parseFloat(filters.maxPrice) || 0
                          const newValue = current + 10
                          setFilters({ ...filters, maxPrice: newValue.toString() })
                        }}
                        className="px-3 py-3 border border-gray-300 rounded-r-lg hover:bg-gray-100 transition text-gray-600 font-semibold"
                        title="10 TL artır"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Paid/Free Toggle */}
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-semibold text-text-light mb-4">
                    Ödeme Durumu
                  </label>
                  <div className="flex flex-wrap gap-4">
                    <label className="flex items-center space-x-2 cursor-pointer group">
                      <input
                        type="radio"
                        name="isPaid"
                        value="all"
                        checked={filters.isPaid === 'all'}
                        onChange={(e) => setFilters({ ...filters, isPaid: e.target.value })}
                        className="w-5 h-5 text-text focus:ring-brand"
                      />
                      <span className="text-text-light group-hover:text-text">Hepsi</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer group">
                      <input
                        type="radio"
                        name="isPaid"
                        value="free"
                        checked={filters.isPaid === 'free'}
                        onChange={(e) => setFilters({ ...filters, isPaid: e.target.value })}
                        className="w-5 h-5 text-text focus:ring-brand"
                      />
                      <span className="text-text-light group-hover:text-text text-green-600 font-medium">Sadece Ücretsizler</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer group">
                      <input
                        type="radio"
                        name="isPaid"
                        value="paid"
                        checked={filters.isPaid === 'paid'}
                        onChange={(e) => setFilters({ ...filters, isPaid: e.target.value })}
                        className="w-5 h-5 text-text focus:ring-brand"
                      />
                      <span className="text-text-light group-hover:text-text text-text font-medium">Sadece Ücretliler</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="mt-6 sm:mt-10 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setFilters({ keyword: '', category: '', subcategory: '', city: '', minPrice: '', maxPrice: '', isPaid: 'all' })}
                  className="text-gray-500 hover:text-red-600 font-medium transition text-center sm:text-left"
                >
                  Filtreleri Temizle
                </button>
                <button
                  type="submit"
                  className="bg-brand text-white px-6 sm:px-10 py-3 sm:py-3.5 rounded-lg font-bold text-base sm:text-lg hover:bg-brand transition shadow-lg w-full sm:w-auto"
                >
                  Arama Yap
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}

