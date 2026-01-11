import { NextRequest, NextResponse } from 'next/server'
import { rateLimit } from './rate-limit'
import { sanitizeText, sanitizeHtml, sanitizeUrl } from './sanitize'
import { logger } from './logger'

// Rate limiting middleware
export function withRateLimit(
  handler: (req: NextRequest) => Promise<NextResponse>,
  maxRequests: number = 100,
  windowMs: number = 900000 // 15 minutes
) {
  return async (req: NextRequest) => {
    // Get client identifier (IP address or user ID)
    const ip = req.headers.get('x-forwarded-for') || 
               req.headers.get('x-real-ip') || 
               'unknown'
    
    const identifier = ip.split(',')[0].trim()
    
    const limit = rateLimit(identifier, maxRequests, windowMs)
    
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Çok fazla istek gönderdiniz. Lütfen daha sonra tekrar deneyin.' },
        { 
          status: 429,
          headers: {
            'X-RateLimit-Limit': maxRequests.toString(),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': new Date(limit.resetTime).toISOString(),
          }
        }
      )
    }
    
    const response = await handler(req)
    
    // Add rate limit headers
    response.headers.set('X-RateLimit-Limit', maxRequests.toString())
    response.headers.set('X-RateLimit-Remaining', limit.remaining.toString())
    response.headers.set('X-RateLimit-Reset', new Date(limit.resetTime).toISOString())
    
    return response
  }
}

// Error handler wrapper
export function withErrorHandling(
  handler: (req: NextRequest) => Promise<NextResponse>,
  endpoint?: string
) {
  return async (req: NextRequest) => {
    try {
      return await handler(req)
    } catch (error) {
      const ip = req.headers.get('x-forwarded-for') || 
                 req.headers.get('x-real-ip') || 
                 'unknown'
      const userAgent = req.headers.get('user-agent') || undefined
      
      await logger.error(
        `API Error: ${endpoint || req.nextUrl.pathname}`,
        error,
        {
          endpoint: endpoint || req.nextUrl.pathname,
          method: req.method,
          ipAddress: ip.split(',')[0].trim(),
          userAgent,
        }
      )
      
      return NextResponse.json(
        { error: 'Bir hata oluştu. Lütfen daha sonra tekrar deneyin.' },
        { status: 500 }
      )
    }
  }
}

// Sanitize input data
export function sanitizeInput(data: any): any {
  if (typeof data === 'string') {
    return sanitizeText(data)
  }
  
  if (Array.isArray(data)) {
    return data.map(item => sanitizeInput(item))
  }
  
  if (data && typeof data === 'object') {
    const sanitized: any = {}
    for (const key in data) {
      // Skip null/undefined values
      if (data[key] === null || data[key] === undefined) {
        sanitized[key] = data[key]
        continue
      }
      
      if (key === 'description' || key === 'title') {
        sanitized[key] = sanitizeHtml(data[key])
      } else if (key === 'sourceLink' || key === 'googleMapsLink' || key === 'image' || key === 'url') {
        const sanitizedUrl = sanitizeUrl(data[key])
        sanitized[key] = sanitizedUrl || null // Convert empty string to null
      } else if (typeof data[key] === 'string') {
        sanitized[key] = sanitizeText(data[key])
      } else {
        sanitized[key] = sanitizeInput(data[key])
      }
    }
    return sanitized
  }
  
  return data
}

