'use client'

import Sidebar from '@/components/Sidebar'

export default function PrivacyPage() {
  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 bg-secondary min-h-[calc(100vh-64px)]">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-4 sm:p-6 lg:p-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-text mb-4 sm:mb-6">Gizlilik Politikası</h1>
            
            <div className="prose max-w-none space-y-4 sm:space-y-6 text-gray-700 text-sm sm:text-base">
              <section>
                <p className="leading-relaxed text-sm text-gray-600 mb-4">
                  Son Güncelleme: {new Date().toLocaleDateString('tr-TR')}
                </p>
                <p className="leading-relaxed">
                  Bu gizlilik politikası, kişisel verilerinizin nasıl toplandığını, kullanıldığını, 
                  saklandığını ve korunduğunu açıklamaktadır. Platformumuzu kullanarak bu gizlilik 
                  politikasını kabul etmiş sayılırsınız.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">1. Veri Sorumlusu</h2>
                <p className="leading-relaxed mb-3">
                  6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") kapsamında, kişisel verilerinizin 
                  veri sorumlusu olarak platformumuz tarafından işlenmektedir.
                </p>
                <div className="p-3 sm:p-4 bg-gray-50 rounded-lg text-sm sm:text-base">
                  <p className="text-gray-700">
                    <strong>Şirket:</strong> Ofer Web<br />
                    <strong>Adres:</strong> İstanbul, Türkiye<br />
                    <strong>E-posta:</strong> kvkk@oferweb.com
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">2. Toplanan Kişisel Veriler</h2>
                <p className="leading-relaxed mb-3">
                  Platformumuz üzerinden aşağıdaki kişisel verileriniz toplanabilir:
                </p>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg sm:text-xl font-semibold text-text mb-2">2.1. Kimlik Bilgileri</h3>
                    <ul className="list-disc list-inside ml-3 sm:ml-4 space-y-1 text-sm sm:text-base">
                      <li>Ad, soyad</li>
                      <li>Telefon numarası</li>
                      <li>E-posta adresi</li>
                      <li>Doğum tarihi (isteğe bağlı)</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-lg sm:text-xl font-semibold text-text mb-2">2.2. İletişim Bilgileri</h3>
                    <ul className="list-disc list-inside ml-3 sm:ml-4 space-y-1 text-sm sm:text-base">
                      <li>Adres bilgileri</li>
                      <li>Telefon numarası</li>
                      <li>E-posta adresi</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-lg sm:text-xl font-semibold text-text mb-2">2.3. İşlem Güvenliği Bilgileri</h3>
                    <ul className="list-disc list-inside ml-3 sm:ml-4 space-y-1 text-sm sm:text-base">
                      <li>IP adresi</li>
                      <li>Tarayıcı bilgileri</li>
                      <li>Cihaz bilgileri</li>
                      <li>Çerez verileri</li>
                      <li>Oturum kayıtları</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-lg sm:text-xl font-semibold text-text mb-2">2.4. Finansal Bilgiler</h3>
                    <ul className="list-disc list-inside ml-3 sm:ml-4 space-y-1 text-sm sm:text-base">
                      <li>Ödeme bilgileri (şifreli)</li>
                      <li>Fatura bilgileri</li>
                      <li>İşlem geçmişi</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-lg sm:text-xl font-semibold text-text mb-2">2.5. Pazarlama Bilgileri</h3>
                    <ul className="list-disc list-inside ml-3 sm:ml-4 space-y-1 text-sm sm:text-base">
                      <li>İlgi alanlarınız</li>
                      <li>Tercihleriniz</li>
                      <li>Platform kullanım alışkanlıklarınız</li>
                    </ul>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">3. Kişisel Verilerin İşlenme Amaçları</h2>
                <p className="leading-relaxed mb-3">
                  Kişisel verileriniz aşağıdaki amaçlarla işlenmektedir:
                </p>
                <ul className="list-disc list-inside ml-3 sm:ml-4 space-y-1.5 sm:space-y-2 text-sm sm:text-base">
                  <li>Platform üyeliğinizin oluşturulması ve yönetilmesi</li>
                  <li>İlan yayınlama ve yönetme hizmetlerinin sağlanması</li>
                  <li>Alım-satım işlemlerinin gerçekleştirilmesi</li>
                  <li>Ödeme işlemlerinin güvenli bir şekilde yapılması</li>
                  <li>Müşteri hizmetleri ve destek sağlanması</li>
                  <li>Platform güvenliğinin sağlanması ve dolandırıcılığın önlenmesi</li>
                  <li>Yasal yükümlülüklerin yerine getirilmesi</li>
                  <li>İstatistiksel analizler ve platform iyileştirmeleri yapılması</li>
                  <li>Pazarlama ve tanıtım faaliyetlerinin yürütülmesi (onayınız dahilinde)</li>
                  <li>Kişiselleştirilmiş içerik ve öneriler sunulması</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">4. Kişisel Verilerin Aktarımı</h2>
                <p className="leading-relaxed mb-3">
                  Kişisel verileriniz, yasal zorunluluklar ve hizmet gereksinimleri doğrultusunda 
                  aşağıdaki taraflarla paylaşılabilir:
                </p>
                <ul className="list-disc list-inside ml-3 sm:ml-4 space-y-1.5 sm:space-y-2 text-sm sm:text-base">
                  <li>Ödeme hizmeti sağlayıcılar (güvenli ödeme işlemleri için)</li>
                  <li>SMS ve e-posta hizmeti sağlayıcılar (bildirimler için)</li>
                  <li>Hosting ve altyapı hizmeti sağlayıcılar</li>
                  <li>Analitik hizmet sağlayıcılar (anonim veri analizi için)</li>
                  <li>Yasal merciler (yasal yükümlülük halinde)</li>
                  <li>İş ortakları (açık rızanız dahilinde)</li>
                </ul>
                <p className="leading-relaxed mt-3">
                  Verilerinizin aktarımı sırasında gerekli güvenlik önlemleri alınmakta ve 
                  veri koruma sözleşmeleri imzalanmaktadır.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">5. Kişisel Verilerin Saklanması</h2>
                <p className="leading-relaxed mb-3">
                  Kişisel verileriniz, işlenme amacının gerektirdiği süre boyunca ve yasal 
                  saklama yükümlülüklerine uygun olarak saklanır:
                </p>
                <ul className="list-disc list-inside ml-3 sm:ml-4 space-y-1.5 sm:space-y-2 text-sm sm:text-base">
                  <li>Üyelik bilgileri: Hesap aktif olduğu sürece + 5 yıl</li>
                  <li>İşlem kayıtları: 10 yıl (yasal yükümlülük)</li>
                  <li>Finansal kayıtlar: 10 yıl (vergi mevzuatı gereği)</li>
                  <li>İletişim kayıtları: 3 yıl</li>
                  <li>Pazarlama onayları: Onay geri alınıncaya kadar</li>
                </ul>
                <p className="leading-relaxed mt-3">
                  Saklama süreleri sona erdiğinde verileriniz güvenli bir şekilde silinir 
                  veya anonimleştirilir.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">6. Veri Güvenliği</h2>
                <p className="leading-relaxed mb-3">
                  Kişisel verilerinizin güvenliğini sağlamak için aşağıdaki önlemleri alıyoruz:
                </p>
                <ul className="list-disc list-inside ml-3 sm:ml-4 space-y-1.5 sm:space-y-2 text-sm sm:text-base">
                  <li>SSL/TLS şifreleme ile veri iletimi</li>
                  <li>Güçlü şifreleme algoritmaları ile veri saklama</li>
                  <li>Düzenli güvenlik denetimleri ve güncellemeleri</li>
                  <li>Erişim kontrolü ve yetkilendirme sistemleri</li>
                  <li>Güvenlik duvarları ve saldırı tespit sistemleri</li>
                  <li>Düzenli veri yedekleme ve kurtarma planları</li>
                  <li>Personel eğitimleri ve gizlilik anlaşmaları</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">7. Çerezler (Cookies)</h2>
                <p className="leading-relaxed mb-3">
                  Platformumuz, kullanıcı deneyimini iyileştirmek için çerezler kullanmaktadır. 
                  Çerezler hakkında detaylı bilgi için{' '}
                  <a href="/cookie-policy" className="text-brand hover:underline font-medium">
                    Çerez Politikamızı
                  </a>{' '}
                  inceleyebilirsiniz.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">8. KVKK Kapsamında Haklarınız</h2>
                <p className="leading-relaxed mb-3">
                  KVKK'nın 11. maddesi uyarınca aşağıdaki haklara sahipsiniz:
                </p>
                <ul className="list-disc list-inside ml-3 sm:ml-4 space-y-1.5 sm:space-y-2 text-sm sm:text-base">
                  <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme</li>
                  <li>Kişisel verileriniz işlenmişse buna ilişkin bilgi talep etme</li>
                  <li>Kişisel verilerin işlenme amacını ve bunların amacına uygun kullanılıp kullanılmadığını öğrenme</li>
                  <li>Yurt içinde veya yurt dışında kişisel verilerin aktarıldığı üçüncü kişileri bilme</li>
                  <li>Kişisel verilerin eksik veya yanlış işlenmiş olması halinde bunların düzeltilmesini isteme</li>
                  <li>KVKK'nın 7. maddesinde öngörülen şartlar çerçevesinde kişisel verilerin silinmesini veya yok edilmesini isteme</li>
                  <li>Düzeltme, silme ve yok edilme işlemlerinin kişisel verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme</li>
                  <li>İşlenen verilerin münhasıran otomatik sistemler vasıtasıyla analiz edilmesi suretiyle aleyhinize bir sonucun ortaya çıkmasına itiraz etme</li>
                  <li>Kişisel verilerin kanuna aykırı olarak işlenmesi sebebiyle zarara uğraması halinde zararın giderilmesini talep etme</li>
                </ul>
                <p className="leading-relaxed mt-3">
                  Bu haklarınızı kullanmak için kvkk@oferweb.com adresine başvurabilirsiniz.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">9. Çocukların Gizliliği</h2>
                <p className="leading-relaxed">
                  Platformumuz 18 yaş altı kullanıcılara yönelik değildir. 18 yaş altı bireylerin 
                  kişisel verilerini bilerek toplamıyoruz. Eğer 18 yaş altı bir kullanıcıdan veri 
                  topladığımızı fark edersek, bu verileri derhal sileriz.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">10. Değişiklikler</h2>
                <p className="leading-relaxed">
                  Bu gizlilik politikasını zaman zaman güncelleyebiliriz. Önemli değişiklikler 
                  yapıldığında size e-posta veya platform üzerinden bildirimde bulunacağız. 
                  Güncel politikayı düzenli olarak kontrol etmenizi öneririz.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">11. İletişim</h2>
                <p className="leading-relaxed mb-3">
                  Gizlilik politikamız veya kişisel verilerinizin işlenmesi hakkında sorularınız için:
                </p>
                <div className="mt-3 sm:mt-4 p-3 sm:p-3 sm:p-4 bg-gray-50 rounded-lg text-sm sm:text-base text-sm sm:text-base">
                  <p className="text-gray-700">
                    <strong>KVKK Başvuru:</strong> kvkk@oferweb.com<br />
                    <strong>Genel İletişim:</strong> destek@oferweb.com<br />
                    <strong>Telefon:</strong> +90 XXX XXX XX XX<br />
                    <strong>Adres:</strong> İstanbul, Türkiye
                  </p>
                </div>
              </section>

              <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-200">
                <p className="text-sm text-gray-600 text-center">
                  Bu gizlilik politikası, kişisel verilerinizin korunmasına yönelik taahhütlerimizi 
                  açıklamaktadır. Platformumuzu kullanarak bu politikayı kabul etmiş olursunuz.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
