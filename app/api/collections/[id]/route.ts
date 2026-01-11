import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'

// GET: Get collection details
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions)
    // Allow public access if collection is public, otherwise require auth and ownership

    try {
        const collection = await prisma.collection.findUnique({
            where: { id: params.id },
            include: {
                user: { select: { id: true, name: true, image: true } },
                items: {
                    include: {
                        recommendation: {
                            select: {
                                id: true,
                                title: true,
                                price: true,
                                images: true,
                                categoryRef: { select: { name: true } },
                                user: { select: { name: true, score: true } }
                            }
                        }
                    },
                    orderBy: { createdAt: 'desc' }
                },
            },
        })

        if (!collection) {
            return NextResponse.json({ error: 'Koleksiyon bulunamadı' }, { status: 404 })
        }

        const isOwner = session?.user?.id === collection.userId
        if (!collection.isPublic && !isOwner) {
            return NextResponse.json({ error: 'Bu koleksiyon gizli' }, { status: 403 })
        }

        return NextResponse.json({ collection })
    } catch (error) {
        console.error('Collection detail error:', error)
        return NextResponse.json({ error: 'Hata oluştu' }, { status: 500 })
    }
}

// DELETE: Delete collection
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const collection = await prisma.collection.findUnique({
            where: { id: params.id },
        })

        if (!collection) {
            return NextResponse.json({ error: 'Koleksiyon bulunamadı' }, { status: 404 })
        }

        if (collection.userId !== session.user.id) {
            return NextResponse.json({ error: 'Yetkiniz yok' }, { status: 403 })
        }

        await prisma.collection.delete({
            where: { id: params.id },
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Delete collection error:', error)
        return NextResponse.json({ error: 'Silinemedi' }, { status: 500 })
    }
}
