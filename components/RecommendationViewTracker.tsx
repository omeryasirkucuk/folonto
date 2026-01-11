'use client'

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { getOrCreateSessionId } from '@/lib/session-storage'

interface RecommendationViewTrackerProps {
  recommendationId: string
}

export default function RecommendationViewTracker({
  recommendationId,
}: RecommendationViewTrackerProps) {
  const { data: session } = useSession()

  useEffect(() => {
    if (!recommendationId) return

    // Track view asynchronously (don't block page load)
    const trackView = async () => {
      try {
        const sessionId = getOrCreateSessionId()

        await fetch('/api/analytics/recommendation-view', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            recommendationId,
            sessionId,
          }),
        })
      } catch (error) {
        // Silently fail - don't disrupt user experience
        console.warn('Failed to track recommendation view:', error)
      }
    }

    // Small delay to ensure page is loaded
    const timeoutId = setTimeout(trackView, 500)

    return () => {
      clearTimeout(timeoutId)
    }
  }, [recommendationId, session?.user?.id])

  return null
}

