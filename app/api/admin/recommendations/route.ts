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

// Get all recommendations (Admin only)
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
    const status = searchParams.get('status') || 'all' // 'all', 'active', 'archived'
    const category = searchParams.get('category') || ''
    const skip = (page - 1) * limit

    const where: any = {}
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (status !== 'all') {
      where.status = status
    }

    if (category) {
      where.category = category
    }

    const [recommendations, total] = await Promise.all([
      prisma.recommendation.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          description: true,
          category: true,
          subcategory: true,
          status: true,
          adminStatus: true,
          adminReason: true,
          isPaid: true,
          price: true,
          city: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          _count: {
            select: {
              favorites: true,
              purchases: true,
              views: true,
            },
          },
        },
      }),
      prisma.recommendation.count({ where }),
    ])

    return NextResponse.json({
      recommendations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching recommendations:', error)
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 })
  }
})

// Update recommendation status (Admin only)
export const PATCH = withDDoSProtection(async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const adminCheck = await checkAdminAccess(session)
    if (adminCheck) {
      return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status })
    }

    const body = await request.json()
    const sanitizedBody = sanitizeInput(body)
    const { recommendationId, status } = sanitizedBody

    if (!recommendationId || !status) {
      return NextResponse.json(
        { error: 'Öneri ID ve durum gerekli' },
        { status: 400 }
      )
    }

    if (!['active', 'archived'].includes(status)) {
      return NextResponse.json({ error: 'Geçersiz durum' }, { status: 400 })
    }

    const updatedRecommendation = await prisma.recommendation.update({
      where: { id: recommendationId },
      data: { status },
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

    return NextResponse.json({ success: true, recommendation: updatedRecommendation })
  } catch (error) {
    console.error('Error updating recommendation:', error)
    return NextResponse.json({ error: 'Güncelleme sırasında bir hata oluştu' }, { status: 500 })
  }
}, {
  customRateLimit: {
    maxRequests: 30,
    windowMs: 60 * 1000, // 1 minute
  },
})

// Delete recommendation (Admin only)
export const DELETE = withDDoSProtection(async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const adminCheck = await checkAdminAccess(session)
    if (adminCheck) {
      return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status })
    }

    const { searchParams } = new URL(request.url)
    const recommendationId = searchParams.get('recommendationId')

    if (!recommendationId) {
      return NextResponse.json({ error: 'Öneri ID gerekli' }, { status: 400 })
    }

    await prisma.recommendation.delete({
      where: { id: recommendationId },
    })

    return NextResponse.json({ success: true, message: 'Öneri silindi' })
  } catch (error) {
    console.error('Error deleting recommendation:', error)
    return NextResponse.json({ error: 'Silme sırasında bir hata oluştu' }, { status: 500 })
  }
}, {
  customRateLimit: {
    maxRequests: 20,
    windowMs: 60 * 1000, // 1 minute
  },
})
