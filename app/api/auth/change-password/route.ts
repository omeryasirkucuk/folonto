import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { comparePassword, hashPassword, validatePasswordStrength, isCommonPassword } from '@/lib/password'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'

export const POST = withDDoSProtection(async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Giriş yapmalısınız' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { currentPassword, newPassword } = body

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: 'Mevcut şifre ve yeni şifre gereklidir' },
        { status: 400 }
      )
    }

    // Validate new password strength
    const passwordValidation = validatePasswordStrength(newPassword)
    if (!passwordValidation.isValid) {
      return NextResponse.json(
        { 
          error: 'Yeni şifre gereksinimleri karşılamıyor',
          details: passwordValidation.errors 
        },
        { status: 400 }
      )
    }

    // Check for common passwords
    if (isCommonPassword(newPassword)) {
      return NextResponse.json(
        { error: 'Bu şifre çok yaygın kullanılıyor. Lütfen daha güvenli bir şifre seçin.' },
        { status: 400 }
      )
    }

    // Get user with password
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, password: true },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Kullanıcı bulunamadı' },
        { status: 404 }
      )
    }

    // Check if user has a password (Google OAuth users might not have one)
    if (!user.password) {
      return NextResponse.json(
        { error: 'Bu hesap için şifre değiştirme özelliği kullanılamaz. Google ile giriş yaptıysanız, şifreniz yoktur.' },
        { status: 400 }
      )
    }

    // Verify current password using utility function
    const isPasswordValid = await comparePassword(currentPassword, user.password)

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Mevcut şifre yanlış' },
        { status: 401 }
      )
    }

    // Hash new password using utility function
    const hashedPassword = await hashPassword(newPassword)

    // Update password
    await prisma.user.update({
      where: { id: session.user.id },
      data: { password: hashedPassword },
    })

    return NextResponse.json({
      success: true,
      message: 'Şifre başarıyla güncellendi',
    })
  } catch (error) {
    console.error('Error changing password:', error)
    return NextResponse.json(
      { error: 'Şifre değiştirme sırasında bir hata oluştu' },
      { status: 500 }
    )
  }
})

