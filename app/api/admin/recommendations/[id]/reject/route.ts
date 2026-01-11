import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'
import { sanitizeInput } from '@/lib/api-helpers'

// Helper function to check admin access
async function checkAdminAccess(session: any) {
  if (!session?.user?.id) {
    return { error: 'Giriş yapmalısınız', status: 401 }
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isAdmin: true },
  })

  if (!user?.isAdmin) {
    return { error: 'Bu işlem için admin yetkisi gereklidir', status: 403 }
  }

  return null
}

// Reject/deactivate recommendation (Admin only) - requires reason
export const POST = withDDoSProtection(async function POST(
  request: NextRequest,
  context?: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    const adminCheck = await checkAdminAccess(session)
    if (adminCheck) {
      return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status })
    }

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Giriş yapmalısınız' }, { status: 401 })
    }

    const body = await request.json()
    const sanitizedBody = sanitizeInput(body)
    const { reason } = sanitizedBody

    if (!reason || reason.trim().length < 10) {
      return NextResponse.json(
        { error: 'Sebep en az 10 karakter olmalıdır' },
        { status: 400 }
      )
    }

    const recommendationId = context?.params?.id
    if (!recommendationId) {
      return NextResponse.json({ error: 'Geçersiz istek' }, { status: 400 })
    }

    const recommendation = await prisma.recommendation.update({
      where: { id: recommendationId },
      data: {
        status: 'archived',
        adminStatus: 'rejected',
        adminReason: reason.trim(),
        adminActionAt: new Date(),
        adminActionBy: session.user.id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    // Create notification for the recommendation owner
    try {
      await prisma.notification.create({
        data: {
          userId: recommendation.user.id,
          type: 'recommendation_rejected',
          title: 'Öneriniz Pasife Çekildi',
          message: `"${recommendation.title}" başlıklı öneriniz admin tarafından pasife çekildi.\n\nSebep: ${reason.trim()}`,
          link: `/listing/${recommendation.id}`,
        },
      })
    } catch (notificationError) {
      // Log error but don't fail the request
      console.error('Error creating notification:', notificationError)
    }

    return NextResponse.json({ success: true, recommendation })
  } catch (error) {
    console.error('Error rejecting recommendation:', error)
    return NextResponse.json({ error: 'İşlem sırasında bir hata oluştu' }, { status: 500 })
  }
}, {
  customRateLimit: {
    maxRequests: 30,
    windowMs: 60 * 1000, // 1 minute
  },
})

// Approve/reactivate recommendation (Admin only)
export const PATCH = withDDoSProtection(async function PATCH(
  request: NextRequest,
  context?: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    const adminCheck = await checkAdminAccess(session)
    if (adminCheck) {
      return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status })
    }

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Giriş yapmalısınız' }, { status: 401 })
    }

    const recommendationId = context?.params?.id
    if (!recommendationId) {
      return NextResponse.json({ error: 'Geçersiz istek' }, { status: 400 })
    }

    const recommendation = await prisma.recommendation.update({
      where: { id: recommendationId },
      data: {
        status: 'active',
        adminStatus: null,
        adminReason: null,
        adminActionAt: new Date(),
        adminActionBy: session.user.id,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    // Create notification for the recommendation owner
    try {
      await prisma.notification.create({
        data: {
          userId: recommendation.user.id,
          type: 'recommendation_approved',
          title: 'Öneriniz Onaylandı',
          message: `"${recommendation.title}" başlıklı öneriniz admin tarafından onaylandı ve aktifleştirildi.`,
          link: `/listing/${recommendation.id}`,
        },
      })
    } catch (notificationError) {
      // Log error but don't fail the request
      console.error('Error creating notification:', notificationError)
    }

    return NextResponse.json({ success: true, recommendation })
  } catch (error) {
    console.error('Error approving recommendation:', error)
    return NextResponse.json({ error: 'İşlem sırasında bir hata oluştu' }, { status: 500 })
  }
}, {
  customRateLimit: {
    maxRequests: 30,
    windowMs: 60 * 1000, // 1 minute
  },
})
