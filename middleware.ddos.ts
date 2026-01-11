// DDoS Protection Middleware for API routes
import { NextRequest, NextResponse } from 'next/server'
import {
  getClientIP,
  isIPBlocked,
  blockIP,
  detectSuspiciousActivity,
  checkRequestSize,
  getRateLimitTier,
} from '@/lib/ddos-protection'
import { advancedRateLimit } from '@/lib/advanced-rate-limit'
import { logger } from '@/lib/logger'

export async function ddosProtectionMiddleware(req: NextRequest): Promise<NextResponse | null> {
  // Skip for static files and Next.js internals
  const pathname = req.nextUrl.pathname
  if (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/api/auth/') || // NextAuth endpoints
    pathname === '/favicon.ico'
  ) {
    return null
  }

  // Only protect API routes
  if (!pathname.startsWith('/api/')) {
    return null
  }

  const ip = getClientIP(req)

  // Check if IP is blocked
  const blockStatus = isIPBlocked(ip)
  if (blockStatus.blocked) {
    logger.warn(`Blocked IP attempted access: ${ip}`, undefined, {
      reason: blockStatus.reason,
      endpoint: pathname,
      ip,
    })

    return NextResponse.json(
      {
        error: 'Erişim engellendi. Şüpheli aktivite tespit edildi.',
        retryAfter: blockStatus.until ? Math.ceil((blockStatus.until - Date.now()) / 1000) : undefined,
      },
      {
        status: 403,
        headers: {
          'X-RateLimit-Blocked': 'true',
          'Retry-After': blockStatus.until
            ? Math.ceil((blockStatus.until - Date.now()) / 1000).toString()
            : '3600',
        },
      }
    )
  }

  // Check request size
  try {
    const sizeCheck = await checkRequestSize(req)
    if (!sizeCheck.valid) {
      logger.warn(`Request size exceeded: ${ip}`, undefined, {
        size: sizeCheck.size,
        error: sizeCheck.error,
        endpoint: pathname,
        ip,
      })

      return NextResponse.json(
        { error: 'İstek çok büyük. Lütfen daha küçük bir istek gönderin.' },
        { status: 413 }
      )
    }
  } catch (error) {
    // If size check fails, log but allow request
    logger.warn(`Request size check failed: ${ip}`, error, {
      endpoint: pathname,
      ip,
    })
  }

  // Detect suspicious activity
  const suspicious = detectSuspiciousActivity(req, ip)
  if (suspicious.suspicious) {
    logger.warn(`Suspicious activity detected: ${ip}`, undefined, {
      score: suspicious.score,
      reasons: suspicious.reasons,
      endpoint: pathname,
      ip,
      userAgent: req.headers.get('user-agent'),
    })

    // Block IP if score is very high
    if (suspicious.score >= 80) {
      blockIP(ip, `High suspicious score: ${suspicious.score}`, 60 * 60 * 1000) // 1 hour
      return NextResponse.json(
        { error: 'Şüpheli aktivite tespit edildi. Erişim geçici olarak engellendi.' },
        { status: 403 }
      )
    }

    // For lower scores, just log and continue (but with stricter rate limiting)
  }

  // Apply rate limiting
  const tier = getRateLimitTier(pathname)
  const rateLimit = advancedRateLimit(ip, tier)

  if (!rateLimit.allowed) {
    logger.warn(`Rate limit exceeded: ${ip}`, undefined, {
      tier,
      endpoint: pathname,
      ip,
      retryAfter: rateLimit.retryAfter,
    })

    // If rate limit exceeded multiple times, consider blocking
    if (rateLimit.retryAfter && rateLimit.retryAfter < 60) {
      // Very rapid requests, block temporarily
      blockIP(ip, 'Rate limit exceeded repeatedly', 15 * 60 * 1000) // 15 minutes
    }

    return NextResponse.json(
      {
        error: 'Çok fazla istek gönderdiniz. Lütfen daha sonra tekrar deneyin.',
        retryAfter: rateLimit.retryAfter,
      },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': 'exceeded',
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': new Date(rateLimit.resetTime).toISOString(),
          'Retry-After': rateLimit.retryAfter?.toString() || '60',
        },
      }
    )
  }

  // Add rate limit headers to response
  const response = NextResponse.next()
  response.headers.set('X-RateLimit-Limit', 'ok')
  response.headers.set('X-RateLimit-Remaining', rateLimit.remaining.toString())
  response.headers.set('X-RateLimit-Reset', new Date(rateLimit.resetTime).toISOString())

  return response
}

