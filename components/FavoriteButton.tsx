'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'

interface FavoriteButtonProps {
  recommendationId: string
}

export default function FavoriteButton({ recommendationId }: FavoriteButtonProps) {
  const { data: session, status } = useSession()
  const [loading, setLoading] = useState(false)
  const [isFavorite, setIsFavorite] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    // Only fetch favorite status if user is authenticated
    if (status !== 'authenticated' || !session?.user?.id) {
      setIsFavorite(false)
      return
    }

    let mounted = true
    const fetchStatus = async () => {
      try {
        const res = await fetch(`/api/favorites?recommendationId=${recommendationId}`)
        if (res.ok) {
          const data = await res.json()
          if (mounted) setIsFavorite(!!data.isFavorite)
        } else if (res.status === 401) {
          // User not authenticated, silently ignore
          if (mounted) setIsFavorite(false)
        }
      } catch (e) {
        // ignore errors
      }
    }
    fetchStatus()
    return () => {
      mounted = false
    }
  }, [recommendationId, status, session])

  const toggleFavorite = async () => {
    if (status !== 'authenticated') {
      setError('Favorilere eklemek için giriş yapın')
      return
    }
    setLoading(true)
    setError('')
    try {
      if (isFavorite) {
        const res = await fetch('/api/favorites', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ recommendationId }),
        })
        if (res.ok) setIsFavorite(false)
      } else {
        const res = await fetch('/api/favorites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ recommendationId }),
        })
        if (res.ok) setIsFavorite(true)
      }
    } catch (e) {
      setError('İşlem sırasında hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={toggleFavorite}
        disabled={loading}
        className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border ${
          isFavorite
            ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100'
            : 'bg-background-light text-text-light border-gray-300 hover:bg-secondary'
        } disabled:opacity-50`}
      >
        <svg
          className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-500'}`}
          fill={isFavorite ? 'currentColor' : 'none'}
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
        <span>{isFavorite ? 'Favoriden çıkar' : 'Favorilere ekle'}</span>
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  )
}

