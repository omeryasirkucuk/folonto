import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'

// GET: Get category and subcategory counts
export const GET = withDDoSProtection(async function GET(request: NextRequest) {
  try {
    // Get all active categories with their subcategories from database
    const dbCategories = await prisma.category.findMany({
      where: { isActive: true },
      include: {
        subcategories: {
          where: { isActive: true },
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { order: 'asc' },
    })

    // Get counts for each category and subcategory
    const categoriesWithCounts = await Promise.all(
      dbCategories.map(async (category) => {
        // Get category count (both from categoryId and legacy category field)
        const categoryCount = await prisma.recommendation.count({
          where: {
            AND: [
              {
                OR: [
                  { categoryId: category.id },
                  { category: category.slug },
                ],
              },
              {
                status: 'active',
              },
              {
                OR: [
                  { adminStatus: null },
                  { adminStatus: { not: 'rejected' } },
                ],
              },
            ],
          },
        })

        // Get subcategory counts
        const subcategoriesWithCounts = await Promise.all(
          category.subcategories.map(async (sub) => {
            const subCount = await prisma.recommendation.count({
              where: {
                AND: [
                  {
                    OR: [
                      { subcategoryId: sub.id },
                      { subcategory: sub.slug },
                    ],
                  },
                  {
                    status: 'active',
                  },
                  {
                    OR: [
                      { adminStatus: null },
                      { adminStatus: { not: 'rejected' } },
                    ],
                  },
                ],
              },
            })
            return {
              id: sub.slug,
              name: sub.name,
              count: subCount,
            }
          })
        )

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

        return {
          id: category.slug,
          name: decodeHtmlEntities(category.name),
          icon: category.icon || '📁',
          count: categoryCount,
          subcategories: subcategoriesWithCounts.map((sub: any) => ({
            ...sub,
            name: decodeHtmlEntities(sub.name),
          })),
        }
      })
    )

    return NextResponse.json({ categories: categoriesWithCounts })
  } catch (error) {
    console.error('Error fetching category counts:', error)
    return NextResponse.json(
      { error: 'Kategori sayıları yüklenirken bir hata oluştu' },
      { status: 500 }
    )
  }
}, {
  customRateLimit: {
    maxRequests: 100, // Increased limit for category counts (used frequently)
    windowMs: 60 * 1000, // 1 minute
  },
})

