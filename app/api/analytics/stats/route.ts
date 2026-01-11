import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'

// Get analytics statistics (Admin only)
export const GET = withDDoSProtection(async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Bu sayfaya erişmek için giriş yapmalısınız' },
        { status: 401 }
      )
    }

    // Check admin permission
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { isAdmin: true },
    })

    if (!user?.isAdmin) {
      return NextResponse.json(
        { error: 'Bu sayfaya erişim yetkiniz yok. Sadece admin kullanıcılar erişebilir.' },
        { status: 403 }
      )
    }
    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || 'day' // 'day', 'week', 'month', 'custom'
    const recommendationId = searchParams.get('recommendationId') // Optional: specific recommendation stats
    const customStartDate = searchParams.get('startDate') // Custom date range
    const customEndDate = searchParams.get('endDate') // Custom date range

    const now = new Date()
    let startDate: Date
    let endDate: Date = now

    // Handle custom date range
    if (period === 'custom' && customStartDate && customEndDate) {
      startDate = new Date(customStartDate)
      endDate = new Date(customEndDate)
      // Set end date to end of day
      endDate.setHours(23, 59, 59, 999)
      
      // Validate date range
      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        return NextResponse.json(
          { error: 'Geçersiz tarih formatı' },
          { status: 400 }
        )
      }
      
      if (startDate > endDate) {
        return NextResponse.json(
          { error: 'Başlangıç tarihi bitiş tarihinden sonra olamaz' },
          { status: 400 }
        )
      }
    } else {
      // Handle predefined periods
      switch (period) {
        case 'day':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
          break
        case 'week':
          startDate = new Date(now)
          startDate.setDate(now.getDate() - 7)
          break
        case 'month':
          startDate = new Date(now)
          startDate.setMonth(now.getMonth() - 1)
          break
        default:
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      }
      endDate = now
    }

    // Build where clause for recommendation views
    const viewLogWhere: any = {
      viewedAt: {
        gte: startDate,
        lte: endDate,
      },
    }

    if (recommendationId) {
      viewLogWhere.recommendationId = recommendationId
    }

    // Get recommendation view statistics
    const totalRecommendationViews = await prisma.recommendationViewLog.count({
      where: viewLogWhere,
    })

    const uniqueRecommendationViews = await prisma.recommendationViewLog.groupBy({
      by: ['recommendationId'],
      where: viewLogWhere,
      _count: {
        id: true,
      },
    })

    // Get top viewed recommendations
    const topViewedRecommendations = await prisma.recommendationViewLog.groupBy({
      by: ['recommendationId'],
      where: viewLogWhere,
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
      take: 10,
    })

    // Get recommendation details for top viewed
    const topViewedIds = topViewedRecommendations.map((item) => item.recommendationId)
    const topViewedDetails = await prisma.recommendation.findMany({
      where: {
        id: {
          in: topViewedIds,
        },
      },
      select: {
        id: true,
        title: true,
        category: true,
        subcategory: true,
        city: true,
      },
    })

    const topViewedWithCounts = topViewedDetails.map((rec) => {
      const count = topViewedRecommendations.find(
        (item) => item.recommendationId === rec.id
      )?._count.id || 0
      return {
        ...rec,
        viewCount: count,
      }
    })

    // Get visitor statistics
    const visitorLogWhere: any = {
      visitedAt: {
        gte: startDate,
        lte: endDate,
      },
    }

    const totalVisitors = await prisma.visitorLog.count({
      where: visitorLogWhere,
    })

    const uniqueVisitors = await prisma.visitorLog.groupBy({
      by: ['sessionId'],
      where: visitorLogWhere,
      _count: {
        id: true,
      },
    })

    // Get page view statistics
    const pageViewWhere: any = {
      viewedAt: {
        gte: startDate,
        lte: endDate,
      },
    }

    const totalPageViews = await prisma.pageViewLog.count({
      where: pageViewWhere,
    })

    const pageViewStats = await prisma.pageViewLog.groupBy({
      by: ['page'],
      where: pageViewWhere,
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
    })

    // Get logged-in vs anonymous statistics
    const loggedInViews = await prisma.recommendationViewLog.count({
      where: {
        ...viewLogWhere,
        userId: {
          not: null,
        },
      },
    })

    // Get unique logged-in users
    const uniqueLoggedInUsers = await prisma.recommendationViewLog.groupBy({
      by: ['userId'],
      where: {
        ...viewLogWhere,
        userId: {
          not: null,
        },
      },
    })

    const anonymousViews = await prisma.recommendationViewLog.count({
      where: {
        ...viewLogWhere,
        userId: null,
      },
    })

    // Get views by recommendation (if specific recommendation requested)
    let recommendationStats = null
    if (recommendationId) {
      const recViews = await prisma.recommendationViewLog.findMany({
        where: viewLogWhere,
        select: {
          viewedAt: true,
          userId: true,
        },
        orderBy: {
          viewedAt: 'desc',
        },
      })

      recommendationStats = {
        totalViews: recViews.length,
        loggedInViews: recViews.filter((v) => v.userId !== null).length,
        anonymousViews: recViews.filter((v) => v.userId === null).length,
        viewsByDate: recViews.reduce((acc: any, view) => {
          const date = view.viewedAt.toISOString().split('T')[0]
          acc[date] = (acc[date] || 0) + 1
          return acc
        }, {}),
      }
    }

    return NextResponse.json({
      period,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      recommendationViews: {
        total: totalRecommendationViews,
        unique: uniqueRecommendationViews.length,
        loggedIn: loggedInViews,
        uniqueLoggedInUsers: uniqueLoggedInUsers.length,
        anonymous: anonymousViews,
        topViewed: topViewedWithCounts,
      },
      visitors: {
        total: totalVisitors,
        unique: uniqueVisitors.length,
      },
      pageViews: {
        total: totalPageViews,
        byPage: pageViewStats,
      },
      recommendation: recommendationStats,
    })
  } catch (error) {
    console.error('Error fetching analytics stats:', error)
    return NextResponse.json(
      { error: 'İstatistikler yüklenirken bir hata oluştu' },
      { status: 500 }
    )
  }
})

