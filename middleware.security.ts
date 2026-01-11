// Security Headers Middleware
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Add security headers to all responses
 * This helps prevent XSS, clickjacking, and other attacks
 */
export function securityHeaders(request: NextRequest) {
  const response = NextResponse.next()

  // Content Security Policy (CSP) - XSS koruması için kritik
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com", // Next.js ve Google Analytics için
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", // Tailwind ve Google Fonts için
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: https: blob:", // External images için
    "connect-src 'self' https://www.google-analytics.com",
    "frame-src 'self' https://www.google.com", // Google OAuth için
    "object-src 'none'", // Flash ve diğer plugin'leri engelle
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'", // Clickjacking koruması
    "upgrade-insecure-requests", // HTTP'den HTTPS'ye yönlendir
  ].join('; ')

  // Security Headers
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'SAMEORIGIN')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  
  // CSP Header (XSS koruması için en önemli)
  response.headers.set('Content-Security-Policy', csp)

  // Strict Transport Security (HSTS) - Production'da aktif olmalı
  if (process.env.NODE_ENV === 'production') {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains; preload'
    )
  }

  return response
}

