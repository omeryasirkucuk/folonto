'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import RecommendationCard from '@/components/ListingCard'
import Pagination from '@/components/Pagination'

function ListingsContent() {
  const searchParams = useSearchParams()
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20

  useEffect(() => {
    const fetchRecommendations = async () => {
      setLoading(true)
      try {
        const page = parseInt(searchParams.get('page') || '1')
        setCurrentPage(page)
        
        const query = new URLSearchParams(searchParams.toString())
        query.set('limit', itemsPerPage.toString())
        query.set('page', page.toString())
        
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
  }, [searchParams])

  return (
    <div className="w-full px-4 py-6">
      <header className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-text mb-2 break-words">
          {searchParams.get('q') ? `"${searchParams.get('q')}" için sonuçlar` : 'Tüm Öneriler'}
        </h1>
        <p className="text-gray-600 text-sm">
          {loading ? 'Yükleniyor...' : `${recommendations.length} sonuç bulundu`}
        </p>
      </header>

      {loading ? (
        <section aria-label="Yükleniyor">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-background-light rounded border border-gray-200 h-64 animate-pulse" aria-hidden="true"></div>
            ))}
          </div>
        </section>
      ) : recommendations.length > 0 ? (
        <>
          <section aria-label="Öneriler listesi">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {recommendations.map((recommendation) => (
                <RecommendationCard key={recommendation.id} {...recommendation} />
              ))}
            </div>
          </section>
          <Pagination
            currentPage={currentPage}
            totalPages={Math.ceil(total / itemsPerPage)}
            totalItems={total}
            itemsPerPage={itemsPerPage}
          />
        </>
      ) : (
        <section className="bg-background-light rounded-lg border border-gray-200 p-12 text-center" aria-label="Sonuç bulunamadı">
          <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <p className="text-gray-500 text-lg">Aramanıza uygun öneri bulunamadı.</p>
          <button 
            onClick={() => window.location.href = '/search'}
            className="mt-4 text-text hover:underline font-medium"
          >
            Filtreleri değiştirerek tekrar aramayı dene
          </button>
        </section>
      )}
    </div>
  )
}

export default function RecommendationsPage() {
  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 bg-secondary min-h-[calc(100vh-64px)]">
        <Suspense fallback={
          <div className="w-full px-4 py-6">
            <div className="animate-pulse space-y-4" aria-label="Yükleniyor">
              <div className="h-8 bg-gray-200 w-48 rounded" aria-hidden="true"></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-64 bg-gray-200 rounded" aria-hidden="true"></div>
                ))}
              </div>
            </div>
          </div>
        }>
          <ListingsContent />
        </Suspense>
      </main>
    </div>
  )
}


