import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, value, code } = body

    if (!type || !value || !code) {
      return NextResponse.json(
        { error: 'Type, value ve code gereklidir' },
        { status: 400 }
      )
    }

    // Doğrulama kodunu bul
    const verificationCode = await prisma.verificationCode.findFirst({
      where: {
        type,
        value,
        code,
        verified: false,
        expiresAt: {
          gt: new Date(), // Süresi dolmamış
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    if (!verificationCode) {
      return NextResponse.json(
        { error: 'Geçersiz veya süresi dolmuş kod' },
        { status: 400 }
      )
    }

    // Kodu doğrula olarak işaretle
    await prisma.verificationCode.update({
      where: { id: verificationCode.id },
      data: { verified: true },
    })

    return NextResponse.json({
      success: true,
      message: 'Doğrulama başarılı',
    })
  } catch (error) {
    console.error('Verification verify error:', error)
    return NextResponse.json(
      { error: 'Doğrulama sırasında bir hata oluştu' },
      { status: 500 }
    )
  }
}

