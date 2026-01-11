import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'

// GET:
// - With recommendationId: check status
// - Without: list user's favorites
export const GET = withDDoSProtection(async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const userId = session?.user?.id
    const { searchParams } = new URL(request.url)
    const recommendationId = searchParams.get('recommendationId')

    if (!userId) {
      return NextResponse.json({ error: 'Giriş yapmalısınız' }, { status: 401 })
    }

    // List favorites
    if (!recommendationId) {
      const page = parseInt(searchParams.get('page') || '1')
      const limit = parseInt(searchParams.get('limit') || '20')
      const offset = (page - 1) * limit

      const favorites = await prisma.favorite.findMany({
        where: { 
          userId,
          recommendation: {
            // Exclude rejected recommendations unless it's the user's own recommendation
            OR: [
              {
                OR: [
                  { adminStatus: null },
                  { adminStatus: { not: 'rejected' } },
                ],
              },
              { userId: userId }, // User can see their own rejected recommendations
            ],
          },
        },
        include: {
        recommendation: {
          include: {
            user: {
              select: { id: true, name: true, image: true, score: true },
            },
            purchases: {
              where: { userId },
              select: { id: true },
            },
          },
        },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      })

      const total = await prisma.favorite.count({ where: { userId } })

      const mapped = favorites.map((fav: any) => ({
        id: fav.recommendation.id,
        title: fav.recommendation.title,
        isPaid: fav.recommendation.isPaid,
        price: fav.recommendation.price,
        city: fav.recommendation.city,
        district: fav.recommendation.district,
        category: fav.recommendation.category,
        subcategory: fav.recommendation.subcategory,
        images: fav.recommendation.images,
        createdAt: fav.createdAt,
        user: fav.recommendation.user,
        isPurchased: fav.recommendation.purchases.length > 0,
      }))

      return NextResponse.json({
        favorites: mapped,
        total,
        hasMore: offset + favorites.length < total,
      })
    }

    const favorite = await prisma.favorite.findUnique({
      where: {
        userId_recommendationId: {
          userId,
          recommendationId,
        },
      },
    })

    return NextResponse.json({ isFavorite: !!favorite })
  } catch (error) {
    console.error('Error checking favorite:', error)
    return NextResponse.json({ isFavorite: false }, { status: 500 })
  }
})

// POST: Add favorite
export const POST = withDDoSProtection(async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Giriş yapmalısınız' }, { status: 401 })
    }

    const body = await request.json()
    const { recommendationId } = body

    if (!recommendationId) {
      return NextResponse.json({ error: 'recommendationId zorunlu' }, { status: 400 })
    }

    await prisma.favorite.create({
      data: {
        userId: session.user.id,
        recommendationId,
      },
    })

    return NextResponse.json({ isFavorite: true })
  } catch (error) {
    // Unique constraint -> already favorite
    if ((error as any).code === 'P2002') {
      return NextResponse.json({ isFavorite: true })
    }
    console.error('Error adding favorite:', error)
    return NextResponse.json({ error: 'Favori eklenemedi' }, { status: 500 })
  }
}, {
  customRateLimit: {
    maxRequests: 20, // Moderate limit for favorites
    windowMs: 15 * 60 * 1000, // 15 minutes
  },
})

// DELETE: Remove favorite
export const DELETE = withDDoSProtection(async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Giriş yapmalısınız' }, { status: 401 })
    }

    const body = await request.json()
    const { recommendationId } = body

    if (!recommendationId) {
      return NextResponse.json({ error: 'recommendationId zorunlu' }, { status: 400 })
    }

    await prisma.favorite.delete({
      where: {
        userId_recommendationId: {
          userId: session.user.id,
          recommendationId,
        },
      },
    })

    return NextResponse.json({ isFavorite: false })
  } catch (error) {
    console.error('Error removing favorite:', error)
    return NextResponse.json({ error: 'Favori kaldırılamadı' }, { status: 500 })
  }
}, {
  customRateLimit: {
    maxRequests: 20, // Moderate limit for favorites
    windowMs: 15 * 60 * 1000, // 15 minutes
  },
})

