import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'
import { sanitizeInput } from '@/lib/api-helpers'

// GET: Get notification settings
export const GET = withDDoSProtection(async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Giriş yapmalısınız' },
        { status: 401 }
      )
    }

    const userId = session.user.id

    let settings = await prisma.notificationSettings.findUnique({
      where: { userId },
    })

    // If no settings exist, create default ones
    if (!settings) {
      settings = await prisma.notificationSettings.create({
        data: {
          userId,
          emailNotifications: true,
          pushNotifications: true,
          smsNotifications: false,
          marketingEmails: false,
        },
      })
    }

    return NextResponse.json({
      emailNotifications: settings.emailNotifications,
      pushNotifications: settings.pushNotifications,
      smsNotifications: settings.smsNotifications,
      marketingEmails: settings.marketingEmails,
    })
  } catch (error) {
    console.error('Error fetching notification settings:', error)
    return NextResponse.json(
      { error: 'Bildirim ayarları yüklenirken bir hata oluştu' },
      { status: 500 }
    )
  }
})

// PATCH: Update notification settings
export const PATCH = withDDoSProtection(async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user?.id) {
      return NextResponse.json(
        { error: 'Giriş yapmalısınız' },
        { status: 401 }
      )
    }

    const userId = session.user.id
    const body = await request.json()
    const sanitizedBody = sanitizeInput(body)
    const {
      emailNotifications,
      pushNotifications,
      smsNotifications,
      marketingEmails,
    } = sanitizedBody

    // Upsert notification settings
    const settings = await prisma.notificationSettings.upsert({
      where: { userId },
      update: {
        emailNotifications: emailNotifications ?? undefined,
        pushNotifications: pushNotifications ?? undefined,
        smsNotifications: smsNotifications ?? undefined,
        marketingEmails: marketingEmails ?? undefined,
      },
      create: {
        userId,
        emailNotifications: emailNotifications ?? true,
        pushNotifications: pushNotifications ?? true,
        smsNotifications: smsNotifications ?? false,
        marketingEmails: marketingEmails ?? false,
      },
    })

    return NextResponse.json({
      success: true,
      settings: {
        emailNotifications: settings.emailNotifications,
        pushNotifications: settings.pushNotifications,
        smsNotifications: settings.smsNotifications,
        marketingEmails: settings.marketingEmails,
      },
    })
  } catch (error) {
    console.error('Error updating notification settings:', error)
    return NextResponse.json(
      { error: 'Bildirim ayarları güncellenirken bir hata oluştu' },
      { status: 500 }
    )
  }
}, {
  customRateLimit: {
    maxRequests: 10,
    windowMs: 60 * 1000, // 1 minute
  },
})

