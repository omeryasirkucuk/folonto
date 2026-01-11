# Offer Web - Öneri Paylaşım Platformu

İnsanların birbirine öneriler paylaştığı modern bir platform. Next.js, TypeScript ve Tailwind CSS ile geliştirilmiştir.

## Özellikler

- 🏠 Kategori bazlı öneriler (Ürünler, Hizmetler, Mekanlar, vb.)
- 🔍 Gelişmiş arama ve filtreleme
- 📱 Responsive tasarım
- 🔐 Email ve telefon doğrulama
- 🔑 Google OAuth ile giriş
- 💰 Ücretsiz ve ücretli öneriler
- ⭐ Kullanıcı puanlama sistemi
- ❤️ Favoriler
- 🛒 Satın alma sistemi
- 📄 Pagination
- 🔒 Rate limiting ve güvenlik
- 📊 Error logging
- 🔍 SEO optimizasyonu

## Kurulum

### Gereksinimler

- Node.js 18+
- PostgreSQL veya SQLite
- npm veya yarn

### Adımlar

1. **Bağımlılıkları yükleyin:**
```bash
npm install
```

2. **Environment değişkenlerini ayarlayın:**
```bash
cp .env.example .env
```
`.env` dosyasını düzenleyin ve gerekli değerleri girin.

3. **Veritabanını hazırlayın:**
```bash
npx prisma migrate dev
npx prisma generate
```

4. **Development server'ı başlatın:**
```bash
npm run dev
```

Tarayıcıda [http://localhost:3000](http://localhost:3000) adresine gidin.

## Environment Variables

Detaylı bilgi için `.env.example` dosyasına bakın.

## Proje Yapısı

- `/app` - Next.js app router sayfaları ve layout'lar
- `/components` - Yeniden kullanılabilir React bileşenleri
- `/lib` - Yardımcı fonksiyonlar (prisma, rate-limit, sanitize, logger)
- `/public` - Statik dosyalar
- `/prisma` - Veritabanı şeması ve migration'lar

## Kullanılan Teknolojiler

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Prisma ORM
- NextAuth.js
- PostgreSQL/SQLite

## Production'a Hazırlık

1. Environment değişkenlerini production değerleriyle güncelleyin
2. Database migration'larını çalıştırın
3. `npm run build` ile production build oluşturun
4. `npm start` ile production server'ı başlatın

