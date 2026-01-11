'use client'

import { useState } from 'react'
import Sidebar from '@/components/Sidebar'
import CookieConsent from '@/components/CookieConsent'

export default function CookiePolicyPage() {
  const [showCookieSettings, setShowCookieSettings] = useState(false)
  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 bg-secondary min-h-[calc(100vh-64px)]">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-4 sm:p-6 lg:p-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-text mb-4 sm:mb-6">Çerez Politikası</h1>
            
            <div className="prose max-w-none space-y-4 sm:space-y-6 text-gray-700 text-sm sm:text-base">
              <section>
                <p className="leading-relaxed text-sm text-gray-600 mb-4">
                  Son Güncelleme: {new Date().toLocaleDateString('tr-TR')}
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">1. Çerez Nedir?</h2>
                <p className="leading-relaxed">
                  Çerezler, bir web sitesini ziyaret ettiğinizde tarayıcınız tarafından bilgisayarınıza 
                  veya mobil cihazınıza kaydedilen küçük metin dosyalarıdır. Bu dosyalar, web sitesinin 
                  düzgün çalışmasını sağlar ve kullanıcı deneyimini iyileştirir.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">2. Hangi Çerezleri Kullanıyoruz?</h2>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg sm:text-xl font-semibold text-text mb-2">2.1. Gerekli Çerezler</h3>
                    <p className="leading-relaxed">
                      Bu çerezler web sitesinin temel işlevlerini yerine getirmesi için zorunludur. 
                      Örneğin, oturum yönetimi, güvenlik ve site ayarlarınızı hatırlamak için kullanılır. 
                      Bu çerezler olmadan web sitesi düzgün çalışmaz.
                    </p>
                  </div>

                  <div>
                    <h3 className="text-lg sm:text-xl font-semibold text-text mb-2">2.2. Analitik Çerezler</h3>
                    <p className="leading-relaxed">
                      Bu çerezler, web sitesinin nasıl kullanıldığını anlamamıza yardımcı olur. 
                      Hangi sayfaların daha çok ziyaret edildiği, kullanıcıların site içinde nasıl 
                      gezindiği gibi bilgileri toplar. Bu bilgiler anonimdir ve kişisel kimlik 
                      bilgilerinizi içermez.
                    </p>
                  </div>

                  <div>
                    <h3 className="text-lg sm:text-xl font-semibold text-text mb-2">2.3. Pazarlama Çerezleri</h3>
                    <p className="leading-relaxed">
                      Bu çerezler, size daha uygun reklamlar göstermek için kullanılır. İlgi alanlarınızı 
                      ve geçmiş ziyaretlerinizi analiz ederek size özel içerikler sunar. Bu çerezler 
                      üçüncü taraf hizmetler tarafından yerleştirilebilir.
                    </p>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">3. Çerez Tercihlerinizi Yönetme</h2>
                <p className="leading-relaxed mb-4">
                  Çerez tercihlerinizi istediğiniz zaman değiştirebilirsiniz. Aşağıdaki butona tıklayarak 
                  çerez tercihlerinizi güncelleyebilirsiniz. Ancak, gerekli çerezler web sitesinin çalışması 
                  için zorunlu olduğundan devre dışı bırakılamaz.
                </p>
                <button
                  onClick={() => setShowCookieSettings(true)}
                  className="px-4 sm:px-6 py-2.5 sm:py-3 bg-brand text-white rounded-lg hover:bg-brand-dark transition font-medium text-sm sm:text-base"
                >
                  🍪 Cookie Ayarlarını Aç
                </button>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">4. Üçüncü Taraf Çerezler</h2>
                <p className="leading-relaxed">
                  Web sitemizde, hizmetlerimizi iyileştirmek ve size daha iyi bir deneyim sunmak için 
                  üçüncü taraf hizmetlerin çerezlerini kullanabiliriz. Bu çerezler, ilgili üçüncü tarafın 
                  gizlilik politikasına tabidir.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">5. Çerezlerin Saklanma Süresi</h2>
                <p className="leading-relaxed">
                  Çerezler, oturum çerezleri (tarayıcı kapatıldığında silinir) ve kalıcı çerezler 
                  (belirli bir süre boyunca saklanır) olmak üzere ikiye ayrılır. Her çerez türünün 
                  saklanma süresi farklıdır ve çerez politikası güncellemelerinde değişebilir.
                </p>
              </section>

              <section>
                <h2 className="text-xl sm:text-2xl font-semibold text-text mb-3 sm:mb-4">6. İletişim</h2>
                <p className="leading-relaxed mb-3">
                  Çerez politikamız hakkında sorularınız için bizimle iletişime geçebilirsiniz:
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
                  Daha fazla bilgi için{' '}
                  <a href="/privacy" className="text-brand hover:underline font-medium">
                    Gizlilik Politikamızı
                  </a>{' '}
                  ve{' '}
                  <a href="/terms" className="text-brand hover:underline font-medium">
                    Kullanım Şartlarımızı
                  </a>{' '}
                  inceleyebilirsiniz.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      {showCookieSettings && (
        <CookieConsent 
          forceShowSettings={true} 
          onClose={() => setShowCookieSettings(false)} 
        />
      )}
    </div>
  )
}

