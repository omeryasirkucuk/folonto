import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'
import { sanitizeInput } from '@/lib/api-helpers'

// GET: Fetch single recommendation
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const recommendation = await prisma.recommendation.findUnique({
      where: { id: params.id },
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
    })

    if (!recommendation) {
      return NextResponse.json(
        { error: 'Öneri bulunamadı' },
        { status: 404 }
      )
    }

    // Minimize response - only return necessary fields
    const minimizedRecommendation = {
      id: recommendation.id,
      title: recommendation.title,
      description: recommendation.description,
      isPaid: recommendation.isPaid,
      price: recommendation.price,
      city: recommendation.city,
      district: recommendation.district,
      category: recommendation.category,
      subcategory: recommendation.subcategory,
      images: recommendation.images,
      sourceLink: recommendation.sourceLink,
      latitude: recommendation.latitude,
      longitude: recommendation.longitude,
      googleMapsLink: recommendation.googleMapsLink,
      status: recommendation.status,
      adminStatus: recommendation.adminStatus,
      createdAt: recommendation.createdAt,
      updatedAt: recommendation.updatedAt,
      user: recommendation.user, // User info already minimized via select
    }

    return NextResponse.json({ recommendation: minimizedRecommendation })
  } catch (error) {
    console.error('Error fetching recommendation:', error)
    return NextResponse.json(
      { error: 'Öneri yüklenirken bir hata oluştu' },
      { status: 500 }
    )
  }
}

// DELETE: Permanently delete recommendation
export const DELETE = withDDoSProtection<{ params: { id: string } }>(async function DELETE(
  request: NextRequest,
  context
) {
  const { params } = context!
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Bu işlem için giriş yapmalısınız' },
        { status: 401 }
      )
    }

    // Check if recommendation exists and belongs to user
    const recommendation = await prisma.recommendation.findUnique({
      where: { id: params.id },
    })

    if (!recommendation) {
      return NextResponse.json(
        { error: 'Öneri bulunamadı' },
        { status: 404 }
      )
    }

    if (recommendation.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Bu öneriyi silme yetkiniz yok' },
        { status: 403 }
      )
    }

    // Permanently delete the recommendation
    await prisma.recommendation.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting recommendation:', error)
    return NextResponse.json(
      { error: 'Öneri silinirken bir hata oluştu' },
      { status: 500 }
    )
  }
}, {
  customRateLimit: {
    maxRequests: 10, // Stricter for delete operations
    windowMs: 60 * 60 * 1000, // 1 hour
  },
})

// PATCH: Update recommendation
export const PATCH = withDDoSProtection<{ params: { id: string } }>(async function PATCH(
  request: NextRequest,
  context
) {
  const { params } = context!
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Bu işlem için giriş yapmalısınız' },
        { status: 401 }
      )
    }

    // Check if recommendation exists and belongs to user
    const existingRecommendation = await prisma.recommendation.findUnique({
      where: { id: params.id },
    })

    if (!existingRecommendation) {
      return NextResponse.json(
        { error: 'Öneri bulunamadı' },
        { status: 404 }
      )
    }

    if (existingRecommendation.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Bu öneriyi düzenleme yetkiniz yok' },
        { status: 403 }
      )
    }

    // Check if user is trying to activate a recommendation that was rejected by admin
    const body = await request.json()
    const sanitizedBody = sanitizeInput(body)
    const {
      title,
      description,
      category,
      subcategory,
      city,
      district,
      images,
      isPaid,
      price,
      sourceLink,
      status,
      latitude,
      longitude,
      googleMapsLink,
    } = sanitizedBody

    // If user is trying to activate a recommendation that was rejected by admin
    if (status === 'active' && existingRecommendation.adminStatus === 'rejected') {
      return NextResponse.json(
        { 
          error: 'Bu öneri admin tarafından pasife çekilmiştir. Tekrar yayına almak için admin onayı gereklidir.',
          adminReason: existingRecommendation.adminReason,
        },
        { status: 403 }
      )
    }

    const updateData: any = {}

    if (title !== undefined) updateData.title = title
    if (description !== undefined) updateData.description = description
    if (category !== undefined) updateData.category = category
    if (subcategory !== undefined) updateData.subcategory = subcategory
    if (city !== undefined) updateData.city = city
    if (district !== undefined) updateData.district = district
    if (images !== undefined) updateData.images = images
    if (isPaid !== undefined) updateData.isPaid = isPaid
    if (price !== undefined) updateData.price = price
    if (sourceLink !== undefined) updateData.sourceLink = sourceLink
    if (status !== undefined) updateData.status = status
    if (latitude !== undefined) updateData.latitude = category === 'places' ? latitude : null
    if (longitude !== undefined) updateData.longitude = category === 'places' ? longitude : null
    if (googleMapsLink !== undefined) updateData.googleMapsLink = category === 'places' ? googleMapsLink : null

    const recommendation = await prisma.recommendation.update({
      where: { id: params.id },
      data: updateData,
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
    })

    // If recommendation was previously rejected by admin and is being edited, notify all admins
    if (existingRecommendation.adminStatus === 'rejected') {
      try {
        const admins = await prisma.user.findMany({
          where: { isAdmin: true },
          select: { id: true },
        })

        // Create notifications for all admins
        await Promise.all(
          admins.map(admin =>
            prisma.notification.create({
              data: {
                userId: admin.id,
                type: 'recommendation_edited',
                title: 'Öneri Düzenlendi',
                message: `"${recommendation.title}" başlıklı öneri ${recommendation.user.name} tarafından düzenlendi. Öneri şu anda pasif durumda ve onayınızı bekliyor.`,
                link: `/listing/${recommendation.id}`,
              },
            })
          )
        )
      } catch (notificationError) {
        // Log error but don't fail the request
        console.error('Error creating admin notifications:', notificationError)
      }
    }

    // Minimize response
    const minimizedRecommendation = {
      id: recommendation.id,
      title: recommendation.title,
      description: recommendation.description,
      isPaid: recommendation.isPaid,
      price: recommendation.price,
      city: recommendation.city,
      district: recommendation.district,
      category: recommendation.category,
      subcategory: recommendation.subcategory,
      images: recommendation.images,
      sourceLink: recommendation.sourceLink,
      latitude: recommendation.latitude,
      longitude: recommendation.longitude,
      googleMapsLink: recommendation.googleMapsLink,
      status: recommendation.status,
      createdAt: recommendation.createdAt,
      updatedAt: recommendation.updatedAt,
      user: recommendation.user,
    }

    return NextResponse.json({
      success: true,
      recommendation: minimizedRecommendation,
    })
  } catch (error) {
    console.error('Error updating recommendation:', error)
    return NextResponse.json(
      { error: 'Öneri güncellenirken bir hata oluştu' },
      { status: 500 }
    )
  }
}, {
  customRateLimit: {
    maxRequests: 10, // Stricter for update operations
    windowMs: 60 * 60 * 1000, // 1 hour
  },
})

