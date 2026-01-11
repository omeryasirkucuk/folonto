import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'

// GET: List my collections
export async function GET(request: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const collections = await prisma.collection.findMany({
            where: {
                userId: session.user.id,
            },
            include: {
                _count: {
                    select: { items: true },
                },
                items: {
                    take: 1, // Preview image
                    include: {
                        recommendation: {
                            select: { images: true }
                        }
                    }
                }
            },
            orderBy: {
                updatedAt: 'desc',
            },
        })

        return NextResponse.json({ collections })
    } catch (error) {
        console.error('Collections error:', error)
        return NextResponse.json({ error: 'Koleksiyonlar alınamadı' }, { status: 500 })
    }
}

// POST: Create collection
export async function POST(request: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const { name, isPublic } = await request.json()

        if (!name || !name.trim()) {
            return NextResponse.json({ error: 'İsim gereklidir' }, { status: 400 })
        }

        const collection = await prisma.collection.create({
            data: {
                name: name.trim(),
                isPublic: isPublic ?? true,
                userId: session.user.id,
            },
        })

        return NextResponse.json({ collection })
    } catch (error) {
        console.error('Create collection error:', error)
        return NextResponse.json({ error: 'Koleksiyon oluşturulamadı' }, { status: 500 })
    }
}
