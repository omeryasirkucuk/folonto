'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'

interface CookiePreferences {
  necessary: boolean
  analytics: boolean
  marketing: boolean
}

interface CookieConsentProps {
  forceShowSettings?: boolean
  onClose?: () => void
}

export default function CookieConsent({ forceShowSettings = false, onClose }: CookieConsentProps = {}) {
  const { data: session } = useSession()
  const [showBanner, setShowBanner] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [preferences, setPreferences] = useState<CookiePreferences>({
    necessary: true, // Always true, cannot be disabled
    analytics: false,
    marketing: false,
  })

  useEffect(() => {
    // If forceShowSettings is true, show settings modal and load preferences
    if (forceShowSettings) {
      setShowSettings(true)
      // Load preferences from database or localStorage
      if (session?.user?.id) {
        fetchCookieConsent()
      } else {
        const cookieConsent = localStorage.getItem('cookieConsent')
        if (cookieConsent) {
          const savedPreferences = JSON.parse(cookieConsent)
          setPreferences(savedPreferences)
        }
      }
      return
    }
    
    // If user is logged in, try to fetch from database
    if (session?.user?.id) {
      fetchCookieConsent()
    } else {
      // If not logged in, check localStorage
      const cookieConsent = localStorage.getItem('cookieConsent')
      if (!cookieConsent) {
        setShowBanner(true)
      } else {
        const savedPreferences = JSON.parse(cookieConsent)
        setPreferences(savedPreferences)
      }
    }
  }, [session, forceShowSettings])

  const fetchCookieConsent = async () => {
    try {
      const response = await fetch('/api/cookie-consent')
      if (response.ok) {
        const data = await response.json()
        if (data) {
          setPreferences({
            necessary: data.necessary,
            analytics: data.analytics,
            marketing: data.marketing,
          })
          // Also save to localStorage for consistency
          localStorage.setItem('cookieConsent', JSON.stringify({
            necessary: data.necessary,
            analytics: data.analytics,
            marketing: data.marketing,
          }))
        } else {
          // No consent in database, check localStorage
          const cookieConsent = localStorage.getItem('cookieConsent')
          if (!cookieConsent) {
            setShowBanner(true)
          } else {
            const savedPreferences = JSON.parse(cookieConsent)
            setPreferences(savedPreferences)
          }
        }
      }
    } catch (error) {
      console.error('Error fetching cookie consent:', error)
      // Fallback to localStorage
      const cookieConsent = localStorage.getItem('cookieConsent')
      if (!cookieConsent) {
        setShowBanner(true)
      } else {
        const savedPreferences = JSON.parse(cookieConsent)
        setPreferences(savedPreferences)
      }
    }
  }

  const handleAcceptAll = () => {
    const allAccepted: CookiePreferences = {
      necessary: true,
      analytics: true,
      marketing: true,
    }
    savePreferences(allAccepted)
    setShowBanner(false)
  }

  const handleRejectAll = () => {
    const onlyNecessary: CookiePreferences = {
      necessary: true,
      analytics: false,
      marketing: false,
    }
    savePreferences(onlyNecessary)
    setShowBanner(false)
  }

  const handleSaveSettings = () => {
    savePreferences(preferences)
    setShowSettings(false)
    setShowBanner(false)
    if (onClose) {
      onClose()
    }
  }

  const savePreferences = async (prefs: CookiePreferences) => {
    // Always save to localStorage
    localStorage.setItem('cookieConsent', JSON.stringify(prefs))
    localStorage.setItem('cookieConsentDate', new Date().toISOString())
    
    // If user is logged in, also save to database
    if (session?.user?.id) {
      try {
        await fetch('/api/cookie-consent', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(prefs),
        })
      } catch (error) {
        console.error('Error saving cookie consent to database:', error)
      }
    }
    
    // Here you would typically initialize analytics/marketing scripts based on preferences
    if (prefs.analytics) {
      // Initialize analytics (e.g., Google Analytics)
      console.log('Analytics cookies enabled')
    }
    if (prefs.marketing) {
      // Initialize marketing scripts
      console.log('Marketing cookies enabled')
    }
  }

  // Don't show the floating button after user has made a choice (unless forced)
  // Users can access cookie settings from the cookie policy page
  if (!showBanner && !showSettings && !forceShowSettings) {
    return null
  }

  return (
    <>
      {/* Cookie Banner */}
      {showBanner && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-2xl z-50 p-4 md:p-6">
          <div className="container mx-auto max-w-6xl">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  🍪 Çerez Kullanımı
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Bu web sitesi, size en iyi deneyimi sunmak için çerezler kullanmaktadır. 
                  Çerezler hakkında detaylı bilgi için{' '}
                  <Link href="/cookie-policy" className="text-brand hover:underline">
                    Çerez Politikası
                  </Link>
                  {' '}sayfamızı ziyaret edebilirsiniz.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                <button
                  onClick={() => setShowSettings(true)}
                  className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition whitespace-nowrap"
                >
                  Ayarları Özelleştir
                </button>
                <button
                  onClick={handleRejectAll}
                  className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition whitespace-nowrap"
                >
                  Reddet
                </button>
                <button
                  onClick={handleAcceptAll}
                  className="px-4 py-2 text-sm text-white bg-brand rounded-lg hover:bg-brand-dark transition whitespace-nowrap"
                >
                  Tümünü Kabul Et
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cookie Settings Modal */}
      {(showSettings || forceShowSettings) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">🍪 Çerez Ayarları</h2>
                <button
                  onClick={() => {
                    setShowSettings(false)
                    if (onClose) {
                      onClose()
                    } else if (!localStorage.getItem('cookieConsent') && !forceShowSettings) {
                      setShowBanner(true)
                    }
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <p className="text-sm text-gray-600 mb-6">
                Aşağıdaki çerez kategorilerinden istediğinizi seçebilirsiniz. 
                Daha fazla bilgi için{' '}
                <Link href="/cookie-policy" className="text-brand hover:underline">
                  Çerez Politikası
                </Link>
                {' '}sayfamızı ziyaret edebilirsiniz.
              </p>

              <div className="space-y-6">
                {/* Necessary Cookies */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">Gerekli Çerezler</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Web sitesinin çalışması için zorunlu çerezlerdir. Bu çerezler devre dışı bırakılamaz.
                      </p>
                    </div>
                    <div className="ml-4">
                      <input
                        type="checkbox"
                        checked={true}
                        disabled
                        className="w-5 h-5 text-brand rounded focus:ring-brand"
                      />
                    </div>
                  </div>
                </div>

                {/* Analytics Cookies */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">Analitik Çerezler</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Web sitesinin nasıl kullanıldığını anlamamıza yardımcı olan çerezlerdir. 
                        Bu çerezler sayesinde site performansını iyileştirebiliriz.
                      </p>
                    </div>
                    <div className="ml-4">
                      <input
                        type="checkbox"
                        checked={preferences.analytics}
                        onChange={(e) => setPreferences({ ...preferences, analytics: e.target.checked })}
                        className="w-5 h-5 text-brand rounded focus:ring-brand"
                      />
                    </div>
                  </div>
                </div>

                {/* Marketing Cookies */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">Pazarlama Çerezleri</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Size daha uygun reklamlar göstermek için kullanılan çerezlerdir. 
                        Bu çerezler üçüncü taraf hizmetler tarafından yerleştirilebilir.
                      </p>
                    </div>
                    <div className="ml-4">
                      <input
                        type="checkbox"
                        checked={preferences.marketing}
                        onChange={(e) => setPreferences({ ...preferences, marketing: e.target.checked })}
                        className="w-5 h-5 text-brand rounded focus:ring-brand"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mt-6">
                <button
                  onClick={() => {
                    setPreferences({ necessary: true, analytics: false, marketing: false })
                  }}
                  className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                >
                  Tümünü Reddet
                </button>
                <button
                  onClick={() => {
                    setPreferences({ necessary: true, analytics: true, marketing: true })
                  }}
                  className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                >
                  Tümünü Kabul Et
                </button>
                <button
                  onClick={handleSaveSettings}
                  className="flex-1 px-4 py-2 text-sm text-white bg-brand rounded-lg hover:bg-brand-dark transition"
                >
                  Tercihleri Kaydet
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

