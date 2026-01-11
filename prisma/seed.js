const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // 1. Create Mock Users
  const users = [
    { id: 'omer-yasir', name: 'Ömer Yasır Küçük', email: 'omer@example.com', image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400', score: 4.6 },
    { id: 'ayse-demir', name: 'Ayşe Demir', email: 'ayse@example.com', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400', score: 4.8 },
    { id: 'mehmet-kaya', name: 'Mehmet Kaya', email: 'mehmet@example.com', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400', score: 4.5 },
    { id: 'zeynep-oz', name: 'Zeynep Öz', email: 'zeynep@example.com', image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400', score: 5.0 },
    { id: 'can-yildiz', name: 'Can Yıldız', email: 'can@example.com', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400', score: 4.2 },
    { id: 'elif-sahin', name: 'Elif Şahin', email: 'elif@example.com', image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400', score: 4.9 },
    { id: 'burak-arslan', name: 'Burak Arslan', email: 'burak@example.com', image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400', score: 4.7 },
    { id: 'deniz-yilmaz', name: 'Deniz Yılmaz', email: 'deniz@example.com', image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400', score: 4.4 },
    { id: 'goktug-ocal', name: 'Göktuğ Öcal', email: 'goktug@example.com', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400', score: 4.9 },
    { id: 'ahmet-yilmaz', name: 'Ahmet Yılmaz', email: 'ahmet@example.com', image: 'https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=400', score: 4.3 },
    { id: 'cem-ozdemir', name: 'Cem Özdemir', email: 'cem@example.com', image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400', score: 4.1 },
  ]

  for (const user of users) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: user,
      create: user,
    })
  }

  // 2. Create Mock Recommendations
  const recommendations = [
    {
      id: '1',
      title: 'Beeves Diner Ataşehir - Hamburgerleri Harika, Fiyatları Uygun',
      description: 'Ataşehir\'deki Beeves Diner\'ı kesinlikle denemenizi öneriyorum. Hamburgerleri harika ve fiyatları uygun. Özellikle hafta sonu kahvaltıları çok güzel. Kalabalık olmadan rahatça yemek yiyebilirsiniz.',
      isPaid: false,
      city: 'İstanbul',
      district: 'Ataşehir',
      category: 'places',
      subcategory: 'restaurants',
      images: ['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200'],
      userId: 'omer-yasir',
    },
    {
      id: '2',
      title: 'BMW 3 Serisi Kupon Araç Önerisi',
      description: 'Sahibinden.com\'da gördüğüm bu BMW 3 Serisi ilanını öneriyorum. Model, yıl, km bilgisi, fiyat, konum ve ilan linki öneride. Piyasaya göre çok uygun fiyat, galerici arkadaşlar için harika bir fırsat.',
      isPaid: true,
      price: 49,
      city: 'İstanbul',
      district: 'Kadıköy',
      category: 'listing-recommendations',
      subcategory: 'vehicle-listings',
      images: ['https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=1200'],
      sourceLink: 'https://www.sahibinden.com/ilan/123456',
      userId: 'ayse-demir',
    },
    {
      id: '3',
      title: 'Zara İstiklal Kupon İndirim Önerisi',
      description: 'İstiklal Caddesi\'ndeki Zara mağazasında bugün özel bir indirim fırsatı var! Hangi ürünlerde, tam indirim oranları ve nasıl ulaşacağınız detayları öneride. Sadece bugün geçerli, kaçırmayın.',
      isPaid: true,
      price: 29,
      city: 'İstanbul',
      district: 'Beyoğlu',
      category: 'places',
      subcategory: 'stores',
      images: ['https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200'],
      userId: 'mehmet-kaya',
    },
    {
      id: '4',
      title: 'Mado Nişantaşı - Yaz Aylarında Harika Mola Yeri',
      description: 'Nişantaşı\'daki Mado Dondurma şubesini öneriyorum. Özellikle yaz aylarında harika bir mola yeri. Dondurmaları gerçekten çok lezzetli ve çeşitleri çok. Alışveriş sonrası güzel bir dinlenme noktası.',
      isPaid: false,
      city: 'İstanbul',
      district: 'Nişantaşı',
      category: 'places',
      subcategory: 'restaurants',
      images: ['https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=1200'],
      userId: 'zeynep-oz',
    },
    {
      id: '5',
      title: 'Fitness First Beyoğlu - İyi Ekipman, Temiz, Uygun Fiyat',
      description: 'Beyoğlu\'daki Fitness First spor salonunu öneriyorum. Ekipmanları çok iyi, temiz ve personel çok yardımcı. Aylık üyelik fiyatları da uygun. Özellikle sabah saatlerinde daha sakin oluyor.',
      isPaid: false,
      city: 'İstanbul',
      district: 'Beyoğlu',
      category: 'services',
      subcategory: 'health-fitness',
      images: ['https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200'],
      userId: 'can-yildiz',
    },
    {
      id: '6',
      title: 'Kadıköy Kupon Daire Önerisi',
      description: 'Kadıköy\'de çok güzel bir daire ilanı gördüm. Oda sayısı, tam fiyat, adres, kat bilgisi, özellikler ve ilan linki öneride. Deniz manzaralı, yeni yapı, çok temiz ve fiyatı bölgeye göre çok uygun. Ev arayanlar için harika bir fırsat.',
      isPaid: true,
      price: 79,
      city: 'İstanbul',
      district: 'Kadıköy',
      category: 'listing-recommendations',
      subcategory: 'real-estate-listings',
      images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200'],
      sourceLink: 'https://www.sahibinden.com/ilan/789012',
      userId: 'elif-sahin',
    },
    {
      id: '7',
      title: 'Kempinski Hotel Bodrum - Mükemmel Hizmet, Güzel Deniz',
      description: 'Bodrum\'daki Kempinski Hotel\'i öneriyorum. Tatil için harika bir yer, denizi çok güzel ve hizmet kalitesi mükemmel. Özellikle yaz aylarında çok keyifli. Spa ve restoranları da çok iyi.',
      isPaid: false,
      city: 'Muğla',
      district: 'Bodrum',
      category: 'places',
      subcategory: 'vacation',
      images: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200'],
      userId: 'burak-arslan',
    },
    {
      id: '8',
      title: 'Mercedes C Serisi Kupon Araç Önerisi',
      description: 'Sahibinden.com\'da gördüğüm bu Mercedes C Serisi ilanını öneriyorum. Model, yıl, fiyat, km bilgisi, konum ve ilan linki öneride. Düşük km, tek el, çok temiz. Galerici arkadaşlar için mükemmel bir fırsat.',
      isPaid: true,
      price: 59,
      city: 'İstanbul',
      district: 'Beşiktaş',
      category: 'listing-recommendations',
      subcategory: 'vehicle-listings',
      images: ['https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=1200'],
      sourceLink: 'https://www.sahibinden.com/ilan/456789',
      userId: 'deniz-yilmaz',
    },
    {
      id: '9',
      title: 'Starbucks Reserve Galata - Özel Kahveler, Harika Manzara',
      description: 'Galata\'daki Starbucks Reserve Roastery\'yi öneriyorum. Çok güzel bir atmosfer, özel kahveler ve harika bir manzara. Kahve severler için mutlaka görülmesi gereken bir yer. Özellikle gün batımında çok güzel.',
      isPaid: false,
      city: 'İstanbul',
      district: 'Galata',
      category: 'places',
      subcategory: 'restaurants',
      images: ['https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1200'],
      userId: 'goktug-ocal',
    },
    {
      id: '10',
      title: 'Beşiktaş Kupon Daire Önerisi',
      description: 'Beşiktaş\'ta çok güzel bir daire ilanı gördüm. Oda sayısı, tam fiyat, adres, kat bilgisi, özellikler ve ilan linki öneride. Merkezi konum, yeni yapı, çok temiz ve fiyatı bölgeye göre çok uygun. Ev arayanlar için harika bir fırsat.',
      isPaid: true,
      price: 69,
      city: 'İstanbul',
      district: 'Beşiktaş',
      category: 'listing-recommendations',
      subcategory: 'real-estate-listings',
      images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200'],
      sourceLink: 'https://www.sahibinden.com/ilan/345678',
      userId: 'ahmet-yilmaz',
    },
    {
      id: '11',
      title: 'H&M Kanyon Kupon İndirim Önerisi',
      description: 'Kanyon AVM\'deki H&M mağazasında bu hafta sonu özel bir indirim fırsatı var! Hangi ürünlerde, tam indirim oranları ve nasıl ulaşacağınız detayları öneride. Sadece bu hafta sonu geçerli.',
      isPaid: true,
      price: 39,
      city: 'İstanbul',
      district: 'Levent',
      category: 'places',
      subcategory: 'stores',
      images: ['https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200'],
      userId: 'cem-ozdemir',
    },
    {
      id: '12',
      title: 'Zara İstiklal - Hafta İçi Daha Sakin, En Geniş Koleksiyon',
      description: 'Beyoğlu İstiklal Caddesi\'ndeki Zara mağazasını öneriyorum. Çok geniş bir koleksiyon var ve mağaza çok düzenli. Özellikle hafta içi daha sakin oluyor, rahatça alışveriş yapabilirsiniz. Hafta sonu çok kalabalık oluyor.',
      isPaid: false,
      city: 'İstanbul',
      district: 'Beyoğlu',
      category: 'places',
      subcategory: 'stores',
      images: ['https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200'],
      userId: 'goktug-ocal',
    },
  ]

  for (const rec of recommendations) {
    await prisma.recommendation.upsert({
      where: { id: rec.id },
      update: rec,
      create: rec,
    })
  }

  console.log('Seeding completed successfully.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

