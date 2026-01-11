import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/authOptions'
import { withDDoSProtection } from '@/lib/api-ddos-wrapper'
import { sanitizeInput } from '@/lib/api-helpers'

// Helper function to check admin access
async function checkAdminAccess(session: any) {
  if (!session?.user?.id) {
    return { error: 'Giriş yapmalısınız', status: 401 }
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isAdmin: true },
  })

  if (!user?.isAdmin) {
    return { error: 'Bu işlem için admin yetkisi gereklidir', status: 403 }
  }

  return null
}

// Get all categories with subcategories (Admin only)
export const GET = withDDoSProtection(async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const adminCheck = await checkAdminAccess(session)
    if (adminCheck) {
      return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status })
    }

    const categories = await prisma.category.findMany({
      include: {
        subcategories: {
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { order: 'asc' },
    })

    return NextResponse.json({ categories })
  } catch (error) {
    console.error('Error fetching categories:', error)
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 })
  }
})

// Create or update category (Admin only)
export const POST = withDDoSProtection(async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const adminCheck = await checkAdminAccess(session)
    if (adminCheck) {
      return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status })
    }

    const body = await request.json()
    const sanitizedBody = sanitizeInput(body)
    const { id, slug, name, icon, order, isActive, showOnHomepage, showInPostForm, subcategories } = sanitizedBody

    if (!slug || !name) {
      return NextResponse.json({ error: 'Slug ve isim gerekli' }, { status: 400 })
    }

    let category
    if (id) {
      // Get current category to check old order and slug
      const currentCategory = await prisma.category.findUnique({
        where: { id },
        select: { order: true, isActive: true, slug: true },
      })
      
      if (!currentCategory) {
        return NextResponse.json({ error: 'Kategori bulunamadı' }, { status: 404 })
      }

      const oldOrder = currentCategory.order || 0
      const oldIsActive = currentCategory.isActive ?? true
      const oldSlug = currentCategory.slug
      const newOrder = order || 0
      const newIsActive = isActive !== undefined ? isActive : true

      // Check if slug is being changed and if new slug is already taken by another category
      // ONLY check if slug is actually different
      if (slug !== oldSlug) {
        const existingCategoryWithSlug = await prisma.category.findUnique({
          where: { slug },
        })

        if (existingCategoryWithSlug && existingCategoryWithSlug.id !== id) {
          return NextResponse.json({ error: 'Bu slug zaten kullanılıyor' }, { status: 400 })
        }
      }

      // If order is changing and another active category has the new order, swap them
      if (oldOrder !== newOrder && newOrder > 0 && newIsActive) {
        const categoryWithNewOrder = await prisma.category.findFirst({
          where: {
            order: newOrder,
            isActive: true,
            id: { not: id }, // Exclude current category
          },
        })

        if (categoryWithNewOrder) {
          // Swap orders: give the other category the old order
          await prisma.category.update({
            where: { id: categoryWithNewOrder.id },
            data: { order: oldOrder },
          })
        }
      }

      // If category is being deactivated, archive all recommendations in this category
      if (oldIsActive && !newIsActive) {
        // Get all subcategory IDs for this category
        const subcategories = await prisma.subcategory.findMany({
          where: { categoryId: id },
          select: { id: true },
        })
        const subcategoryIds = subcategories.map(s => s.id)

        // Archive all recommendations in this category and its subcategories
        await prisma.recommendation.updateMany({
          where: {
            OR: [
              { categoryId: id },
              { subcategoryId: { in: subcategoryIds } },
            ],
            status: { not: 'archived' }, // Only update if not already archived
          },
          data: {
            status: 'archived',
          },
        })
      }

      // Update existing category
      // Only include slug in update if it's actually changing
      const updateData: any = {
        name,
        icon,
        order: newOrder,
        isActive: newIsActive,
        showOnHomepage: showOnHomepage !== undefined ? showOnHomepage : true,
        showInPostForm: showInPostForm !== undefined ? showInPostForm : true,
      }
      
      // Only update slug if it's different (to avoid unnecessary unique constraint checks)
      if (slug !== oldSlug) {
        updateData.slug = slug
      }

      category = await prisma.category.update({
        where: { id },
        data: updateData,
        include: {
          subcategories: true,
        },
      })
    } else {
      // For new categories, check if slug is already taken
      const existingCategoryWithSlug = await prisma.category.findUnique({
        where: { slug },
      })

      if (existingCategoryWithSlug) {
        return NextResponse.json({ error: 'Bu slug zaten kullanılıyor' }, { status: 400 })
      }

      // For new categories, check if order is taken by an active category
      const newOrder = order || 0
      if (newOrder > 0) {
        const categoryWithOrder = await prisma.category.findFirst({
          where: { 
            order: newOrder,
            isActive: true,
          },
        })

        if (categoryWithOrder) {
          // Find the highest order among active categories and add 1
          const maxOrderCategory = await prisma.category.findFirst({
            where: { isActive: true },
            orderBy: { order: 'desc' },
            select: { order: true },
          })
          const highestOrder = maxOrderCategory?.order || 0
          
          // Move the existing category to highestOrder + 1
          await prisma.category.update({
            where: { id: categoryWithOrder.id },
            data: { order: highestOrder + 1 },
          })
        }
      }

      // Create new category
      category = await prisma.category.create({
        data: {
          slug,
          name,
          icon,
          order: newOrder,
          isActive: isActive !== undefined ? isActive : true,
          showOnHomepage: showOnHomepage !== undefined ? showOnHomepage : true,
          showInPostForm: showInPostForm !== undefined ? showInPostForm : true,
        },
        include: {
          subcategories: true,
        },
      })
    }

    // Update subcategories if provided
    if (subcategories && Array.isArray(subcategories)) {
      // Delete subcategories that are not in the new list
      const existingSubcategoryIds = category.subcategories.map((s: any) => s.id)
      const newSubcategoryIds = subcategories
        .filter((s: any) => s.id)
        .map((s: any) => s.id)
      const toDelete = existingSubcategoryIds.filter((id: string) => !newSubcategoryIds.includes(id))

      if (toDelete.length > 0) {
        // Archive all recommendations in subcategories that are being deleted
        await prisma.recommendation.updateMany({
          where: {
            subcategoryId: { in: toDelete },
            status: { not: 'archived' }, // Only update if not already archived
          },
          data: {
            status: 'archived',
          },
        })

        await prisma.subcategory.deleteMany({
          where: {
            id: { in: toDelete },
            categoryId: category.id,
          },
        })
      }

      // Create or update subcategories
      for (const sub of subcategories) {
        if (sub.id) {
          // Get current subcategory to check if isActive is changing
          const currentSubcategory = await prisma.subcategory.findUnique({
            where: { id: sub.id },
            select: { isActive: true },
          })

          const oldSubIsActive = currentSubcategory?.isActive ?? true
          const newSubIsActive = sub.isActive !== undefined ? sub.isActive : true

          // If subcategory is being deactivated, archive all recommendations in this subcategory
          if (oldSubIsActive && !newSubIsActive) {
            await prisma.recommendation.updateMany({
              where: {
                subcategoryId: sub.id,
                status: { not: 'archived' }, // Only update if not already archived
              },
              data: {
                status: 'archived',
              },
            })
          }

          await prisma.subcategory.update({
            where: { id: sub.id },
            data: {
              slug: sub.slug,
              name: sub.name,
              order: sub.order || 0,
              isActive: newSubIsActive,
            },
          })
        } else {
          await prisma.subcategory.create({
            data: {
              slug: sub.slug,
              name: sub.name,
              order: sub.order || 0,
              isActive: sub.isActive !== undefined ? sub.isActive : true,
              categoryId: category.id,
            },
          })
        }
      }
    }

    const updatedCategory = await prisma.category.findUnique({
      where: { id: category.id },
      include: {
        subcategories: {
          orderBy: { order: 'asc' },
        },
      },
    })

    return NextResponse.json({ success: true, category: updatedCategory })
  } catch (error: any) {
    console.error('Error saving category:', error)
    console.error('Error details:', {
      code: error.code,
      meta: error.meta,
      message: error.message,
    })
    
    // Prisma unique constraint error
    if (error.code === 'P2002') {
      // Check which field caused the unique constraint violation
      const target = error.meta?.target
      if (Array.isArray(target) && target.includes('slug')) {
        // Only return slug error if we're actually trying to change the slug
        // If slug wasn't changed, this shouldn't happen, but handle it anyway
        return NextResponse.json({ error: 'Bu slug zaten kullanılıyor' }, { status: 400 })
      }
      if (Array.isArray(target) && target.includes('order')) {
        return NextResponse.json({ error: 'Bu sıra zaten kullanılıyor' }, { status: 400 })
      }
      return NextResponse.json({ error: 'Bu değer zaten kullanılıyor' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Kaydetme sırasında bir hata oluştu' }, { status: 500 })
  }
}, {
  customRateLimit: {
    maxRequests: 20,
    windowMs: 60 * 1000, // 1 minute
  },
})

// Delete category (Admin only)
export const DELETE = withDDoSProtection(async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const adminCheck = await checkAdminAccess(session)
    if (adminCheck) {
      return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status })
    }

    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get('categoryId')

    if (!categoryId) {
      return NextResponse.json({ error: 'Kategori ID gerekli' }, { status: 400 })
    }

    // Get all subcategory IDs for this category
    const subcategories = await prisma.subcategory.findMany({
      where: { categoryId },
      select: { id: true },
    })
    const subcategoryIds = subcategories.map(s => s.id)

    // Archive all recommendations in this category and its subcategories before deleting
    await prisma.recommendation.updateMany({
      where: {
        OR: [
          { categoryId },
          { subcategoryId: { in: subcategoryIds } },
        ],
        status: { not: 'archived' }, // Only update if not already archived
      },
      data: {
        status: 'archived',
      },
    })

    // Delete subcategories first (cascade will handle recommendations)
    if (subcategoryIds.length > 0) {
      await prisma.subcategory.deleteMany({
        where: { categoryId },
      })
    }

    // Now delete the category
    await prisma.category.delete({
      where: { id: categoryId },
    })

    return NextResponse.json({ success: true, message: 'Kategori silindi' })
  } catch (error) {
    console.error('Error deleting category:', error)
    return NextResponse.json({ error: 'Silme sırasında bir hata oluştu' }, { status: 500 })
  }
}, {
  customRateLimit: {
    maxRequests: 10,
    windowMs: 60 * 1000, // 1 minute
  },
})
