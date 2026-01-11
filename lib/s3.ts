import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { v4 as uuidv4 } from 'uuid'

console.log('S3 Config Debug:', {
    region: 'eu-central-1',
    bucket: process.env.AWS_S3_BUCKET_NAME || 'folonto',
    hasAccessKey: !!process.env.AWS_ACCESS_KEY_ID,
    accessKeyPrefix: process.env.AWS_ACCESS_KEY_ID?.substring(0, 4),
    hasSecretKey: !!process.env.AWS_SECRET_ACCESS_KEY,
    secretKeyPrefix: process.env.AWS_SECRET_ACCESS_KEY?.substring(0, 4)
})

const s3Client = new S3Client({
    region: 'eu-central-1',
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    },
})

export async function uploadToS3(file: Buffer, fileName: string, contentType: string) {
    const extension = fileName.split('.').pop()
    const key = `uploads/${uuidv4()}.${extension}`
    const bucketName = process.env.AWS_S3_BUCKET_NAME || 'folonto'

    const command = new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: file,
        ContentType: contentType,
        // Note: ACLs are often disabled by default in new buckets.
        // If objects are private by default, you need a CloudFront distribution or Bucket Policy for public access.
        // Assuming bucket allows public read or specific policy.
    })

    try {
        await s3Client.send(command)
        // Construct the public URL
        // Format: https://{bucket}.s3.{region}.amazonaws.com/{key}
        return `https://folonto.s3.eu-central-1.amazonaws.com/${key}`
    } catch (error: any) {
        console.error('S3 Upload Logic Error:', {
            message: error.message,
            code: error.Code, // AWS specific error code
            requestId: error.RequestId,
            stack: error.stack
        })
        throw new Error(`S3 Upload Failed: ${error.message}`)
    }
}
