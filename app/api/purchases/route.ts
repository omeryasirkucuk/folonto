import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'

// GET: list purchases for current user
export const GET = withDDoSProtection(async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Giriş yapmalısınız' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = (page - 1) * limit

    const purchases = await prisma.purchase.findMany({
      where: { 
        userId: session.user.id,
        recommendation: {
          // Exclude rejected recommendations unless it's the user's own recommendation
          OR: [
            {
              OR: [
                { adminStatus: null },
                { adminStatus: { not: 'rejected' } },
              ],
            },
            { userId: session.user.id }, // User can see their own rejected recommendations
          ],
        },
      },
      include: {
        recommendation: {
          include: {
            user: { select: { id: true, name: true, image: true, score: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    })

    const total = await prisma.purchase.count({ where: { userId: session.user.id } })

    return NextResponse.json({
      purchases: purchases.map((p: any) => ({
        id: p.recommendation.id,
        title: p.recommendation.title,
        isPaid: p.recommendation.isPaid,
        price: p.recommendation.price,
        city: p.recommendation.city,
        district: p.recommendation.district,
        category: p.recommendation.category,
        subcategory: p.recommendation.subcategory,
        images: p.recommendation.images,
        purchaseId: p.id,
        amount: p.amount,
        status: p.status,
        createdAt: p.createdAt,
        user: p.recommendation.user,
      })),
      total,
      hasMore: offset + purchases.length < total,
    })
  } catch (error) {
    console.error('Error fetching purchases:', error)
    return NextResponse.json({ error: 'Satın almalar yüklenemedi' }, { status: 500 })
  }
})

// POST: create purchase
export const POST = withDDoSProtection(async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Giriş yapmalısınız' }, { status: 401 })
    }

    const { recommendationId } = await request.json()
    if (!recommendationId) {
      return NextResponse.json({ error: 'recommendationId zorunlu' }, { status: 400 })
    }

    const rec = await prisma.recommendation.findUnique({
      where: { id: recommendationId },
      select: { id: true, isPaid: true, price: true },
    })
    if (!rec) {
      return NextResponse.json({ error: 'Öneri bulunamadı' }, { status: 404 })
    }
    if (!rec.isPaid) {
      return NextResponse.json({ error: 'Ücretsiz öneri için satın alma gerekmez' }, { status: 400 })
    }

    const purchase = await prisma.purchase.upsert({
      where: {
        userId_recommendationId: {
          userId: session.user.id,
          recommendationId,
        },
      },
      update: {},
      create: {
        userId: session.user.id,
        recommendationId,
        amount: rec.price || 0,
        status: 'completed',
      },
    })

    return NextResponse.json({ purchaseId: purchase.id, status: purchase.status })
  } catch (error) {
    console.error('Error creating purchase:', error)
    return NextResponse.json({ error: 'Satın alma başarısız' }, { status: 500 })
  }
}, {
  customRateLimit: {
    maxRequests: 10, // Stricter for write operations
    windowMs: 60 * 60 * 1000, // 1 hour
  },
})

