import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/authOptions'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { phone } = body

    if (!phone || !phone.trim()) {
      return NextResponse.json(
        { error: 'Telefon numarası gereklidir' },
        { status: 400 }
      )
    }

    // Telefon numarasını güncelle ve doğrula
    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        phone: phone.trim(),
        phoneVerified: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Telefon numarası doğrulandı',
      user: {
        id: user.id,
        phone: user.phone,
        phoneVerified: user.phoneVerified,
      },
    })
  } catch (error) {
    console.error('Update phone error:', error)
    return NextResponse.json(
      { error: 'Telefon numarası güncellenemedi' },
      { status: 500 }
    )
  }
}

