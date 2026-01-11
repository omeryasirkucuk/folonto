'use client'

import { useEffect, useState, Suspense } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import RecommendationCard from '@/components/ListingCard'
import Pagination from '@/components/Pagination'
import Link from 'next/link'

// Categories are now fetched from API

const cities = [
  'İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Konya', 
  'Gaziantep', 'Mersin', 'Diyarbakır', 'Kayseri', 'Eskişehir', 'Denizli',
  'Malatya', 'Samsun', 'Kahramanmaraş', 'Van', 'Batman', 'Elazığ', 'Trabzon'
]

function CategoryContent() {
  const params = useParams()
  const searchParams = useSearchParams()
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [category, setCategory] = useState<any>(null)
  const itemsPerPage = 20

  const categorySlug = params.slug as string

  // Fetch category info from API
  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const res = await fetch('/api/categories/counts')
        if (res.ok) {
          const data = await res.json()
          const found = data.categories.find((c: any) => c.id === categorySlug)
          if (!found) {
            // Category not found or inactive - redirect to home
            window.location.href = '/'
            return
          }
          setCategory(found)
        }
      } catch (error) {
        console.error('Error fetching category:', error)
      }
    }
    fetchCategory()
  }, [categorySlug])


  useEffect(() => {
    const fetchRecommendations = async () => {
      setLoading(true)
      try {
        const page = parseInt(searchParams.get('page') || '1')
        setCurrentPage(page)
        
        const query = new URLSearchParams()
        query.set('category', categorySlug)
        query.set('limit', itemsPerPage.toString())
        query.set('page', page.toString())
        
        // Get filters from URL params (managed by Sidebar)
        const subcat = searchParams.get('subcategory')
        const city = searchParams.get('city')
        const min = searchParams.get('minPrice')
        const max = searchParams.get('maxPrice')
        const paid = searchParams.get('isPaid')
        
        if (subcat) query.set('subcategory', subcat)
        if (city) query.set('city', city)
        if (min) query.set('minPrice', min)
        if (max) query.set('maxPrice', max)
        if (paid) query.set('isPaid', paid)
        
        const res = await fetch(`/api/recommendations?${query.toString()}`)
        if (res.ok) {
          const data = await res.json()
          setRecommendations(data.recommendations || [])
          setTotal(data.total || 0)
        }
      } catch (error) {
        console.error('Error fetching recommendations:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchRecommendations()
  }, [categorySlug, searchParams])

  if (!category) {
    return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 bg-secondary min-h-[calc(100vh-64px)]">
          <div className="w-full px-4 py-6">
            <h1 className="text-2xl font-bold text-text">Kategori bulunamadı</h1>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 bg-secondary min-h-[calc(100vh-64px)]">
        <div className="w-full px-4 py-6">
          {/* Header */}
          <header className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              {category.icon && <span className="text-2xl">{category.icon}</span>}
              <h1 className="text-xl sm:text-2xl font-bold text-text">
                {category.name}
              </h1>
            </div>
            <p className="text-gray-600 text-sm">
              {total} öneri bulundu
            </p>
          </header>

          {/* Main Content */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand mx-auto mb-4"></div>
              <p className="text-gray-600">Yükleniyor...</p>
            </div>
          ) : recommendations.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
                {recommendations.map((rec) => (
                  <RecommendationCard key={rec.id} {...rec} />
                ))}
              </div>
              <Pagination
                currentPage={currentPage}
                totalPages={Math.ceil(total / itemsPerPage)}
                totalItems={total}
                itemsPerPage={itemsPerPage}
                onPageChange={(page) => {
                  setCurrentPage(page)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              />
            </>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
              <svg className="w-20 h-20 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-lg font-medium text-text mb-2">Öneri bulunamadı</h3>
              <p className="text-gray-500">Seçtiğiniz filtreler için öneri bulunmuyor.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default function CategoryPage() {
  return (
    <Suspense fallback={
      <div className="flex">
        <Sidebar />
        <main className="flex-1 bg-secondary min-h-[calc(100vh-64px)]">
          <div className="w-full px-4 py-6">
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand mx-auto mb-4"></div>
              <p className="text-gray-600">Yükleniyor...</p>
            </div>
          </div>
        </main>
      </div>
    }>
      <CategoryContent />
    </Suspense>
  )
}

