import { NextRequest, NextResponse } from 'next/server'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'

/**
 * Check if a URL is accessible
 * This is a server-side check to validate external links
 */
export const GET = withDDoSProtection(async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const url = searchParams.get('url')

  if (!url) {
    return NextResponse.json(
      { valid: false, error: 'URL parameter is required' },
      { status: 400 }
    )
  }

  try {
    // Validate URL format
    const urlObj = new URL(url)

    // Only allow http and https
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      return NextResponse.json(
        { valid: false, error: 'Only HTTP and HTTPS URLs are allowed' },
        { status: 400 }
      )
    }

    // SSRF Protection: Block internal/private IPs
    const hostname = urlObj.hostname
    
    // Block localhost and loopback
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname === '::1' ||
      hostname.startsWith('127.')
    ) {
      return NextResponse.json(
        { valid: false, error: 'Internal URLs are not allowed' },
        { status: 400 }
      )
    }

    // Block private IP ranges (RFC 1918)
    const privateIPPatterns = [
      /^10\./,           // 10.0.0.0/8
      /^172\.(1[6-9]|2[0-9]|3[0-1])\./, // 172.16.0.0/12
      /^192\.168\./,     // 192.168.0.0/16
      /^169\.254\./,     // Link-local (169.254.0.0/16)
    ]

    if (privateIPPatterns.some(pattern => pattern.test(hostname))) {
      return NextResponse.json(
        { valid: false, error: 'Private network URLs are not allowed' },
        { status: 400 }
      )
    }

    // Block internal hostnames
    const internalHostnames = [
      'localhost',
      'internal',
      'intranet',
      'local',
    ]

    if (internalHostnames.some(internal => hostname.includes(internal))) {
      return NextResponse.json(
        { valid: false, error: 'Internal hostnames are not allowed' },
        { status: 400 }
      )
    }

    // Try to fetch the URL with a timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout

    try {
      const response = await fetch(url, {
        method: 'HEAD', // Only check if resource exists, don't download
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; OfferWeb/1.0)',
        },
        redirect: 'follow',
      })

      clearTimeout(timeoutId)

      // Check if status is OK (2xx) or redirect (3xx)
      const isValid = response.status >= 200 && response.status < 400

      return NextResponse.json({
        valid: isValid,
        status: response.status,
        statusText: response.statusText,
        finalUrl: response.url, // Final URL after redirects
      })
    } catch (fetchError: any) {
      clearTimeout(timeoutId)

      // Network error, timeout, or CORS issue
      return NextResponse.json(
        {
          valid: false,
          error: fetchError.name === 'AbortError' ? 'Request timeout' : 'Unable to reach URL',
        },
        { status: 200 } // Return 200 so frontend can handle it
      )
    }
  } catch (urlError) {
    // Invalid URL format
    return NextResponse.json(
      { valid: false, error: 'Invalid URL format' },
      { status: 400 }
    )
  }
}, {
  customRateLimit: {
    maxRequests: 20, // Moderate limit for URL checking
    windowMs: 60 * 1000, // 1 minute
  },
})

