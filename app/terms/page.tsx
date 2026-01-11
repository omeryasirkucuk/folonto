'use client'

import Sidebar from '@/components/Sidebar'

export default function TermsPage() {
  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 bg-secondary min-h-[calc(100vh-64px)]">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-4 sm:p-6 lg:p-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-text mb-4 sm:mb-6">Kullanım Şartları</h1>
            
            <div className="prose max-w-none space-y-4 sm:space-y-6 text-gray-700 text-sm sm:text-base">
              <section>
                <p className="leading-relaxed text-sm text-gray-600 mb-4">
                  Son Güncelleme: {new Date().toLocaleDateString('tr-TR')}
                </p>
                <p className="leading-relaxed">
                  Bu web sitesini kullanmadan önce lütfen aşağıdaki kullanım şartlarını dikkatlice okuyunuz. 
                  Siteyi kullanarak bu şartları kabul etmiş sayılırsınız.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">1. Genel Hükümler</h2>
                <p className="leading-relaxed mb-3">
                  Bu platform, kullanıcıların ürün ve hizmet ilanları yayınlamalarını ve diğer kullanıcılarla 
                  iletişim kurmalarını sağlayan bir platformdur. Platform üzerinden yapılan tüm işlemler 
                  bu kullanım şartlarına tabidir.
                </p>
                <p className="leading-relaxed">
                  Kullanıcılar, 18 yaşından büyük ve medeni hakları kullanma ehliyetine sahip kişiler 
                  olmalıdır. 18 yaşından küçük kullanıcılar, veli veya vasilerinin izni ile 
                  platformu kullanabilirler.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">2. Üyelik ve Hesap Güvenliği</h2>
                <div className="space-y-3">
                  <p className="leading-relaxed">
                    <strong className="text-text">2.1. Üyelik:</strong> Platformu tam olarak kullanabilmek için 
                    üye olmanız gerekmektedir. Üyelik sırasında verdiğiniz bilgilerin doğru, güncel ve eksiksiz 
                    olması gerekmektedir.
                  </p>
                  <p className="leading-relaxed">
                    <strong className="text-text">2.2. Hesap Güvenliği:</strong> Hesap bilgilerinizin gizliliğini 
                    sağlamak sizin sorumluluğunuzdadır. Hesabınızda gerçekleşen tüm aktivitelerden siz sorumlusunuz.
                  </p>
                  <p className="leading-relaxed">
                    <strong className="text-text">2.3. Hesap Askıya Alma:</strong> Platform yönetimi, kullanım 
                    şartlarını ihlal eden hesapları askıya alma veya sonlandırma hakkını saklı tutar.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">3. İlan Yayınlama Kuralları</h2>
                <div className="space-y-3">
                  <p className="leading-relaxed">
                    <strong className="text-text">3.1. İçerik Sorumluluğu:</strong> Yayınladığınız tüm içeriklerden 
                    siz sorumlusunuz. İlanlarınızın yasalara uygun ve doğru bilgiler içermesi gerekmektedir.
                  </p>
                  <p className="leading-relaxed">
                    <strong className="text-text">3.2. Yasak İçerikler:</strong> Aşağıdaki içeriklerin 
                    yayınlanması kesinlikle yasaktır:
                  </p>
                  <ul className="list-disc list-inside ml-3 sm:ml-4 space-y-1.5 sm:space-y-2 text-sm sm:text-base">
                    <li>Yasa dışı ürün ve hizmetler</li>
                    <li>Sahte, yanıltıcı veya dolandırıcılık amaçlı içerikler</li>
                    <li>Telif hakkı ihlali içeren materyaller</li>
                    <li>Pornografik veya şiddet içeren içerikler</li>
                    <li>Nefret söylemi veya ayrımcılık içeren içerikler</li>
                    <li>Üçüncü şahısların haklarını ihlal eden içerikler</li>
                  </ul>
                  <p className="leading-relaxed">
                    <strong className="text-text">3.3. İlan Kontrolü:</strong> Platform yönetimi, yayınlanan 
                    ilanları kontrol etme ve uygunsuz ilanları kaldırma hakkını saklı tutar.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">4. Alışveriş ve Ödeme</h2>
                <div className="space-y-3">
                  <p className="leading-relaxed">
                    <strong className="text-text">4.1. Alıcı-Satıcı İlişkisi:</strong> Platform, alıcı ve satıcıları 
                    bir araya getiren bir aracı platformdur. Alım-satım işlemlerinde taraflar arasında doğrudan 
                    bir sözleşme ilişkisi kurulur.
                  </p>
                  <p className="leading-relaxed">
                    <strong className="text-text">4.2. Ödeme Güvenliği:</strong> Platform üzerinden yapılan ödemeler 
                    güvenli ödeme sistemleri aracılığıyla gerçekleştirilir. Ödeme bilgileriniz şifreli olarak 
                    işlenir ve saklanır.
                  </p>
                  <p className="leading-relaxed">
                    <strong className="text-text">4.3. İade ve İptal:</strong> İade ve iptal koşulları, satıcının 
                    belirlediği koşullara tabidir. Platform, bu konuda aracılık yapabilir ancak nihai karar 
                    satıcıya aittir.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">5. Fikri Mülkiyet Hakları</h2>
                <p className="leading-relaxed mb-3">
                  Platform üzerindeki tüm içerikler, tasarımlar, logolar ve diğer materyaller platform 
                  yönetiminin veya ilgili hak sahiplerinin fikri mülkiyetidir.
                </p>
                <p className="leading-relaxed">
                  Kullanıcılar, yükledikleri içeriklerin telif haklarına sahip olduklarını veya gerekli 
                  izinleri aldıklarını beyan ve taahhüt ederler.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">6. Sorumluluk Sınırlaması</h2>
                <div className="space-y-3">
                  <p className="leading-relaxed">
                    Platform, "olduğu gibi" sunulmaktadır ve herhangi bir garanti verilmemektedir. 
                    Platform yönetimi, aşağıdaki durumlardan sorumlu tutulamaz:
                  </p>
                  <ul className="list-disc list-inside ml-3 sm:ml-4 space-y-1.5 sm:space-y-2 text-sm sm:text-base">
                    <li>Kullanıcılar arasında gerçekleşen anlaşmazlıklar</li>
                    <li>İlanların doğruluğu veya güncelliği</li>
                    <li>Üçüncü taraf hizmetlerden kaynaklanan sorunlar</li>
                    <li>Teknik arızalar veya hizmet kesintileri</li>
                    <li>Kullanıcıların güvenlik önlemlerini ihmal etmesi sonucu oluşan zararlar</li>
                  </ul>
                </div>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">7. Kişisel Verilerin Korunması</h2>
                <p className="leading-relaxed">
                  Kişisel verilerinizin işlenmesi ve korunması hakkında detaylı bilgi için{' '}
                  <a href="/privacy" className="text-brand hover:underline font-medium">
                    Gizlilik Politikamızı
                  </a>{' '}
                  inceleyebilirsiniz.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">8. Değişiklikler</h2>
                <p className="leading-relaxed">
                  Platform yönetimi, kullanım şartlarını önceden haber vermeksizin değiştirme hakkını 
                  saklı tutar. Değişiklikler yayınlandığı tarihte yürürlüğe girer. Platformu kullanmaya 
                  devam ederek güncel şartları kabul etmiş sayılırsınız.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">9. Uygulanacak Hukuk ve Yetki</h2>
                <p className="leading-relaxed">
                  Bu kullanım şartları Türkiye Cumhuriyeti yasalarına tabidir. Şartlardan kaynaklanan 
                  her türlü uyuşmazlıkta İstanbul Mahkemeleri ve İcra Daireleri yetkilidir.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">10. İletişim</h2>
                <p className="leading-relaxed">
                  Kullanım şartları hakkında sorularınız için bizimle iletişime geçebilirsiniz:
                </p>
                <div className="mt-3 sm:mt-4 p-3 sm:p-4 bg-gray-50 rounded-lg text-sm sm:text-base">
                  <p className="text-gray-700">
                    <strong>E-posta:</strong> destek@oferweb.com<br />
                    <strong>Adres:</strong> İstanbul, Türkiye
                  </p>
                </div>
              </section>

              <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-200">
                <p className="text-sm text-gray-600 text-center">
                  Bu kullanım şartlarını okuyarak ve platformu kullanarak, yukarıdaki tüm şartları 
                  kabul ettiğinizi beyan etmiş olursunuz.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
