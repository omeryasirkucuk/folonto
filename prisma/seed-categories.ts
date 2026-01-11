import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Kategoriler seed ediliyor...')

  // Categories with subcategories
  const categoriesData = [
    {
      slug: 'products',
      name: 'Ürünler',
      icon: '🛍️',
      order: 1,
      subcategories: [
        { slug: 'electronics', name: 'Elektronik', order: 1 },
        { slug: 'clothing', name: 'Giyim & Aksesuar', order: 2 },
        { slug: 'home-living', name: 'Ev & Yaşam', order: 3 },
        { slug: 'cosmetics', name: 'Kozmetik', order: 4 },
        { slug: 'sports', name: 'Spor & Outdoor', order: 5 },
      ],
    },
    {
      slug: 'books-media',
      name: 'Kitap & Medya',
      icon: '📚',
      order: 2,
      subcategories: [
        { slug: 'books', name: 'Kitaplar', order: 1 },
        { slug: 'movies-shows', name: 'Film & Dizi', order: 2 },
        { slug: 'music', name: 'Müzik', order: 3 },
        { slug: 'podcast', name: 'Podcast', order: 4 },
      ],
    },
    {
      slug: 'services',
      name: 'Hizmetler',
      icon: '🔧',
      order: 3,
      subcategories: [
        { slug: 'education', name: 'Eğitim', order: 1 },
        { slug: 'health-fitness', name: 'Sağlık & Fitness', order: 2 },
        { slug: 'software-tech', name: 'Yazılım & Teknoloji', order: 3 },
        { slug: 'consulting', name: 'Danışmanlık', order: 4 },
        { slug: 'entertainment', name: 'Eğlence', order: 5 },
      ],
    },
    {
      slug: 'places',
      name: 'Mekan',
      icon: '📍',
      order: 4,
      subcategories: [
        { slug: 'restaurants', name: 'Restoran & Kafe', order: 1 },
        { slug: 'vacation', name: 'Tatil Yerleri', order: 2 },
        { slug: 'events', name: 'Etkinlikler', order: 3 },
        { slug: 'stores', name: 'Mağazalar', order: 4 },
        { slug: 'hotels', name: 'Oteller', order: 5 },
      ],
    },
    {
      slug: 'listing-recommendations',
      name: 'İlan Önerileri',
      icon: '🚗',
      order: 5,
      subcategories: [
        { slug: 'vehicle-listings', name: 'Araç İlanları', order: 1 },
        { slug: 'real-estate-listings', name: 'Emlak İlanları', order: 2 },
        { slug: 'job-listings', name: 'İş İlanları', order: 3 },
        { slug: 'other-listings', name: 'Diğer İlanlar', order: 4 },
      ],
    },
    {
      slug: 'other',
      name: 'Diğer',
      icon: '💡',
      order: 6,
      subcategories: [],
    },
  ]

  for (const catData of categoriesData) {
    const { subcategories, ...categoryData } = catData

    // Create or update category
    const category = await prisma.category.upsert({
      where: { slug: catData.slug },
      update: {
        name: categoryData.name,
        icon: categoryData.icon,
        order: categoryData.order,
      },
      create: categoryData,
    })

    console.log(`✅ Kategori: ${category.name}`)

    // Create or update subcategories
    for (const subData of subcategories) {
      await prisma.subcategory.upsert({
        where: {
          categoryId_slug: {
            categoryId: category.id,
            slug: subData.slug,
          },
        },
        update: {
          name: subData.name,
          order: subData.order,
        },
        create: {
          ...subData,
          categoryId: category.id,
        },
      })
      console.log(`  ✅ Alt Kategori: ${subData.name}`)
    }
  }

  console.log('✨ Kategoriler başarıyla seed edildi!')
}

main()
  .catch((e) => {
    console.error('❌ Seed hatası:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
