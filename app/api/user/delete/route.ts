import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'

export const DELETE = withDDoSProtection(async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Giriş yapmalısınız' },
        { status: 401 }
      )
    }

    const userId = session.user.id

    // Delete user (cascade will handle related records)
    // Prisma will automatically delete:
    // - Recommendations (onDelete: Cascade)
    // - Favorites (onDelete: Cascade)
    // - Purchases (onDelete: Cascade)
    // - ViewHistory (onDelete: Cascade)
    // - RequestsMade (onDelete: Cascade)
    // - CookieConsent (onDelete: Cascade)
    // - Accounts (onDelete: Cascade)
    // - Sessions (onDelete: Cascade)

    await prisma.user.delete({
      where: { id: userId },
    })

    return NextResponse.json({
      success: true,
      message: 'Hesap başarıyla silindi',
    })
  } catch (error) {
    console.error('Error deleting account:', error)
    return NextResponse.json(
      { error: 'Hesap silme sırasında bir hata oluştu' },
      { status: 500 }
    )
  }
}, {
  customRateLimit: {
    maxRequests: 3, // Very strict for account deletion
    windowMs: 60 * 60 * 1000, // 1 hour
  },
})

