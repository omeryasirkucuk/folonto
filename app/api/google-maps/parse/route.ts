import { NextRequest, NextResponse } from 'next/server'
import { parseGoogleMapsUrl, isGoogleMapsUrl } from '@/lib/google-maps-parser'

/**
 * API endpoint to parse Google Maps URLs and extract coordinates
 * This is needed because client-side fetch may have CORS issues
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { url } = body

    if (!url || typeof url !== 'string') {
      return NextResponse.json(
        { error: 'URL gereklidir' },
        { status: 400 }
      )
    }

    // Validate if it's a Google Maps URL
    if (!isGoogleMapsUrl(url)) {
      return NextResponse.json(
        { error: 'Geçerli bir Google Maps linki giriniz' },
        { status: 400 }
      )
    }

    // Parse the URL
    const coords = await parseGoogleMapsUrl(url)

    if (!coords) {
      return NextResponse.json(
        { error: 'Linkten koordinatlar çıkarılamadı. Lütfen linkin doğru olduğundan emin olun.' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      latitude: coords.latitude,
      longitude: coords.longitude,
    })
  } catch (error: any) {
    console.error('Error parsing Google Maps URL:', error)
    return NextResponse.json(
      { error: 'Link işlenirken bir hata oluştu' },
      { status: 500 }
    )
  }
}

