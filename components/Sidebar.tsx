'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { usePathname, useSearchParams, useRouter } from 'next/navigation'
import { getCategoryConfig } from '@/lib/category-config'

interface Category {
  id: string
  name: string
  icon?: string
  count: number
  subcategories: Array<{
    id: string
    name: string
    count: number
  }>
}

// Categories are now fetched from API - see useEffect below

const cities = [
  'İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Konya', 
  'Gaziantep', 'Mersin', 'Diyarbakır', 'Kayseri', 'Eskişehir', 'Denizli',
  'Malatya', 'Samsun', 'Kahramanmaraş', 'Van', 'Batman', 'Elazığ', 'Trabzon'
]

export default function Sidebar() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [isExpanded, setIsExpanded] = useState(true)
  const [categoryData, setCategoryData] = useState<any>(null)

  // Check if we're on a category page
  const isCategoryPage = pathname?.startsWith('/category/')
  const categorySlug = isCategoryPage ? pathname.split('/')[2] : null
  const subcategorySlug = isCategoryPage && pathname.split('/').length > 3 ? pathname.split('/')[3] : null
  const category = categorySlug ? categories.find(c => c.id === categorySlug) : null
  const categoryConfig = categorySlug ? getCategoryConfig(categorySlug) : null

  // Read filters from URL params
  const selectedSubcategory = searchParams?.get('subcategory') || (subcategorySlug || null)
  const selectedCity = searchParams?.get('city') || null
  const minPrice = searchParams?.get('minPrice') || ''
  const maxPrice = searchParams?.get('maxPrice') || ''
  const isPaid = (searchParams?.get('isPaid') as 'all' | 'free' | 'paid') || 'all'

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories/counts', {
          cache: 'no-store', // Prevent caching to avoid stale data
        })
        if (response.ok) {
          const data = await response.json()
          setCategories(data.categories || [])
          if (categorySlug) {
            const found = data.categories.find((c: any) => c.id === categorySlug)
            setCategoryData(found)
          }
        } else {
          console.error('Failed to fetch categories:', response.status, response.statusText)
          // Set empty array on error to prevent infinite loading
          setCategories([])
        }
      } catch (error) {
        console.error('Error fetching categories:', error)
        // Set empty array on error to prevent infinite loading
        setCategories([])
      } finally {
        setLoading(false)
      }
    }

    fetchCategories()
  }, [categorySlug])

  const handleFilterChange = (filterType: string, value: any) => {
    const params = new URLSearchParams(searchParams?.toString() || '')
    
    if (filterType === 'subcategory') {
      if (value === selectedSubcategory) {
        params.delete('subcategory')
      } else {
        params.set('subcategory', value)
      }
    } else if (filterType === 'city') {
      if (value === selectedCity || !value) {
        params.delete('city')
      } else {
        params.set('city', value)
      }
    } else if (filterType === 'minPrice') {
      if (value) {
        params.set('minPrice', value)
      } else {
        params.delete('minPrice')
      }
    } else if (filterType === 'maxPrice') {
      if (value) {
        params.set('maxPrice', value)
      } else {
        params.delete('maxPrice')
      }
    } else if (filterType === 'isPaid') {
      if (value === 'all') {
        params.delete('isPaid')
      } else {
        params.set('isPaid', value)
      }
    }
    
    params.delete('page') // Reset to page 1 when filters change
    
    const newUrl = `${pathname}${params.toString() ? `?${params.toString()}` : ''}`
    router.push(newUrl)
  }

  const clearFilters = () => {
    router.push(pathname || '/')
  }

  // Show filters if on category page, otherwise show category list
  const showFilters = isCategoryPage && category

  return (
    <aside className={`hidden md:block ${isExpanded ? 'w-64' : 'w-16'} bg-white border-r border-gray-200 h-[calc(100vh-64px)] overflow-y-auto sticky top-16 transition-all duration-300 shadow-sm`}>
      <div className="p-4">
        {/* Toggle Button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={`w-full mb-4 p-2.5 rounded-lg transition flex items-center justify-center ${
            isExpanded 
              ? 'bg-brand text-white hover:bg-brand-dark' 
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
          title={isExpanded ? (showFilters ? 'Filtreleri Gizle' : 'Kategorileri Gizle') : (showFilters ? 'Filtreleri Göster' : 'Kategorileri Göster')}
        >
          {isExpanded ? (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              <span className="ml-2 text-sm font-semibold">
                {showFilters ? 'Filtreler' : 'Kategoriler'}
              </span>
            </>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>

        {/* Category Filters (when on category page) */}
        {showFilters && isExpanded && (
          <div className="space-y-5">
            {/* Subcategories */}
            {categoryData?.subcategories && categoryData.subcategories.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Alt Kategoriler</h3>
                <div className="space-y-1.5">
                  {categoryData.subcategories.map((sub: any) => {
                    const count = sub.count || 0
                    const isSelected = selectedSubcategory === sub.id
                    return (
                      <Link
                        key={sub.id}
                        href={`/category/${categorySlug}/${sub.id}`}
                        className={`block py-2 px-3 rounded-lg text-sm transition ${
                          isSelected
                            ? 'bg-brand text-white font-medium shadow-sm'
                            : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{sub.name}</span>
                          <span className={`text-xs ${
                            isSelected ? 'text-white/80' : 'text-gray-500'
                          }`}>
                            ({count.toLocaleString()})
                          </span>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}

            {/* City Filter - Only show if category requires city */}
            {categoryConfig?.showCityFilter && (
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Şehir</h3>
                <select
                  value={selectedCity || ''}
                  onChange={(e) => handleFilterChange('city', e.target.value || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent outline-none text-sm bg-white"
                >
                  <option value="">Tüm Şehirler</option>
                  {cities.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Price Range */}
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Fiyat Aralığı (₺)</h3>
              <div className="space-y-2">
                {/* Min Price */}
                <div className="flex gap-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      const current = parseFloat(minPrice) || 0
                      const newValue = Math.max(0, current - 10)
                      handleFilterChange('minPrice', newValue.toString())
                    }}
                    className="px-1.5 py-1.5 border border-gray-300 rounded-l-lg hover:bg-gray-100 transition text-gray-600 font-semibold text-xs"
                    title="10 TL azalt"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    placeholder="Min"
                    min="0"
                    step="10"
                    value={minPrice}
                    onChange={(e) => {
                      const value = e.target.value
                      if (value === '' || parseFloat(value) >= 0) {
                        handleFilterChange('minPrice', value)
                      }
                    }}
                    className="flex-1 px-2 py-1.5 border-y border-gray-300 focus:ring-2 focus:ring-brand focus:border-transparent outline-none text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const current = parseFloat(minPrice) || 0
                      const newValue = current + 10
                      handleFilterChange('minPrice', newValue.toString())
                    }}
                    className="px-1.5 py-1.5 border border-gray-300 rounded-r-lg hover:bg-gray-100 transition text-gray-600 font-semibold text-xs"
                    title="10 TL artır"
                  >
                    +
                  </button>
                </div>
                {/* Max Price */}
                <div className="flex gap-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      const current = parseFloat(maxPrice) || 0
                      const newValue = Math.max(0, current - 10)
                      handleFilterChange('maxPrice', newValue.toString())
                    }}
                    className="px-1.5 py-1.5 border border-gray-300 rounded-l-lg hover:bg-gray-100 transition text-gray-600 font-semibold text-xs"
                    title="10 TL azalt"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    placeholder="Max"
                    min="0"
                    step="10"
                    value={maxPrice}
                    onChange={(e) => {
                      const value = e.target.value
                      if (value === '' || parseFloat(value) >= 0) {
                        handleFilterChange('maxPrice', value)
                      }
                    }}
                    className="flex-1 px-2 py-1.5 border-y border-gray-300 focus:ring-2 focus:ring-brand focus:border-transparent outline-none text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const current = parseFloat(maxPrice) || 0
                      const newValue = current + 10
                      handleFilterChange('maxPrice', newValue.toString())
                    }}
                    className="px-1.5 py-1.5 border border-gray-300 rounded-r-lg hover:bg-gray-100 transition text-gray-600 font-semibold text-xs"
                    title="10 TL artır"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Paid/Free Filter */}
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Ödeme Durumu</h3>
              <div className="space-y-2">
                <label className="flex items-center space-x-2 cursor-pointer group">
                  <input
                    type="radio"
                    name="isPaid"
                    value="all"
                    checked={isPaid === 'all'}
                    onChange={(e) => handleFilterChange('isPaid', e.target.value)}
                    className="text-brand focus:ring-brand"
                  />
                  <span className="text-sm text-gray-700 group-hover:text-gray-900">Hepsi</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer group">
                  <input
                    type="radio"
                    name="isPaid"
                    value="free"
                    checked={isPaid === 'free'}
                    onChange={(e) => handleFilterChange('isPaid', e.target.value)}
                    className="text-brand focus:ring-brand"
                  />
                  <span className="text-sm text-gray-700 group-hover:text-gray-900">Sadece Ücretsizler</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer group">
                  <input
                    type="radio"
                    name="isPaid"
                    value="paid"
                    checked={isPaid === 'paid'}
                    onChange={(e) => handleFilterChange('isPaid', e.target.value)}
                    className="text-brand focus:ring-brand"
                  />
                  <span className="text-sm text-gray-700 group-hover:text-gray-900">Sadece Ücretliler</span>
                </label>
              </div>
            </div>

            {/* Clear Filters */}
            {(selectedSubcategory || selectedCity || minPrice || maxPrice || isPaid !== 'all') && (
              <button
                onClick={clearFilters}
                className="w-full px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-sm font-medium border border-gray-200"
              >
                Filtreleri Temizle
              </button>
            )}
          </div>
        )}

        {/* Category List (when NOT on category page) */}
        {!showFilters && isExpanded && (
          <div className="space-y-0.5">
            {loading ? (
              <div className="text-center py-4 text-gray-500">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-brand mx-auto"></div>
              </div>
            ) : categories.length > 0 ? (
              categories.map((category) => (
                <div key={category.id} className="mb-0.5">
                  <Link
                    href={`/category/${category.id}`}
                    className="flex items-center space-x-2 py-2.5 px-3 rounded-lg hover:bg-gray-50 text-gray-800 transition group"
                  >
                    {category.icon && <span className="text-lg">{category.icon}</span>}
                    <span className="font-medium text-sm group-hover:text-brand">{category.name}</span>
                    <span className="text-xs text-gray-500 ml-auto">
                      ({category.count.toLocaleString()})
                    </span>
                  </Link>
                  {category.subcategories && category.subcategories.length > 0 && (
                    <div className="ml-8 mt-0.5 space-y-0.5">
                      {category.subcategories.map((sub) => (
                        <Link
                          key={sub.id}
                          href={`/category/${category.id}/${sub.id}`}
                          className="block py-1.5 px-3 text-sm text-gray-600 hover:bg-gray-50 hover:text-brand rounded-lg transition"
                        >
                          <span>{sub.name}</span>
                          <span className="text-xs text-gray-400 ml-2">
                            ({sub.count.toLocaleString()})
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-gray-500 text-xs">
                <p>Kategoriler yüklenemedi</p>
                <button
                  onClick={() => {
                    setLoading(true)
                    const fetchCategories = async () => {
                      try {
                        const response = await fetch('/api/categories/counts', {
                          cache: 'no-store',
                        })
                        if (response.ok) {
                          const data = await response.json()
                          setCategories(data.categories || [])
                        }
                      } catch (error) {
                        console.error('Error fetching categories:', error)
                      } finally {
                        setLoading(false)
                      }
                    }
                    fetchCategories()
                  }}
                  className="mt-2 px-3 py-1 bg-brand text-white rounded text-xs hover:bg-brand-dark transition"
                >
                  Tekrar Dene
                </button>
              </div>
            )}
          </div>
        )}

        {/* Collapsed View - Show only icons */}
        {!isExpanded && (
          <div className="space-y-2">
            {showFilters ? (
              // Show filter icon when on category page
              <div className="text-center py-4 text-gray-500">
                <svg className="w-5 h-5 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
              </div>
            ) : (
              // Show category icons
              loading ? (
                <div className="text-center py-4 text-gray-500">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400 mx-auto"></div>
                </div>
              ) : (
                categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/category/${category.id}`}
                    className="flex items-center justify-center p-2 rounded hover:bg-secondary transition"
                    title={category.name}
                  >
                    {category.icon && <span className="text-lg">{category.icon}</span>}
                  </Link>
                ))
              )
            )}
          </div>
        )}
      </div>
    </aside>
  )
}

