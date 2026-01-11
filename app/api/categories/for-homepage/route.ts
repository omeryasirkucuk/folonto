import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'

// GET: Get categories for homepage (only showOnHomepage = true)
export const GET = withDDoSProtection(async function GET(request: NextRequest) {
  try {
    const categories = await prisma.category.findMany({
      where: {
        isActive: true,
        showOnHomepage: true,
      },
      include: {
        subcategories: {
          where: { isActive: true },
          orderBy: { order: 'asc' },
        },
        _count: {
          select: {
            recommendations: {
              where: { 
                status: 'active',
                OR: [
                  { adminStatus: null },
                  { adminStatus: { not: 'rejected' } },
                ],
              },
            },
          },
        },
      },
      orderBy: { order: 'asc' },
    })

    // Helper function to decode HTML entities (recursive)
    const decodeHtmlEntities = (text: string): string => {
      if (!text) return text
      let decoded = text
      let previous = ''
      let iterations = 0
      const maxIterations = 10
      
      while (decoded !== previous && iterations < maxIterations) {
        previous = decoded
        iterations++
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
        count: cat._count.recommendations,
        subcategories: cat.subcategories.map(sub => ({
          id: sub.slug,
          name: decodeHtmlEntities(sub.name),
        })),
      })),
    })
  } catch (error) {
    console.error('Error fetching homepage categories:', error)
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
