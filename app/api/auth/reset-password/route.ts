import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
    try {
        const { token, password } = await request.json()

        if (!token || !password) {
            return NextResponse.json({ error: 'Token ve şifre gereklidir' }, { status: 400 })
        }

        if (password.length < 6) {
            return NextResponse.json({ error: 'Şifre en az 6 karakter olmalıdır' }, { status: 400 })
        }

        // Find token
        const verificationToken = await prisma.verificationToken.findUnique({
            where: { token },
        })

        if (!verificationToken) {
            return NextResponse.json({ error: 'Geçersiz veya süresi dolmuş token' }, { status: 400 })
        }

        // Check expiration
        if (verificationToken.expires < new Date()) {
            // Delete expired token
            await prisma.verificationToken.delete({ where: { token } })
            return NextResponse.json({ error: 'Token süresi dolmuş' }, { status: 400 })
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(password, 10)

        // Update user password
        await prisma.user.update({
            where: { email: verificationToken.identifier },
            data: { password: hashedPassword },
        })

        // Delete used token
        await prisma.verificationToken.delete({ where: { token } })

        return NextResponse.json({ success: true, message: 'Şifreniz başarıyla güncellendi' })
    } catch (error) {
        console.error('Reset password error:', error)
        return NextResponse.json({ error: 'Bir hata oluştu' }, { status: 500 })
    }
}
