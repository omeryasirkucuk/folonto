import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'

export const POST = withDDoSProtection(async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Giriş yapmalısınız' }, { status: 401 })
    }

    const { recommendationId } = await request.json()

    if (!recommendationId) {
      return NextResponse.json({ error: 'Öneri ID gereklidir' }, { status: 400 })
    }

    // Check if view exists
    const existingView = await prisma.viewHistory.findUnique({
      where: {
        userId_recommendationId: {
          userId: session.user.id,
          recommendationId,
        },
      },
    })

    if (existingView) {
      // Update view time
      await prisma.viewHistory.update({
        where: {
          userId_recommendationId: {
            userId: session.user.id,
            recommendationId,
          },
        },
        data: {
          viewedAt: new Date(),
        },
      })
    } else {
      // Create new view
      await prisma.viewHistory.create({
        data: {
          userId: session.user.id,
          recommendationId,
        },
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error tracking view:', error)
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 })
  }
}, {
  customRateLimit: {
    maxRequests: 50, // Higher limit for view tracking
    windowMs: 60 * 1000, // 1 minute
  },
})

