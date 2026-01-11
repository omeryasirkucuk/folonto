import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'
import { getClientIP } from '@/lib/ddos-protection'

// Track recommendation view (works for both logged-in and anonymous users)
export const POST = withDDoSProtection(async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const body = await request.json()
    const { recommendationId, sessionId } = body

    if (!recommendationId) {
      return NextResponse.json(
        { error: 'Öneri ID gereklidir' },
        { status: 400 }
      )
    }

    // Verify recommendation exists
    const recommendation = await prisma.recommendation.findUnique({
      where: { id: recommendationId },
    })

    if (!recommendation) {
      return NextResponse.json(
        { error: 'Öneri bulunamadı' },
        { status: 404 }
      )
    }

    const ip = getClientIP(request)
    const userAgent = request.headers.get('user-agent') || null

    // Log the view
    await prisma.recommendationViewLog.create({
      data: {
        recommendationId,
        userId: session?.user?.id || null,
        sessionId: sessionId || null,
        ipAddress: ip,
        userAgent,
      },
    })

    // Also update ViewHistory for logged-in users (for personal history)
    if (session?.user?.id) {
      try {
        await prisma.viewHistory.upsert({
          where: {
            userId_recommendationId: {
              userId: session.user.id,
              recommendationId,
            },
          },
          update: {
            viewedAt: new Date(),
          },
          create: {
            userId: session.user.id,
            recommendationId,
          },
        })
      } catch (error) {
        // Ignore errors in ViewHistory update (non-critical)
        console.warn('Error updating ViewHistory:', error)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error tracking recommendation view:', error)
    return NextResponse.json(
      { error: 'Sunucu hatası' },
      { status: 500 }
    )
  }
}, {
  customRateLimit: {
    maxRequests: 300, // Increased limit for recommendation view tracking (called frequently)
    windowMs: 60 * 1000, // 1 minute
  },
})

