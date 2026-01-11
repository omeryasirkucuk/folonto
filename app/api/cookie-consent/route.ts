import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/authOptions'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const consent = await prisma.cookieConsent.findUnique({
      where: { userId: session.user.id },
    })

    return NextResponse.json(consent || null)
  } catch (error) {
    console.error('Error fetching cookie consent:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { necessary, analytics, marketing } = body

    const consent = await prisma.cookieConsent.upsert({
      where: { userId: session.user.id },
      update: {
        necessary,
        analytics,
        marketing,
      },
      create: {
        userId: session.user.id,
        necessary: necessary ?? true,
        analytics: analytics ?? false,
        marketing: marketing ?? false,
      },
    })

    return NextResponse.json(consent)
  } catch (error) {
    console.error('Error saving cookie consent:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

