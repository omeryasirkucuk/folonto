'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'

interface StarRatingProps {
  disabled?: boolean
  onRate?: (rating: number) => void
  initialRating?: number
}

export default function StarRating({ disabled = false, onRate, initialRating = 0 }: StarRatingProps) {
  const { data: session, status } = useSession()
  const [rating, setRating] = useState(initialRating)
  const [hoverRating, setHoverRating] = useState(0)
  const [hasRated, setHasRated] = useState(false)

  const isLoggedIn = status === 'authenticated' && session?.user

  const handleClick = (value: number) => {
    if (disabled || !isLoggedIn) return
    setRating(value)
    setHasRated(true)
    if (onRate) {
      onRate(value)
    }
  }

  const handleMouseEnter = (value: number) => {
    if (disabled || hasRated || !isLoggedIn) return
    setHoverRating(value)
  }

  const handleMouseLeave = () => {
    if (disabled || hasRated || !isLoggedIn) return
    setHoverRating(0)
  }

  const displayRating = hoverRating || rating

  // Loading state
  if (status === 'loading') {
    return (
      <div className="text-center">
        <div className="flex justify-center space-x-1 mb-2 opacity-50">
          {[1, 2, 3, 4, 5].map((star) => (
            <svg
              key={star}
              className="w-7 h-7 text-gray-300 animate-pulse"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>
      </div>
    )
  }

  // Not logged in state
  if (!isLoggedIn) {
    return (
      <div className="text-center">
        <div className="flex justify-center space-x-1 mb-2 opacity-50">
          {[1, 2, 3, 4, 5].map((star) => (
            <svg
              key={star}
              className="w-7 h-7 text-gray-300 cursor-not-allowed"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>
        <p className="text-xs text-gray-500">
          Puanlama için{' '}
          <Link href="/login" className="text-text hover:underline font-medium">
            giriş yapın
          </Link>
        </p>
      </div>
    )
  }

  // Disabled state (paid content)
  if (disabled) {
    return (
      <div className="text-center">
        <div className="flex justify-center space-x-1 mb-2 opacity-50">
          {[1, 2, 3, 4, 5].map((star) => (
            <svg
              key={star}
              className="w-7 h-7 text-gray-300 cursor-not-allowed"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>
        <p className="text-xs text-gray-500">Puanlama için önce öneriyi satın alın</p>
      </div>
    )
  }

  if (hasRated) {
    return (
      <div className="text-center">
        <div className="flex justify-center space-x-1 mb-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <svg
              key={star}
              className={`w-7 h-7 ${star <= rating ? 'text-yellow-500' : 'text-gray-300'}`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>
        <p className="text-xs text-green-600 font-medium">
          ✓ {rating} yıldız verdiniz. Teşekkürler!
        </p>
      </div>
    )
  }

  return (
    <div className="text-center">
      <div 
        className="flex justify-center space-x-1 mb-2"
        onMouseLeave={handleMouseLeave}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => handleClick(star)}
            onMouseEnter={() => handleMouseEnter(star)}
            className="focus:outline-none transition-transform hover:scale-110"
          >
            <svg
              className={`w-7 h-7 transition-colors duration-150 ${
                star <= displayRating 
                  ? 'text-yellow-500' 
                  : 'text-gray-300 hover:text-yellow-300'
              }`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </button>
        ))}
      </div>
      <p className="text-xs text-gray-500">Bu öneriyi faydalı buldunuz mu?</p>
    </div>
  )
}

