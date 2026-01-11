// Advanced DDoS Protection System
import { NextRequest } from 'next/server'
import { logger } from './logger'

interface IPBlock {
  ip: string
  blockedUntil: number
  reason: string
  attempts: number
}

interface RequestPattern {
  ip: string
  requests: number[]
  suspiciousScore: number
}

// In-memory stores (production'da Redis kullanılmalı)
const blockedIPs: Map<string, IPBlock> = new Map()
const requestPatterns: Map<string, RequestPattern> = new Map()

// Rate limiting tiers
const RATE_LIMITS = {
  // Public endpoints
  public: { maxRequests: 500, windowMs: 15 * 60 * 1000 }, // Increased for dev/SPA
  // Auth endpoints (daha sıkı)
  auth: { maxRequests: 20, windowMs: 15 * 60 * 1000 }, // Increased for dev
  // Write endpoints (çok sıkı)
  write: { maxRequests: 50, windowMs: 60 * 60 * 1000 }, // Increased for dev
  // Search endpoints
  search: { maxRequests: 100, windowMs: 60 * 1000 }, // Increased for dev
}

// Request size limits (bytes)
const MAX_REQUEST_SIZE = 10 * 1024 * 1024 // 10MB
const MAX_JSON_SIZE = 5 * 1024 * 1024 // 5MB

// Suspicious patterns
const SUSPICIOUS_PATTERNS = {
  // Çok hızlı istekler (1 saniyede 10+ istek)
  rapidRequests: 10,
  // Aynı endpoint'e çok fazla istek
  sameEndpointSpam: 50,
  // Şüpheli user-agent'lar
  suspiciousUserAgents: [
    'bot', 'crawler', 'spider', 'scraper', 'curl', 'wget', 'python-requests',
    'go-http-client', 'java/', 'apache-httpclient', 'postman', 'insomnia'
  ],
  // Şüpheli header kombinasyonları
  missingHeaders: ['user-agent', 'accept'],
}

/**
 * Get client IP address
 */
export function getClientIP(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for')
  const realIP = req.headers.get('x-real-ip')
  const cfConnectingIP = req.headers.get('cf-connecting-ip') // Cloudflare

  if (cfConnectingIP) return cfConnectingIP
  if (forwarded) return forwarded.split(',')[0].trim()
  if (realIP) return realIP

  return req.ip || 'unknown'
}

/**
 * Check if IP is blocked
 */
export function isIPBlocked(ip: string): { blocked: boolean; reason?: string; until?: number } {
  // Never block localhost
  if (ip === '::1' || ip === '127.0.0.1' || ip === 'localhost') {
    return { blocked: false }
  }

  const block = blockedIPs.get(ip)
  if (!block) return { blocked: false }

  if (Date.now() < block.blockedUntil) {
    return { blocked: true, reason: block.reason, until: block.blockedUntil }
  }

  // Block expired, remove it
  blockedIPs.delete(ip)
  return { blocked: false }
}

/**
 * Block an IP address
 */
export function blockIP(ip: string, reason: string, durationMs: number = 60 * 60 * 1000) {
  // Never block localhost
  if (ip === '::1' || ip === '127.0.0.1' || ip === 'localhost') {
    return
  }

  const existing = blockedIPs.get(ip)
  const attempts = existing ? existing.attempts + 1 : 1

  blockedIPs.set(ip, {
    ip,
    blockedUntil: Date.now() + durationMs,
    reason,
    attempts,
  })

  logger.warn(`IP blocked: ${ip}`, undefined, {
    reason,
    attempts,
    durationMs,
    endpoint: 'ddos-protection',
  })
}

/**
 * Detect suspicious activity
 */
