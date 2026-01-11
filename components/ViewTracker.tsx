'use client'

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'

export default function ViewTracker({ recommendationId }: { recommendationId: string }) {
  const { data: session } = useSession()

  useEffect(() => {
    if (session?.user?.id && recommendationId) {
      // Track view asynchronously
      fetch('/api/views', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recommendationId }),
      }).catch(console.error)
    }
  }, [session?.user?.id, recommendationId])

  return null
}

