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

// Get all users (Admin only)
export const GET = withDDoSProtection(async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const adminCheck = await checkAdminAccess(session)
    if (adminCheck) {
      return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const skip = (page - 1) * limit

    const where: any = {}
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ]
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          image: true,
          score: true,
          isAdmin: true,
          createdAt: true,
          _count: {
            select: {
              recommendations: true,
              favorites: true,
              purchases: true,
              requestsMade: true,
            },
          },
        },
      }),
      prisma.user.count({ where }),
    ])

    return NextResponse.json({
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 })
  }
})

// Update user (Admin only) - Make admin, remove admin, etc.
export const PATCH = withDDoSProtection(async function PATCH(request: NextRequest) {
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
    const { userId, isAdmin, name, phone } = sanitizedBody

    if (!userId) {
      return NextResponse.json({ error: 'Kullanıcı ID gerekli' }, { status: 400 })
    }

    // Prevent self-demotion (admin cannot remove their own admin status)
    if (userId === session.user.id && isAdmin === false) {
      return NextResponse.json(
        { error: 'Kendi admin yetkinizi kaldıramazsınız' },
        { status: 400 }
      )
    }

    const updateData: any = {}
    if (typeof isAdmin === 'boolean') updateData.isAdmin = isAdmin
    if (name) updateData.name = name
    if (phone !== undefined) updateData.phone = phone

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isAdmin: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({ success: true, user: updatedUser })
  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json({ error: 'Güncelleme sırasında bir hata oluştu' }, { status: 500 })
  }
}, {
  customRateLimit: {
    maxRequests: 20,
    windowMs: 60 * 1000, // 1 minute
  },
})

// Delete user (Admin only)
export const DELETE = withDDoSProtection(async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const adminCheck = await checkAdminAccess(session)
    if (adminCheck) {
      return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status })
    }

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Giriş yapmalısınız' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'Kullanıcı ID gerekli' }, { status: 400 })
    }

    // Prevent self-deletion
    if (userId === session.user.id) {
      return NextResponse.json({ error: 'Kendinizi silemezsiniz' }, { status: 400 })
    }

    await prisma.user.delete({
      where: { id: userId },
    })

    return NextResponse.json({ success: true, message: 'Kullanıcı silindi' })
  } catch (error) {
    console.error('Error deleting user:', error)
    return NextResponse.json({ error: 'Silme sırasında bir hata oluştu' }, { status: 500 })
  }
}, {
  customRateLimit: {
    maxRequests: 10,
    windowMs: 60 * 1000, // 1 minute
  },
})
