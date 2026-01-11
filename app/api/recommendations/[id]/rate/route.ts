import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'
import { sanitizeInput } from '@/lib/api-helpers'

// POST: Rate a recommendation
export const POST = withDDoSProtection<{ params: { id: string } }>(async function POST(
  request: NextRequest,
  context
) {
  const resolvedParams = await Promise.resolve(context!.params)
  const recommendationId = resolvedParams.id
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Bu işlem için giriş yapmalısınız' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { rating } = sanitizeInput(body)

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Geçerli bir puan giriniz (1-5)' },
        { status: 400 }
      )
    }

    // Get recommendation to check if it exists and get the owner
    const recommendation = await prisma.recommendation.findUnique({
      where: { id: recommendationId },
      select: {
        id: true,
        userId: true,
        title: true,
      },
    })

    if (!recommendation) {
      return NextResponse.json(
        { error: 'Öneri bulunamadı' },
        { status: 404 }
      )
    }

    // User cannot rate their own recommendation
    if (recommendation.userId === session.user.id) {
      return NextResponse.json(
        { error: 'Kendi önerinizi puanlayamazsınız' },
        { status: 403 }
      )
    }

    // Check if rating already exists
    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_recommendationId: {
          userId: session.user.id,
          recommendationId: recommendationId,
        },
      },
    })

    const isNewRating = !existingRating
    const isRatingChanged = existingRating && existingRating.rating !== rating

    // Create or update rating
    const ratingRecord = await prisma.rating.upsert({
      where: {
        userId_recommendationId: {
          userId: session.user.id,
          recommendationId: recommendationId,
        },
      },
      update: {
        rating: rating,
      },
      create: {
        userId: session.user.id,
        recommendationId: recommendationId,
        rating: rating,
      },
    })

    // Calculate new average score for the recommendation owner
    // Get all recommendations by this user and their ratings
    const userRecommendations = await prisma.recommendation.findMany({
      where: {
        userId: recommendation.userId,
      },
      select: {
        id: true,
      },
    })

    const recommendationIds = userRecommendations.map(r => r.id)

    // Get all ratings for this user's recommendations
    const allRatings = await prisma.rating.findMany({
      where: {
        recommendationId: {
          in: recommendationIds,
        },
      },
      select: {
        rating: true,
      },
    })

    // Calculate average score
    const averageScore = allRatings.length > 0
      ? allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length
      : 0

    // Update user's score (round to 1 decimal place)
    await prisma.user.update({
      where: { id: recommendation.userId },
      data: {
        score: Math.round(averageScore * 10) / 10,
      },
    })

    // Create notification for the recommendation owner (only if this is a new rating or rating changed)
    if (isNewRating || isRatingChanged) {
      await prisma.notification.create({
        data: {
          userId: recommendation.userId,
          type: 'recommendation_rated',
          title: 'Öneriniz Puanlandı',
          message: `${session.user?.name || 'Bir kullanıcı'} "${recommendation.title}" önerinize ${rating} yıldız verdi.`,
          link: `/listing/${recommendationId}`,
        },
      })
    }

    return NextResponse.json({ success: true, rating: ratingRecord.rating })
  } catch (error) {
    console.error('Error rating recommendation:', error)
    return NextResponse.json(
      { error: 'Puanlama sırasında bir hata oluştu' },
      { status: 500 }
    )
  }
}, {
  customRateLimit: {
    maxRequests: 20, // Moderate limit for rating
    windowMs: 60 * 60 * 1000, // 1 hour
  },
})

// GET: Get user's rating for a recommendation
export const GET = withDDoSProtection<{ params: { id: string } }>(async function GET(
  request: NextRequest,
  context
) {
  const resolvedParams = await Promise.resolve(context!.params)
  const recommendationId = resolvedParams.id
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Bu işlem için giriş yapmalısınız' },
        { status: 401 }
      )
    }

    const rating = await prisma.rating.findUnique({
      where: {
        userId_recommendationId: {
          userId: session.user.id,
          recommendationId: recommendationId,
        },
      },
      select: {
        rating: true,
      },
    })

    return NextResponse.json({ rating: rating?.rating || 0 })
  } catch (error) {
    console.error('Error fetching rating:', error)
    return NextResponse.json(
      { error: 'Puan bilgisi alınırken bir hata oluştu' },
      { status: 500 }
    )
  }
}, {
  customRateLimit: {
    maxRequests: 50, // Higher limit for read operations
    windowMs: 60 * 1000, // 1 minute
  },
})
