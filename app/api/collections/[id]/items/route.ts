import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'

export async function POST(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const { recommendationId } = await request.json()

        if (!recommendationId) {
            return NextResponse.json({ error: 'Öneri ID gereklidir' }, { status: 400 })
        }

        const collection = await prisma.collection.findUnique({
            where: { id: params.id },
        })

        if (!collection) {
            return NextResponse.json({ error: 'Koleksiyon bulunamadı' }, { status: 404 })
        }

        if (collection.userId !== session.user.id) {
            return NextResponse.json({ error: 'Yetkiniz yok' }, { status: 403 })
        }

        // Check if item exists in collection
        const existing = await prisma.collectionItem.findUnique({
            where: {
                collectionId_recommendationId: {
                    collectionId: params.id,
                    recommendationId
                }
            }
        })

        if (existing) {
            return NextResponse.json({ message: 'Zaten koleksiyonda' })
        }

        await prisma.collectionItem.create({
            data: {
                collectionId: params.id,
                recommendationId,
            },
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Add item error:', error)
        return NextResponse.json({ error: 'Eklenemedi' }, { status: 500 })
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const { recommendationId } = await request.json()

        if (!recommendationId) {
            return NextResponse.json({ error: 'Öneri ID gereklidir' }, { status: 400 })
        }

        const collection = await prisma.collection.findUnique({
            where: { id: params.id },
        })

        if (!collection) {
            return NextResponse.json({ error: 'Koleksiyon bulunamadı' }, { status: 404 })
        }

        if (collection.userId !== session.user.id) {
            return NextResponse.json({ error: 'Yetkiniz yok' }, { status: 403 })
        }

        await prisma.collectionItem.delete({
            where: {
                collectionId_recommendationId: {
                    collectionId: params.id,
                    recommendationId
                }
            }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Remove item error:', error)
        return NextResponse.json({ error: 'Silinemedi' }, { status: 500 })
    }
}
