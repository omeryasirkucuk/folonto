/**
 * Parse Google Maps URL to extract latitude and longitude
 * Supports various Google Maps URL formats including short links
 */
export async function parseGoogleMapsUrl(url: string): Promise<{ latitude: number; longitude: number } | null> {
  if (!url) return null

  try {
    // Remove whitespace
    url = url.trim()

    // Helper function to extract precise coordinates from URL
    const extractPreciseCoords = (urlStr: string): { latitude: number; longitude: number } | null => {
      // PRIORITY 1: !3d...!4d... format - Most precise (actual place coordinates)
      const dataMatch = urlStr.match(/!3d(-?\d+\.?\d*)!4d(-?\d+\.?\d*)/)
      if (dataMatch) {
        return {
          latitude: parseFloat(dataMatch[1]),
          longitude: parseFloat(dataMatch[2]),
        }
      }

      // PRIORITY 2: ?q=lat,lng or &q=lat,lng format
      const qMatch = urlStr.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/)
      if (qMatch) {
        return {
          latitude: parseFloat(qMatch[1]),
          longitude: parseFloat(qMatch[2]),
        }
      }

      // PRIORITY 3: query=lat,lng format
      const queryMatch = urlStr.match(/[?&]query=(-?\d+\.?\d*),(-?\d+\.?\d*)/)
      if (queryMatch) {
        return {
          latitude: parseFloat(queryMatch[1]),
          longitude: parseFloat(queryMatch[2]),
        }
      }

      // PRIORITY 4: ll=lat,lng format
      const llMatch = urlStr.match(/[?&]ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/)
      if (llMatch) {
        return {
          latitude: parseFloat(llMatch[1]),
          longitude: parseFloat(llMatch[2]),
        }
      }

      // PRIORITY 5 (LAST): @lat,lng format - This is map view center, less precise
      const placeMatch = urlStr.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/)
      if (placeMatch) {
        return {
          latitude: parseFloat(placeMatch[1]),
          longitude: parseFloat(placeMatch[2]),
        }
      }

      return null
    }

    // Try to extract from the URL directly first
    const directCoords = extractPreciseCoords(url)
    if (directCoords) {
      return directCoords
    }

    // Short links (goo.gl/maps or maps.app.goo.gl)
    // These need to be resolved to get the actual coordinates
    if (/(goo\.gl\/maps|maps\.app\.goo\.gl)/i.test(url)) {
      try {
        // Follow redirect to get actual URL
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout for short links
        
        const response = await fetch(url, {
          method: 'GET',
          redirect: 'follow',
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          },
        })
        
        clearTimeout(timeoutId)
        const finalUrl = response.url
        
        console.log('Resolved short link to:', finalUrl)
        
        // Use the same extraction logic with priority
        const coords = extractPreciseCoords(finalUrl)
        if (coords) {
          return coords
        }
      } catch (fetchError: any) {
        // If redirect fails or times out, return null (will be handled by UI)
        if (fetchError.name === 'AbortError') {
          console.warn('Short link resolution timed out')
        } else {
          console.warn('Could not resolve short link:', fetchError)
        }
        return null
      }
    }

    return null
  } catch (error) {
    console.error('Error parsing Google Maps URL:', error)
    return null
  }
}

/**
 * Validate if URL is a Google Maps URL
 * Supports:
 * - maps.google.com
 * - google.com/maps
 * - goo.gl/maps (short links)
 * - maps.app.goo.gl (new short links)
 */
export function isGoogleMapsUrl(url: string): boolean {
  if (!url) return false
  return /(maps\.google\.|google\.com\/maps|goo\.gl\/maps|maps\.app\.goo\.gl)/i.test(url)
}

/**
 * Generate Google Maps URL from coordinates
 */
export function generateGoogleMapsUrl(latitude: number, longitude: number): string {
  return `https://www.google.com/maps?q=${latitude},${longitude}`
}

