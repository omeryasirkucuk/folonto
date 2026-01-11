'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'

export default function RedirectPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [countdown, setCountdown] = useState(5)
  const [error, setError] = useState<string | null>(null)
  const [isChecking, setIsChecking] = useState(true)
  const url = searchParams.get('url')
  const returnUrl = searchParams.get('return') || '/'

  useEffect(() => {
    if (!url) {
      setError('Geçersiz yönlendirme linki')
      setIsChecking(false)
      return
    }

    // Link kontrolü yap
    const checkLink = async () => {
      try {
        // Önce URL formatını kontrol et
        const urlObj = new URL(url)
        
        // Sadece http ve https protokollerine izin ver
        if (!['http:', 'https:'].includes(urlObj.protocol)) {
          setError('Geçersiz link protokolü')
          setIsChecking(false)
          return
        }

        // Server-side link kontrolü yap
        try {
          const checkResponse = await fetch(`/api/redirect/check?url=${encodeURIComponent(url)}`)
          const checkData = await checkResponse.json()

          if (checkData.valid) {
            // Link geçerli, yönlendir
            setIsChecking(false)
            
            // 2 saniye sonra yönlendir
            setTimeout(() => {
              window.location.href = url
            }, 2000)
          } else {
            // Link erişilemiyor
            setError(checkData.error || 'Link erişilemiyor')
            setIsChecking(false)
          }
        } catch (apiError) {
          // API hatası, yine de yönlendirmeyi dene (CORS vb. sorunlar olabilir)
          console.warn('Link check failed, redirecting anyway:', apiError)
          setIsChecking(false)
          
          setTimeout(() => {
            window.location.href = url
          }, 2000)
        }
      } catch (err) {
        // URL geçersiz format
        setError('Geçersiz link formatı')
        setIsChecking(false)
      }
    }

    checkLink()
  }, [url])

  // Countdown için
  useEffect(() => {
    if (!isChecking && !error) {
      // Link geçerli, yönlendirme yapılıyor
      return
    }

    if (error) {
      // Hata varsa countdown başlat
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer)
            router.push(returnUrl)
            return 0
          }
          return prev - 1
        })
      }, 1000)

      return () => clearInterval(timer)
    }
  }, [error, isChecking, router, returnUrl])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        {isChecking ? (
          <>
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-brand mx-auto mb-4"></div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Yönlendiriliyor...</h1>
            <p className="text-gray-600">Link kontrol ediliyor</p>
          </>
        ) : error ? (
          <>
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Link Erişilemiyor</h1>
            <p className="text-gray-600 mb-6">{error}</p>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800">
                Bu link aktif değil veya erişilemiyor. Ana sayfaya yönlendiriliyorsunuz...
              </p>
            </div>
            <div className="flex items-center justify-center gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-brand mb-1">{countdown}</div>
                <div className="text-xs text-gray-500">saniye</div>
              </div>
            </div>
            <div className="mt-6 space-y-3">
              <button
                onClick={() => router.push(returnUrl)}
                className="w-full bg-brand text-white py-3 rounded-lg font-semibold hover:bg-brand-dark transition"
              >
                Ana Sayfaya Dön
              </button>
              <Link
                href="/listings"
                className="block w-full bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition text-center"
              >
                Tüm Önerileri Gör
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Yönlendiriliyor...</h1>
            <p className="text-gray-600 mb-4">Kaynak sayfaya yönlendiriliyorsunuz</p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-blue-800">
                Güvenliğiniz için dış bağlantıya yönlendiriliyorsunuz.
              </p>
            </div>
            <button
              onClick={() => (window.location.href = url || '#')}
              className="w-full bg-brand text-white py-3 rounded-lg font-semibold hover:bg-brand-dark transition"
            >
              Şimdi Git
            </button>
          </>
        )}
      </div>
    </div>
  )
}

