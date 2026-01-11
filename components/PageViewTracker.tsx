'use client'

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { usePathname, useSearchParams } from 'next/navigation'
import { getOrCreateSessionId } from '@/lib/session-storage'

export default function PageViewTracker() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    if (!pathname) return

    // Track page view asynchronously
    const trackPageView = async () => {
      try {
        const sessionId = getOrCreateSessionId()
        const fullPath = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : '')
        const referer = typeof document !== 'undefined' ? document.referrer : null

        await fetch('/api/analytics/page-view', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId,
            page: fullPath,
            referer,
          }),
        })
      } catch (error) {
        // Silently fail - don't disrupt user experience
        console.warn('Failed to track page view:', error)
      }
    }

    // Small delay to ensure page is loaded
    const timeoutId = setTimeout(trackPageView, 500)

    return () => {
      clearTimeout(timeoutId)
    }
  }, [pathname, searchParams, session?.user?.id])

  // Also track visitor (first visit of session)
  useEffect(() => {
    const trackVisitor = async () => {
      try {
        const sessionId = getOrCreateSessionId()
        const referer = typeof document !== 'undefined' ? document.referrer : null

        await fetch('/api/analytics/visitor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId,
            page: pathname || '/',
            referer,
          }),
        })
      } catch (error) {
        // Silently fail
        console.warn('Failed to track visitor:', error)
      }
    }

    // Only track visitor once per session (check localStorage)
    if (typeof window !== 'undefined') {
      const visitorTracked = sessionStorage.getItem('visitor_tracked')
      if (!visitorTracked) {
        trackVisitor()
        sessionStorage.setItem('visitor_tracked', 'true')
      }
    }
  }, [pathname])

  return null
}

