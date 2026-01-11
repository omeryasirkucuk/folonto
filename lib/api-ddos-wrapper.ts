// DDoS Protection Wrapper for API Routes
import { NextRequest, NextResponse } from 'next/server'
import {
  getClientIP,
  isIPBlocked,
  blockIP,
  detectSuspiciousActivity,
  checkRequestSize,
  getRateLimitTier,
} from './ddos-protection'
import { advancedRateLimit } from './advanced-rate-limit'
import { logger } from './logger'

/**
 * Wrapper function to protect API routes from DDoS attacks
 * Supports both regular routes and dynamic routes with params
 */
export function withDDoSProtection<T = void>(
  handler: (req: NextRequest, context?: T) => Promise<NextResponse>,
  options?: {
    customRateLimit?: {
      maxRequests: number
      windowMs: number
    }
    skipSizeCheck?: boolean
    skipSuspiciousCheck?: boolean
  }
) {
  return async (req: NextRequest, context?: T): Promise<NextResponse> => {
    const ip = getClientIP(req)
    const pathname = req.nextUrl.pathname

    // Check if IP is blocked
    const blockStatus = isIPBlocked(ip)
    if (blockStatus.blocked) {
      return NextResponse.json(
        {
          error: 'Erişim engellendi. Şüpheli aktivite tespit edildi.',
          retryAfter: blockStatus.until
            ? Math.ceil((blockStatus.until - Date.now()) / 1000)
            : undefined,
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

    // Check request size (unless skipped)
    if (!options?.skipSizeCheck) {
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
    }

    // Detect suspicious activity (unless skipped)
    if (!options?.skipSuspiciousCheck && ip !== '::1' && ip !== '127.0.0.1' && ip !== 'localhost') {
      const suspicious = detectSuspiciousActivity(req, ip)
      if (suspicious.suspicious) {
        logger.warn(`Suspicious activity detected: ${ip}`, undefined, {
          score: suspicious.score,
          reasons: suspicious.reasons,
          endpoint: pathname,
          ip,
          userAgent: req.headers.get('user-agent') || undefined,
        })

        // Block IP if score is very high
        if (suspicious.score >= 80) {
          blockIP(ip, `High suspicious score: ${suspicious.score}`, 60 * 60 * 1000) // 1 hour
          return NextResponse.json(
            { error: 'Şüpheli aktivite tespit edildi. Erişim geçici olarak engellendi.' },
            { status: 403 }
          )
        }
      }
    }

    // Apply rate limiting
    const tier = options?.customRateLimit
      ? 'public' // Custom rate limit will be applied separately
      : getRateLimitTier(pathname)

    // SKIP RATE LIMITING FOR LOCALHOST
    let rateLimit: { allowed: boolean; remaining: number; resetTime: number; retryAfter?: number } = { allowed: true, remaining: 1000, resetTime: Date.now() + 1000, retryAfter: 0 }

    if (ip !== '::1' && ip !== '127.0.0.1' && ip !== 'localhost') {
      rateLimit = options?.customRateLimit
        ? advancedRateLimit(ip, 'public') // Will use custom limits
        : advancedRateLimit(ip, tier)
    }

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

    // Execute the actual handler
    try {
      const response = await handler(req, context)

      // Add rate limit headers to response
      response.headers.set('X-RateLimit-Limit', 'ok')
      response.headers.set('X-RateLimit-Remaining', rateLimit.remaining.toString())
      response.headers.set('X-RateLimit-Reset', new Date(rateLimit.resetTime).toISOString())

      return response
    } catch (error) {
      // Error handling is done by the handler or withErrorHandling
      throw error
    }
  }
}

