import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'
import { sanitizeInput } from '@/lib/api-helpers'

// GET - Tek bir talebi getir
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const recommendationRequest = await prisma.recommendationRequest.findUnique({
      where: { id: params.id },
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
        responses: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                image: true,
                score: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    })

    if (!recommendationRequest) {
      return NextResponse.json(
        { error: 'Talep bulunamadı' },
        { status: 404 }
      )
    }

    // Minimize response - remove sensitive fields
    const minimizedRequest = {
      id: recommendationRequest.id,
      title: recommendationRequest.title,
      description: recommendationRequest.description,
      category: recommendationRequest.category,
      subcategory: recommendationRequest.subcategory,
      city: recommendationRequest.city,
      district: recommendationRequest.district,
      budget: recommendationRequest.budget,
      isPublic: recommendationRequest.isPublic,
      status: recommendationRequest.status,
      closeReason: recommendationRequest.closeReason,
      closedAt: recommendationRequest.closedAt,
      closedBy: recommendationRequest.closedBy,
      createdAt: recommendationRequest.createdAt,
      updatedAt: recommendationRequest.updatedAt,
      requester: recommendationRequest.requester,
      targetUser: recommendationRequest.targetUser,
      responses: recommendationRequest.responses.map((resp: any) => ({
        id: resp.id,
        title: resp.title,
        description: resp.description,
        category: resp.category,
        subcategory: resp.subcategory,
        city: resp.city,
        district: resp.district,
        images: resp.images,
        isPaid: resp.isPaid,
        price: resp.price,
        createdAt: resp.createdAt,
        user: resp.user, // Already minimized via select
      })),
    }

    return NextResponse.json(minimizedRequest)
  } catch (error) {
    console.error('Error fetching request:', error)
    return NextResponse.json(
      { error: 'Talep yüklenirken bir hata oluştu' },
      { status: 500 }
    )
  }
}

// PUT - Talebi güncelle
export const PUT = withDDoSProtection<{ params: { id: string } }>(async function PUT(
  request: NextRequest,
  context
) {
  const { params } = context!
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Bu işlem için giriş yapmalısınız' },
        { status: 401 }
      )
    }

    const existingRequest = await prisma.recommendationRequest.findUnique({
      where: { id: params.id },
    })

    if (!existingRequest) {
      return NextResponse.json(
        { error: 'Talep bulunamadı' },
        { status: 404 }
      )
    }

    // Sadece talebi oluşturan kişi düzenleyebilir
    if (existingRequest.requesterId !== session.user.id) {
      return NextResponse.json(
        { error: 'Bu talebi düzenleme yetkiniz yok' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const sanitizedBody = sanitizeInput(body)
    const {
      title,
      description,
      category,
      subcategory,
      city,
      district,
      budget,
      isPublic,
      status,
    } = sanitizedBody

    const updatedRequest = await prisma.recommendationRequest.update({
      where: { id: params.id },
      data: {
        title: title || existingRequest.title,
        description: description || existingRequest.description,
        category: category || existingRequest.category,
        subcategory: subcategory !== undefined ? subcategory : existingRequest.subcategory,
        city: city !== undefined ? city : existingRequest.city,
        district: district !== undefined ? district : existingRequest.district,
        budget: budget !== undefined ? (budget ? parseFloat(budget) : null) : existingRequest.budget,
        isPublic: isPublic !== undefined ? isPublic : existingRequest.isPublic,
        status: status || existingRequest.status,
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

    return NextResponse.json(updatedRequest)
  } catch (error) {
    console.error('Error updating request:', error)
    return NextResponse.json(
      { error: 'Talep güncellenirken bir hata oluştu' },
      { status: 500 }
    )
  }
}, {
  customRateLimit: {
    maxRequests: 10, // Stricter for update operations
    windowMs: 60 * 60 * 1000, // 1 hour
  },
})

// DELETE - Talebi sil
export const DELETE = withDDoSProtection<{ params: { id: string } }>(async function DELETE(
  request: NextRequest,
  context
) {
  const { params } = context!
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Bu işlem için giriş yapmalısınız' },
        { status: 401 }
      )
    }

    const existingRequest = await prisma.recommendationRequest.findUnique({
      where: { id: params.id },
    })

    if (!existingRequest) {
      return NextResponse.json(
        { error: 'Talep bulunamadı' },
        { status: 404 }
      )
    }

    // Sadece talebi oluşturan kişi silebilir
    if (existingRequest.requesterId !== session.user.id) {
      return NextResponse.json(
        { error: 'Bu talebi silme yetkiniz yok' },
        { status: 403 }
      )
    }

    await prisma.recommendationRequest.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: 'Talep silindi' })
  } catch (error) {
    console.error('Error deleting request:', error)
    return NextResponse.json(
      { error: 'Talep silinirken bir hata oluştu' },
      { status: 500 }
    )
  }
}, {
  customRateLimit: {
    maxRequests: 10, // Stricter for delete operations
    windowMs: 60 * 60 * 1000, // 1 hour
  },
})

