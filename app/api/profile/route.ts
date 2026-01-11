import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'
import { sanitizeInput } from '@/lib/api-helpers'

export const GET = withDDoSProtection(async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.id) {
      return NextResponse.json({ error: 'Giriş yapmalısınız' }, { status: 401 })
    }

    const userId = session.user.id

    // Fetch user with stats and recent activities
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        recommendations: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          where: { status: 'active' },
        },
        purchases: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          where: {
            recommendation: {
              // Exclude rejected recommendations
              OR: [
                { adminStatus: null },
                { adminStatus: { not: 'rejected' } },
              ],
            },
          },
          include: {
            recommendation: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    image: true,
                    score: true,
                  }
                }
              }
            }
          }
        },
        favorites: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          where: {
            recommendation: {
              // Exclude rejected recommendations
              OR: [
                { adminStatus: null },
                { adminStatus: { not: 'rejected' } },
              ],
            },
          },
          include: {
            recommendation: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    image: true,
                    score: true,
                  }
                }
              }
            }
          }
        },
        viewHistory: {
          take: 12,
          orderBy: { viewedAt: 'desc' },
          where: {
            recommendation: {
              // Exclude rejected recommendations
              OR: [
                { adminStatus: null },
                { adminStatus: { not: 'rejected' } },
              ],
            },
          },
          include: {
            recommendation: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    image: true,
                    score: true,
                  }
                }
              }
            }
          }
        },
        requestsMade: {
          take: 5,
          orderBy: { createdAt: 'desc' },
        }
      }
    })

    if (!user) {
      return NextResponse.json({ error: 'Kullanıcı bulunamadı' }, { status: 404 })
    }

    // Get counts
    const [recommendationsCount, favoritesCount, purchasesCount] = await Promise.all([
      prisma.recommendation.count({ 
        where: { 
          userId, 
          status: 'active',
          // Count only non-rejected recommendations
          OR: [
            { adminStatus: null },
            { adminStatus: { not: 'rejected' } },
          ],
        } 
      }),
      prisma.favorite.count({ 
        where: { 
          userId,
          recommendation: {
            OR: [
              { adminStatus: null },
              { adminStatus: { not: 'rejected' } },
            ],
          },
        } 
      }),
      prisma.purchase.count({ 
        where: { 
          userId,
          recommendation: {
            OR: [
              { adminStatus: null },
              { adminStatus: { not: 'rejected' } },
            ],
          },
        } 
      }),
    ])

    // Format recent activities
    const activities: any[] = []
    
    // Add recommendations
    user.recommendations.forEach(rec => {
      activities.push({
        type: 'recommendation',
        id: rec.id,
        title: rec.title,
        createdAt: rec.createdAt,
      })
    })

    // Add purchases
    user.purchases.forEach(p => {
      activities.push({
        type: 'purchase',
        id: p.id,
        recommendationId: p.recommendation.id,
        title: p.recommendation.title,
        createdAt: p.createdAt,
      })
    })

    // Add favorites
    user.favorites.forEach(fav => {
      activities.push({
        type: 'favorite',
        id: fav.id,
        recommendationId: fav.recommendation.id,
        title: fav.recommendation.title,
        createdAt: fav.createdAt,
      })
    })

    // Add requests
    user.requestsMade.forEach(req => {
      activities.push({
        type: 'request',
        id: req.id,
        title: req.title,
        createdAt: req.createdAt,
      })
    })

    // Sort by date and take most recent
    activities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    const recentActivities = activities.slice(0, 10)

    // Calculate subcategory expertise (top subcategories by recommendation count)
    // Only count recommendations that have a subcategory
    const subcategoryCounts: Record<string, number> = {}
    user.recommendations.forEach(rec => {
      if (rec.subcategory) {
        const subcategory = rec.subcategory
        subcategoryCounts[subcategory] = (subcategoryCounts[subcategory] || 0) + 1
      }
    })

    // Get top 3 subcategories
    const topSubcategories = Object.entries(subcategoryCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([subcategory, count]) => ({
        subcategory,
        count,
      }))

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        // Email and phone only returned to own profile for security
        email: user.email,
        phone: user.phone,
        image: user.image,
        score: user.score,
        createdAt: user.createdAt,
        topSubcategories,
      },
      stats: {
        recommendations: recommendationsCount,
        favorites: favoritesCount,
        purchases: purchasesCount,
      },
      recentRecommendations: user.recommendations.map(rec => ({
        id: rec.id,
        title: rec.title,
        createdAt: rec.createdAt,
      })),
      recentPurchases: user.purchases.map(p => ({
        id: p.id,
        recommendationId: p.recommendation.id,
        recommendation: {
          id: p.recommendation.id,
          title: p.recommendation.title,
        },
        createdAt: p.createdAt,
      })),
      recentActivities,
      viewHistory: user.viewHistory.map(vh => ({
        id: vh.recommendation.id,
        title: vh.recommendation.title,
        isPaid: vh.recommendation.isPaid,
        price: vh.recommendation.price,
        city: vh.recommendation.city,
        district: vh.recommendation.district,
        images: vh.recommendation.images,
        category: vh.recommendation.category,
        subcategory: vh.recommendation.subcategory,
        viewedAt: vh.viewedAt,
        user: vh.recommendation.user ? {
          id: vh.recommendation.user.id,
          name: vh.recommendation.user.name,
          image: vh.recommendation.user.image,
          score: vh.recommendation.user.score,
        } : null,
      }))
    })
  } catch (error) {
    console.error('Error fetching profile:', error)
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 })
  }
})

export const PATCH = withDDoSProtection(async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.id) {
      return NextResponse.json({ error: 'Giriş yapmalısınız' }, { status: 401 })
    }

    const body = await request.json()
    const sanitizedBody = sanitizeInput(body)
    const { name, phone, bio } = sanitizedBody

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name,
        phone,
        // We can add a bio field to the User model if needed, 
        // but for now let's just update name and phone.
      }
    })

    return NextResponse.json({ success: true, user: updatedUser })
  } catch (error) {
    console.error('Error updating profile:', error)
    return NextResponse.json({ error: 'Güncelleme sırasında bir hata oluştu' }, { status: 500 })
  }
}, {
  customRateLimit: {
    maxRequests: 10, // Moderate limit for profile updates
    windowMs: 15 * 60 * 1000, // 15 minutes
  },
})

