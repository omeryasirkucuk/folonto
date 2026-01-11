'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import StarRating from './StarRating'

interface RateRecommenderProps {
  recommendationId: string
  disabled?: boolean
}

export default function RateRecommender({ recommendationId, disabled = false }: RateRecommenderProps) {
  const { data: session } = useSession()
  const [initialRating, setInitialRating] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (session?.user?.id) {
      fetchRating()
    } else {
      setLoading(false)
    }
  }, [session, recommendationId])

  const fetchRating = async () => {
    try {
      const response = await fetch(`/api/recommendations/${recommendationId}/rate`)
      if (response.ok) {
        const data = await response.json()
        setInitialRating(data.rating || 0)
      }
    } catch (error) {
      console.error('Error fetching rating:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRate = async (rating: number) => {
    try {
      const response = await fetch(`/api/recommendations/${recommendationId}/rate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rating }),
      })

      if (response.ok) {
        // Rating saved successfully
        // Notification will be sent automatically by the API
      } else {
        const error = await response.json()
        console.error('Error rating recommendation:', error)
        alert(error.error || 'Puanlama sırasında bir hata oluştu')
      }
    } catch (error) {
      console.error('Error rating recommendation:', error)
      alert('Puanlama sırasında bir hata oluştu')
    }
  }

  if (loading) {
    return (
      <div className="mb-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Önereni Puanla</h4>
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-400"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="mb-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
      <h4 className="text-sm font-semibold text-gray-700 mb-3">Önereni Puanla</h4>
      <StarRating disabled={disabled} onRate={handleRate} initialRating={initialRating} />
    </div>
  )
}
