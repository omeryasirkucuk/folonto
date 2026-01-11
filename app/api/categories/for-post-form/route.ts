import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'

// GET: Get categories for post form (only showInPostForm = true)
export const GET = withDDoSProtection(async function GET(request: NextRequest) {
  try {
    const categories = await prisma.category.findMany({
      where: {
        isActive: true,
        showInPostForm: true,
      },
      include: {
        subcategories: {
          where: { isActive: true },
          include: {
            childSubcategories: {
              where: { isActive: true },
              orderBy: { order: 'asc' },
            },
          },
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { order: 'asc' },
    })

    // Helper function to decode HTML entities (server-side safe)
    // Recursively decode until no more entities found
    const decodeHtmlEntities = (text: string): string => {
      if (!text) return text
      let decoded = text
      let previous = ''
      let iterations = 0
      const maxIterations = 10 // Prevent infinite loops
      
      // Keep decoding until no more changes (handles multiple encodings)
      while (decoded !== previous && iterations < maxIterations) {
        previous = decoded
        iterations++
        // Order matters: decode double-encoded first, then single-encoded
        decoded = decoded
          .replace(/&amp;amp;/g, '&')
          .replace(/&amp;lt;/g, '<')
          .replace(/&amp;gt;/g, '>')
          .replace(/&amp;quot;/g, '"')
          .replace(/&amp;#39;/g, "'")
          .replace(/&amp;#x27;/g, "'")
          .replace(/&amp;nbsp;/g, ' ')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/&#x27;/g, "'")
          .replace(/&nbsp;/g, ' ')
      }
      return decoded
    }

    return NextResponse.json({
      categories: categories.map(cat => ({
        id: cat.slug,
        name: decodeHtmlEntities(cat.name),
        icon: cat.icon || '📁',
        subcategories: cat.subcategories.map(sub => ({
          id: sub.id, // Use actual ID, not slug
          slug: sub.slug,
          name: decodeHtmlEntities(sub.name),
          parentSubcategoryId: sub.parentSubcategoryId,
          childSubcategories: sub.childSubcategories.map(child => ({
            id: child.id, // Use actual ID, not slug
            slug: child.slug,
            name: decodeHtmlEntities(child.name),
          })),
        })),
      })),
    })
  } catch (error) {
    console.error('Error fetching post form categories:', error)
    return NextResponse.json(
      { error: 'Kategoriler yüklenirken bir hata oluştu' },
      { status: 500 }
    )
  }
}, {
  customRateLimit: {
    maxRequests: 30,
    windowMs: 60 * 1000, // 1 minute
  },
})
