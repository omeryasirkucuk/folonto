import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'

// GET: Get all notifications for the current user
export const GET = withDDoSProtection(async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Giriş yapmalısınız' },
        { status: 401 }
      )
    }

    const userId = session.user.id
    const { searchParams } = new URL(request.url)
    const unreadOnly = searchParams.get('unreadOnly') === 'true'
    const type = searchParams.get('type') // 'user' or 'admin'

    const where: any = { userId }
    if (unreadOnly) {
      where.read = false
    }
    
    // Filter by notification type
    if (type === 'user') {
      // User notifications: exclude admin-specific types
      where.NOT = {
        type: 'recommendation_edited',
      }
    } else if (type === 'admin') {
      // Admin notifications: only admin-specific types
      where.type = 'recommendation_edited'
    }

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100, // Limit to last 100 notifications
    })

    // Count unread notifications with same filter
    const unreadWhere: any = {
      userId,
      read: false,
    }
    if (type === 'user') {
      unreadWhere.NOT = {
        type: 'recommendation_edited',
      }
    } else if (type === 'admin') {
      unreadWhere.type = 'recommendation_edited'
    }
    
    const unreadCount = await prisma.notification.count({
      where: unreadWhere,
    })

    return NextResponse.json({
      notifications,
      unreadCount,
    })
  } catch (error) {
    console.error('Error fetching notifications:', error)
    return NextResponse.json(
      { error: 'Bildirimler yüklenirken bir hata oluştu' },
      { status: 500 }
    )
  }
})

// PATCH: Mark notification(s) as read
export const PATCH = withDDoSProtection(async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Giriş yapmalısınız' },
        { status: 401 }
      )
    }

    const userId = session.user.id
    const body = await request.json()
    const { notificationId, markAllAsRead } = body

    if (markAllAsRead) {
      // Mark all notifications as read
      await prisma.notification.updateMany({
        where: {
          userId,
          read: false,
        },
        data: {
          read: true,
        },
      })
    } else if (notificationId) {
      // Mark single notification as read
      await prisma.notification.updateMany({
        where: {
          id: notificationId,
          userId, // Ensure user owns the notification
        },
        data: {
          read: true,
        },
      })
    } else {
      return NextResponse.json(
        { error: 'notificationId veya markAllAsRead gerekli' },
        { status: 400 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating notification:', error)
    return NextResponse.json(
      { error: 'Bildirim güncellenirken bir hata oluştu' },
      { status: 500 }
    )
  }
}, {
  customRateLimit: {
    maxRequests: 30,
    windowMs: 60 * 1000, // 1 minute
  },
})
