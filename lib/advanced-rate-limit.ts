// Advanced Rate Limiting with Sliding Window Algorithm
import { RATE_LIMITS, getRateLimitTier } from './ddos-protection'

interface RateLimitEntry {
  count: number
  windowStart: number
  requests: number[] // Timestamps for sliding window
}

const rateLimitStore: Map<string, RateLimitEntry> = new Map()

/**
 * Advanced rate limiting with sliding window
 */
export function advancedRateLimit(
  identifier: string,
  tier: keyof typeof RATE_LIMITS = 'public'
): {
  allowed: boolean
  remaining: number
  resetTime: number
  retryAfter?: number
} {
  const limit = RATE_LIMITS[tier]
  const now = Date.now()
  const key = `${identifier}:${tier}`
  
  let entry = rateLimitStore.get(key)
  
  if (!entry) {
    entry = {
      count: 0,
      windowStart: now,
      requests: [],
    }
    rateLimitStore.set(key, entry)
  }
  
  // Sliding window: remove requests older than window
  entry.requests = entry.requests.filter(timestamp => now - timestamp < limit.windowMs)
  
  // Check if limit exceeded
  if (entry.requests.length >= limit.maxRequests) {
    const oldestRequest = entry.requests[0]
    const retryAfter = Math.ceil((oldestRequest + limit.windowMs - now) / 1000)
    
    return {
      allowed: false,
      remaining: 0,
      resetTime: oldestRequest + limit.windowMs,
      retryAfter,
    }
  }
  
  // Add current request
  entry.requests.push(now)
  entry.count = entry.requests.length
  
  return {
    allowed: true,
    remaining: limit.maxRequests - entry.requests.length,
    resetTime: now + limit.windowMs,
  }
}

/**
 * Clean up old entries
 */
setInterval(() => {
  const now = Date.now()
  const maxAge = 60 * 60 * 1000 // 1 hour
  
  for (const [key, entry] of rateLimitStore.entries()) {
    const lastRequest = entry.requests[entry.requests.length - 1] || entry.windowStart
    if (now - lastRequest > maxAge) {
      rateLimitStore.delete(key)
    }
  }
}, 5 * 60 * 1000) // Clean every 5 minutes

