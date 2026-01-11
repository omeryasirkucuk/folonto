import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { v4 as uuidv4 } from 'uuid'
import { sendPasswordResetEmail } from '@/lib/email'

export async function POST(request: NextRequest) {
    try {
        const { email } = await request.json()

        if (!email) {
            return NextResponse.json({ error: 'Email adresi gereklidir' }, { status: 400 })
        }

        const user = await prisma.user.findUnique({
            where: { email },
        })

        if (!user) {
            // Security: Don't reveal if user exists
            return NextResponse.json({ success: true, message: 'Eğer bu email adresi kayıtlıysa, şifre sıfırlama bağlantısı gönderildi.' })
        }

        // Generate token
        const token = uuidv4()
        const expires = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

        // Save token
        // We use VerificationToken table with identifier=email
        await prisma.verificationToken.create({
            data: {
                identifier: email,
                token,
                expires,
            },
        })

        // Send email
        const emailResult = await sendPasswordResetEmail(email, token)

        if (!emailResult.success) {
            // If email fails, maybe we should delete the token or log error
            console.error('Failed to send reset email')
            return NextResponse.json({ error: 'Email gönderilemedi' }, { status: 500 })
        }

        return NextResponse.json({ success: true, message: 'Eğer bu email adresi kayıtlıysa, şifre sıfırlama bağlantısı gönderildi.' })
    } catch (error) {
        console.error('Forgot password error:', error)
        return NextResponse.json({ error: 'Bir hata oluştu' }, { status: 500 })
    }
}
