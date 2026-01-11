import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function fixCategoryOrders() {
  try {
    // Get all active categories ordered by current order
    const activeCategories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    })

    // Get all inactive categories
    const inactiveCategories = await prisma.category.findMany({
      where: { isActive: false },
      orderBy: { order: 'asc' },
    })

    // Fix active categories: assign sequential orders starting from 1
    for (let i = 0; i < activeCategories.length; i++) {
      const newOrder = i + 1
      if (activeCategories[i].order !== newOrder) {
        await prisma.category.update({
          where: { id: activeCategories[i].id },
          data: { order: newOrder },
        })
        console.log(`Updated ${activeCategories[i].name} to order ${newOrder}`)
      }
    }

    // Fix inactive categories: assign sequential orders starting from a high number (1000+)
    const startOrderForInactive = 1000
    for (let i = 0; i < inactiveCategories.length; i++) {
      const newOrder = startOrderForInactive + i
      if (inactiveCategories[i].order !== newOrder) {
        await prisma.category.update({
          where: { id: inactiveCategories[i].id },
          data: { order: newOrder },
        })
        console.log(`Updated inactive ${inactiveCategories[i].name} to order ${newOrder}`)
      }
    }

    console.log('Category orders fixed successfully!')
  } catch (error) {
    console.error('Error fixing category orders:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

fixCategoryOrders()
