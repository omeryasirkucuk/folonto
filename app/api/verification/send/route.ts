import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendVerificationEmail } from '@/lib/email'
import { sendVerificationSMS } from '@/lib/sms'

// 6 haneli rastgele kod oluştur
function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, value } = body // type: 'email' or 'phone', value: email address or phone number

    if (!type || !value) {
      return NextResponse.json(
        { error: 'Type ve value gereklidir' },
        { status: 400 }
      )
    }

    if (type !== 'email' && type !== 'phone') {
      return NextResponse.json(
        { error: 'Type email veya phone olmalıdır' },
        { status: 400 }
      )
    }

    // Email formatı kontrolü
    if (type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return NextResponse.json(
        { error: 'Geçersiz email formatı' },
        { status: 400 }
      )
    }

    // Telefon formatı kontrolü (basit)
    if (type === 'phone' && !/^[0-9+\-\s()]+$/.test(value)) {
      return NextResponse.json(
        { error: 'Geçersiz telefon formatı' },
        { status: 400 }
      )
    }

    // Kod oluştur
    const code = generateVerificationCode()
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 dakika

    // Eski kodları sil (aynı type ve value için)
    await prisma.verificationCode.deleteMany({
      where: {
        type,
        value,
        verified: false,
      },
    })

    // Yeni kod kaydet
    await prisma.verificationCode.create({
      data: {
        type,
        value,
        code,
        expiresAt,
      },
    })

    // SMS veya Email gönder
    let sendResult
    if (type === 'email') {
      sendResult = await sendVerificationEmail(value, code)
    } else {
      sendResult = await sendVerificationSMS(value, code)
    }

    if (!sendResult.success) {
      // Kod gönderilemediyse kaydı sil
      await prisma.verificationCode.deleteMany({
        where: {
          type,
          value,
          code,
        },
      })
      return NextResponse.json(
        { error: sendResult.error || 'Kod gönderilemedi' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: type === 'email' 
        ? 'Doğrulama kodu email adresinize gönderildi'
        : 'Doğrulama kodu telefon numaranıza gönderildi',
    })
  } catch (error) {
    console.error('Verification send error:', error)
    return NextResponse.json(
      { error: 'Kod gönderilirken bir hata oluştu' },
      { status: 500 }
    )
  }
}

