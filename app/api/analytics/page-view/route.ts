import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'
import { getClientIP } from '@/lib/ddos-protection'

// Track page view
export const POST = withDDoSProtection(async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const body = await request.json()
    const { sessionId, page, referer } = body

    if (!page) {
      return NextResponse.json(
        { error: 'Sayfa bilgisi gereklidir' },
        { status: 400 }
      )
    }

    const ip = getClientIP(request)
    const userAgent = request.headers.get('user-agent') || null

    // Log the page view
    try {
      // Check if user exists if we have a userId to avoid foreign key constraints
      let userId = null
      if (session?.user?.id) {
        const userExists = await prisma.user.findUnique({
          where: { id: session.user.id },
          select: { id: true }
        })
        if (userExists) {
          userId = session.user.id
        }
      }

      await prisma.pageViewLog.create({
        data: {
          userId,
          sessionId: sessionId || null,
          page,
          ipAddress: ip,
          userAgent,
          referer: referer || null,
        },
      })
    } catch (dbError) {
      console.error('Database error in page-view log:', dbError)
      // Fallback: try creating without userId if it failed
      try {
        await prisma.pageViewLog.create({
          data: {
            userId: null,
            sessionId: sessionId || null,
            page,
            ipAddress: ip,
            userAgent,
            referer: referer || null,
          },
        })
      } catch (innerError) {
        console.error('Final fallback failed for page-view log:', innerError)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error tracking page view:', error)
    return NextResponse.json(
      { error: 'Sunucu hatası' },
      { status: 500 }
    )
  }
}, {
  customRateLimit: {
    maxRequests: 200, // Increased limit for page view tracking (called on every page load)
    windowMs: 60 * 1000, // 1 minute
  },
})

