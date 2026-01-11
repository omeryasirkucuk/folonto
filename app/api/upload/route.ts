import { NextRequest, NextResponse } from 'next/server'
import { uploadToS3 } from '@/lib/s3'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/authOptions'

export async function POST(request: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const formData = await request.formData()
        const file = formData.get('file') as File | null

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 })
        }

        // Convert File to Buffer
        const buffer = Buffer.from(await file.arrayBuffer())
        const url = await uploadToS3(buffer, file.name, file.type)

        return NextResponse.json({ url })
    } catch (error: any) {
        console.error('API Upload Route Error:', error)
        return NextResponse.json({
            error: 'Upload failed',
            details: error.message
        }, { status: 500 })
    }
}
