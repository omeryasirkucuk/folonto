// API Route Middleware for DDoS Protection
// This file can be imported in API routes that need additional protection

import { NextRequest, NextResponse } from 'next/server'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'

/**
 * Apply DDoS protection to API route handlers
 * Usage: export const GET = protectAPI(async function GET(req) { ... })
 */
export function protectAPI(
  handler: (req: NextRequest) => Promise<NextResponse>,
  options?: {
    customRateLimit?: {
      maxRequests: number
      windowMs: number
    }
    skipSizeCheck?: boolean
    skipSuspiciousCheck?: boolean
  }
) {
  return withDDoSProtection(handler, options)
}

