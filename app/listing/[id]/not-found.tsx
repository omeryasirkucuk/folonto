import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="container mx-auto px-4 py-16 text-center">
      <h1 className="text-4xl font-bold text-text mb-4">
        Öneri Bulunamadı
      </h1>
      <p className="text-gray-600 mb-8">
        Aradığınız öneri mevcut değil veya kaldırılmış.
      </p>
      <Link
        href="/listings"
        className="bg-brand text-white px-6 py-3 rounded-lg font-semibold hover:bg-brand transition inline-block"
      >
        Tüm Önerileri Görüntüle
      </Link>
    </div>
  )
}