export function detectSuspiciousActivity(req: NextRequest, ip: string): {
  suspicious: boolean
  score: number
  reasons: string[]
} {
  const reasons: string[] = []
  let score = 0

  // Check user-agent
  const userAgent = req.headers.get('user-agent')?.toLowerCase() || ''
  const isSuspiciousUA = SUSPICIOUS_PATTERNS.suspiciousUserAgents.some(pattern =>
    userAgent.includes(pattern)
  )

  if (isSuspiciousUA) {
    score += 20
    reasons.push('Suspicious user-agent')
  }

  // Check missing headers
  const missingHeaders = SUSPICIOUS_PATTERNS.missingHeaders.filter(header =>
    !req.headers.get(header)
  )

  if (missingHeaders.length > 0) {
    score += 10 * missingHeaders.length
    reasons.push(`Missing headers: ${missingHeaders.join(', ')}`)
  }

  // Check request pattern
  const pattern = requestPatterns.get(ip) || { ip, requests: [], suspiciousScore: 0 }
  const now = Date.now()

  // Keep only last minute of requests
  pattern.requests = pattern.requests.filter(time => now - time < 60000)
  pattern.requests.push(now)

  // Check rapid requests
  if (pattern.requests.length > SUSPICIOUS_PATTERNS.rapidRequests) {
    score += 30
    reasons.push(`Rapid requests: ${pattern.requests.length} in last minute`)
  }

  // Check same endpoint spam
  const endpoint = req.nextUrl.pathname
  const sameEndpointCount = pattern.requests.length
  if (sameEndpointCount > SUSPICIOUS_PATTERNS.sameEndpointSpam) {
    score += 40
    reasons.push(`Same endpoint spam: ${endpoint}`)
  }

  pattern.suspiciousScore = score
  requestPatterns.set(ip, pattern)

  // Clean old patterns (older than 5 minutes)
  if (requestPatterns.size > 10000) {
    const fiveMinutesAgo = now - 5 * 60 * 1000
    Array.from(requestPatterns.entries()).forEach(([key, value]) => {
      const lastRequest = value.requests[value.requests.length - 1] || 0
      if (lastRequest < fiveMinutesAgo) {
        requestPatterns.delete(key)
      }
    })
  }

  return {
    suspicious: score >= 50,
    score,
    reasons,
  }
}

/**
 * Check request size
 */
export async function checkRequestSize(req: NextRequest): Promise<{
  valid: boolean
  size?: number
  error?: string
}> {
  const contentLength = req.headers.get('content-length')

  if (contentLength) {
    const size = parseInt(contentLength, 10)
    if (size > MAX_REQUEST_SIZE) {
      return {
        valid: false,
        size,
        error: `Request too large: ${size} bytes (max: ${MAX_REQUEST_SIZE} bytes)`,
      }
    }
  }

  // For JSON requests, check body size
  if (req.headers.get('content-type')?.includes('application/json')) {
    try {
      const body = await req.clone().text()
      const size = new Blob([body]).size

      if (size > MAX_JSON_SIZE) {
        return {
          valid: false,
          size,
          error: `JSON body too large: ${size} bytes (max: ${MAX_JSON_SIZE} bytes)`,
        }
      }
    } catch (error) {
      // Ignore errors, let the request proceed
    }
  }

  return { valid: true }
}

/**
 * Get rate limit tier for endpoint
 */
export function getRateLimitTier(pathname: string): keyof typeof RATE_LIMITS {
  // Auth endpoints
  if (pathname.includes('/auth/') || pathname.includes('/register') || pathname.includes('/login')) {
    return 'auth'
  }

  // Write endpoints
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(pathname)) {
    return 'write'
  }

  // Search endpoints
  if (pathname.includes('/search') || pathname.includes('?q=') || pathname.includes('?search=')) {
    return 'search'
  }

  // Default: public
  return 'public'
}

/**
 * Clean up expired blocks and patterns
 */
setInterval(() => {
  const now = Date.now()

  // Clean expired IP blocks
  blockedIPs.forEach((block, ip) => {
    if (now >= block.blockedUntil) {
      blockedIPs.delete(ip)
    }
  })

  // Clean old request patterns
  const fiveMinutesAgo = now - 5 * 60 * 1000
  requestPatterns.forEach((pattern, ip) => {
    const lastRequest = pattern.requests[pattern.requests.length - 1] || 0
    if (lastRequest < fiveMinutesAgo && pattern.requests.length === 0) {
      requestPatterns.delete(ip)
    }
  })
}, 60000) // Clean every minute

export { RATE_LIMITS, MAX_REQUEST_SIZE, MAX_JSON_SIZE }

