'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function VerifyPhonePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState<'phone' | 'code'>('phone')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [countdown, setCountdown] = useState(0)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/verification/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'phone', value: phone }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Kod gönderilemedi')
        setIsLoading(false)
        return
      }

      setStep('code')
      setCountdown(60) // 60 saniye geri sayım
      setIsLoading(false)
    } catch (error) {
      setError('Bir hata oluştu')
      setIsLoading(false)
    }
  }

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      // Kodu doğrula
      const verifyResponse = await fetch('/api/verification/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'phone', value: phone, code }),
      })

      const verifyData = await verifyResponse.json()

      if (!verifyResponse.ok) {
        setError(verifyData.error || 'Geçersiz kod')
        setIsLoading(false)
        return
      }

      // Telefon numarasını ve doğrulama durumunu güncelle
      const updateResponse = await fetch('/api/user/update-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      })

      if (!updateResponse.ok) {
        setError('Telefon numarası güncellenemedi')
        setIsLoading(false)
        return
      }

      // Başarılı, ana sayfaya yönlendir
      router.push('/')
      router.refresh()
    } catch (error) {
      setError('Bir hata oluştu')
      setIsLoading(false)
    }
  }

  const handleResendCode = async () => {
    if (countdown > 0) return
    
    setError('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/verification/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'phone', value: phone }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Kod gönderilemedi')
      } else {
        setCountdown(60)
      }
      setIsLoading(false)
    } catch (error) {
      setError('Bir hata oluştu')
      setIsLoading(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-secondary flex items-center justify-center">
        <div className="text-center">Yükleniyor...</div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-secondary flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-text mb-2">
          Telefon Numaranızı Doğrulayın
        </h2>
        <p className="text-gray-600 mb-6">
          Devam edebilmek için telefon numaranızı doğrulamanız gerekmektedir.
        </p>

        {step === 'phone' ? (
          <form onSubmit={handleSendCode} className="space-y-4">
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                Telefon Numarası
              </label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="05XX XXX XX XX"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>
            {error && <div className="text-red-600 text-sm">{error}</div>}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-brand text-white py-2.5 rounded-lg font-medium hover:bg-brand-dark transition disabled:opacity-50"
            >
              {isLoading ? 'Gönderiliyor...' : 'Doğrulama Kodu Gönder'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div>
              <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-1">
                Doğrulama Kodu
              </label>
              <input
                id="code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="6 haneli kod"
                maxLength={6}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand text-center text-2xl tracking-widest"
              />
              <p className="text-sm text-gray-500 mt-2">
                {phone} numarasına gönderilen kodu girin
              </p>
            </div>
            {error && <div className="text-red-600 text-sm">{error}</div>}
            <button
              type="submit"
              disabled={isLoading || code.length !== 6}
              className="w-full bg-brand text-white py-2.5 rounded-lg font-medium hover:bg-brand-dark transition disabled:opacity-50"
            >
              {isLoading ? 'Doğrulanıyor...' : 'Doğrula'}
            </button>
            <div className="text-center">
              <button
                type="button"
                onClick={handleResendCode}
                disabled={countdown > 0 || isLoading}
                className="text-sm text-brand hover:underline disabled:text-gray-400 disabled:no-underline"
              >
                {countdown > 0 
                  ? `${countdown} saniye sonra tekrar gönder` 
                  : 'Kodu tekrar gönder'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setStep('phone')
                setCode('')
                setError('')
              }}
              className="w-full text-sm text-gray-600 hover:text-gray-800"
            >
              ← Telefon numarasını değiştir
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <button
            onClick={async () => {
              // Cookie set et (30 gün geçerli)
              document.cookie = `skip_phone_verification=true; path=/; max-age=${30 * 24 * 60 * 60}; SameSite=Lax`
              router.push('/')
              router.refresh()
            }}
            className="text-sm text-gray-600 hover:text-gray-800"
          >
            Şimdilik atla →
          </button>
        </div>
      </div>
    </div>
  )
}

