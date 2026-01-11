import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'
import { sanitizeInput } from '@/lib/api-helpers'

// GET - Tüm talepleri getir
export const GET = withDDoSProtection(async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const userId = session?.user?.id

    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const status = searchParams.get('status')
    const targetUserId = searchParams.get('targetUserId')
    const requesterId = searchParams.get('requesterId')
    const filter = searchParams.get('filter') // pool | private | answered
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = (page - 1) * limit

    const where: Record<string, unknown> = {}

    if (category) where.category = category
    // Only apply status filter if not 'private' filter (private should show all statuses)
    if (status && filter !== 'private') {
      where.status = status
    }
    if (targetUserId) where.targetUserId = targetUserId
    if (requesterId) where.requesterId = requesterId

    // Görünürlük kuralları
    if (!userId) {
      // Oturumsuz sadece herkese açık talepleri görsün
      where.isPublic = true
    } else if (filter === 'pool') {
      // Havuz: sadece herkese açık
      where.isPublic = true
    } else if (filter === 'private') {
      // Bana özel: bana gelen veya benim oluşturduğum talepler (açık veya kapalı, herkese açık veya özel)
      where.OR = [
        { requesterId: userId },
        { targetUserId: userId },
      ]
    } else if (filter === 'answered') {
      // Yanıtladıklarım: benim öneri verdiğim talepler
      where.OR = [
        { isPublic: true },
        { requesterId: userId },
        { targetUserId: userId },
      ]
      where.responses = {
        some: { userId },
      }
    } else {
      // Varsayılan: herkese açık + bana özel (oluşturduğum/gelen)
      where.OR = [
        { isPublic: true },
        { requesterId: userId ?? '' },
        { targetUserId: userId ?? '' },
      ]
    }

    const requests = await prisma.recommendationRequest.findMany({
      where,
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        subcategory: true,
        city: true,
        district: true,
        budget: true,
        isPublic: true,
        status: true,
        closeReason: true,
        createdAt: true,
        requester: {
          select: {
            id: true,
            name: true,
            image: true,
            score: true,
          },
        },
        targetUser: {
          select: {
            id: true,
            name: true,
            image: true,
            score: true,
          },
        },
        _count: {
          select: {
            responses: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
      skip: offset,
    })

    const total = await prisma.recommendationRequest.count({ where })

    return NextResponse.json({
      requests,
      total,
      hasMore: offset + requests.length < total,
    })
  } catch (error) {
    console.error('Error fetching requests:', error)
    return NextResponse.json(
      { error: 'Talepler yüklenirken bir hata oluştu' },
      { status: 500 }
    )
  }
})

// POST - Yeni talep oluştur
export const POST = withDDoSProtection(async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Bu işlem için giriş yapmalısınız' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const {
      title,
      description,
      category,
      subcategory,
      city,
      district,
      budget,
      isPublic,
      targetUserId,
    } = sanitizeInput(body)

    // Validasyon
    if (!title || !description || !category) {
      return NextResponse.json(
        { error: 'Başlık, açıklama ve kategori zorunludur' },
        { status: 400 }
      )
    }

    // Eğer gizli talep ise hedef kişi zorunlu
    if (isPublic === false && !targetUserId) {
      return NextResponse.json(
        { error: 'Gizli talep için hedef kullanıcı seçmelisiniz' },
        { status: 400 }
      )
    }

    // Eğer belirli bir kişiye yönelikse, o kişinin var olduğunu kontrol et
    if (targetUserId) {
      const targetUser = await prisma.user.findUnique({
        where: { id: targetUserId },
      })
      if (!targetUser) {
        return NextResponse.json(
          { error: 'Hedef kullanıcı bulunamadı' },
          { status: 404 }
        )
      }
    }

    const newRequest = await prisma.recommendationRequest.create({
      data: {
        title,
        description,
        category,
        subcategory: subcategory || null,
        city: city || null,
        district: district || null,
        budget: budget ? parseFloat(budget) : null,
        isPublic: isPublic !== false, // Default true
        targetUserId: targetUserId || null,
        requesterId: session.user.id,
      },
      include: {
        requester: {
          select: {
            id: true,
            name: true,
            image: true,
            score: true,
          },
        },
        targetUser: {
          select: {
            id: true,
            name: true,
            image: true,
            score: true,
          },
        },
      },
    })

    return NextResponse.json(newRequest, { status: 201 })
  } catch (error) {
    console.error('Error creating request:', error)
    return NextResponse.json(
      { error: 'Talep oluşturulurken bir hata oluştu' },
      { status: 500 }
    )
  }
}, {
  customRateLimit: {
    maxRequests: 10, // Stricter for write operations
    windowMs: 60 * 60 * 1000, // 1 hour
  },
})

