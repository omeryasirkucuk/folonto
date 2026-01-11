import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'
import { hashPassword, validatePasswordStrength, isCommonPassword } from '@/lib/password'
import { sanitizeInput } from '@/lib/api-helpers'

export const POST = withDDoSProtection(async function POST(request: NextRequest) {
  try {
    let body
    try {
      body = await request.json()
    } catch (parseError) {
      console.error('Request body parse error:', parseError)
      return NextResponse.json(
        { error: 'Geçersiz istek formatı' },
        { status: 400 }
      )
    }

    const sanitizedBody = sanitizeInput(body)
    const { name, email, phone, password, image } = sanitizedBody

    // Validation
    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: 'Ad Soyad gereklidir' },
        { status: 400 }
      )
    }

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email ve şifre gereklidir' },
        { status: 400 }
      )
    }

    if (!phone || !phone.trim()) {
      return NextResponse.json(
        { error: 'Telefon numarası gereklidir' },
        { status: 400 }
      )
    }

    // Validate password strength
    const passwordValidation = validatePasswordStrength(password)
    if (!passwordValidation.isValid) {
      return NextResponse.json(
        { 
          error: 'Şifre gereksinimleri karşılamıyor',
          details: passwordValidation.errors 
        },
        { status: 400 }
      )
    }

    // Check for common passwords
    if (isCommonPassword(password)) {
      return NextResponse.json(
        { error: 'Bu şifre çok yaygın kullanılıyor. Lütfen daha güvenli bir şifre seçin.' },
        { status: 400 }
      )
    }

    // Check if user already exists
    let existingUser
    try {
      existingUser = await prisma.user.findUnique({
        where: { email },
      })
    } catch (dbError: any) {
      console.error('Database query error:', dbError)
      return NextResponse.json(
        { error: 'Veritabanı bağlantı hatası. Lütfen tekrar deneyin.' },
        { status: 500 }
      )
    }

    if (existingUser) {
      return NextResponse.json(
        { error: 'Bu email adresi zaten kullanılıyor' },
        { status: 400 }
      )
    }

    // Hash password using utility function
    let hashedPassword
    try {
      hashedPassword = await hashPassword(password)
    } catch (hashError: any) {
      console.error('Password hash error:', hashError)
      return NextResponse.json(
        { error: 'Şifre işleme hatası. Lütfen tekrar deneyin.' },
        { status: 500 }
      )
    }

    // Telefon doğrulama pasif - kontrol edilmiyor

    // Create user
    let user
    try {
      user = await prisma.user.create({
        data: {
          email,
          name: name.trim(),
          phone: phone.trim(),
          password: hashedPassword,
          image: image || null, // Profil fotoğrafı (opsiyonel)
          emailVerified: new Date(), // Email doğrulama pasif, otomatik doğrulanmış sayılıyor
          phoneVerified: phone.trim() ? new Date() : null, // Telefon doğrulama pasif, telefon varsa otomatik doğrulanmış sayılıyor
        },
      })
    } catch (createError: any) {
      console.error('User creation error:', createError)
      console.error('Error code:', createError.code)
      console.error('Error meta:', createError.meta)
      
      // Handle Prisma specific errors
      if (createError.code === 'P2002') {
        return NextResponse.json(
          { error: 'Bu email adresi zaten kullanılıyor' },
          { status: 400 }
        )
      }
      
      return NextResponse.json(
        { error: 'Kullanıcı oluşturulamadı. Lütfen tekrar deneyin.' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        message: 'Kullanıcı başarıyla oluşturuldu',
        user: {
          id: user.id,
          name: user.name,
          // Email removed from response for security
        },
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('Registration error:', error)
    console.error('Error stack:', error.stack)
    console.error('Error details:', JSON.stringify(error, null, 2))
    
    // Only return user-friendly error messages
    let errorMessage = 'Kayıt işlemi sırasında bir hata oluştu'
    
    // Check for Prisma specific errors (user-friendly messages only)
    if (error.code === 'P2002') {
      errorMessage = 'Bu email adresi zaten kullanılıyor'
    } else if (error.code === 'P2003') {
      errorMessage = 'Geçersiz veri'
    }
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}, {
  customRateLimit: {
    maxRequests: 3, // Very strict for registration
    windowMs: 15 * 60 * 1000, // 15 minutes
  },
})

