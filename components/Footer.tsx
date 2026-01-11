import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-gray-800 text-white mt-20">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">Folonto</h3>
            <p className="text-gray-400 text-sm">
              İnsanların birbirine öneriler paylaştığı platform.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Kategoriler</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link href="/category/products" className="hover:text-white">
                  Ürünler
                </Link>
              </li>
              <li>
                <Link href="/category/books-media" className="hover:text-white">
                  Kitap & Medya
                </Link>
              </li>
              <li>
                <Link href="/category/services" className="hover:text-white">
                  Hizmetler
                </Link>
              </li>
              <li>
                <Link href="/category/places" className="hover:text-white">
                  Mekan
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Destek</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link href="/help" className="hover:text-white">
                  Yardım Merkezi
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  İletişim
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white">
                  Hakkımızda
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Yasal</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link href="/privacy" className="hover:text-white">
                  Gizlilik Politikası
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white">
                  Kullanım Şartları
                </Link>
              </li>
              <li>
                <Link href="/cookie-policy" className="hover:text-white">
                  Çerez Politikası
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-400 space-y-3">
          <p className="text-xs max-w-4xl mx-auto px-4 leading-relaxed">
            Folonto'da paylaşılan ilan ve linkler, kullanıcıların kişisel değerlendirmeleri doğrultusunda 
            oluşturulmuş önerilerdir. İlanların güncelliği, doğruluğu ve güvenilirliği ilgili üçüncü taraf 
            platformların sorumluluğundadır. Folonto herhangi bir satışa taraf değildir.
          </p>
          <p>&copy; {new Date().getFullYear()} Folonto. Tüm hakları saklıdır.</p>
        </div>
      </div>
    </footer>
  )
}

