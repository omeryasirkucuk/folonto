'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

export default function RegisterPage() {
  const [step, setStep] = useState<'info' | 'complete'>('info')
  const [isLoading, setIsLoading] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

    if (!file.type.startsWith('image/')) {
      setError('Lütfen geçerli bir resim dosyası seçin')
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      setError('Dosya çok büyük. Maksimum dosya boyutu 5MB\'dır.')
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const result = event.target?.result as string
      if (result) {
        // Base64 string boyutunu kontrol et
        if (result.length > MAX_FILE_SIZE * 1.35) {
          setError('Dosya çok büyük. Maksimum dosya boyutu 5MB\'dır.')
          return
        }
        setProfileImage(result)
        setError('')
      }
    }
    reader.onerror = () => {
      setError('Dosya okunurken bir hata oluştu')
    }
    reader.readAsDataURL(file)

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const removeProfileImage = () => {
    setProfileImage(null)
  }

  const handleInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('Ad Soyad gereklidir')
      return
    }

    if (password !== confirmPassword) {
      setError('Şifreler eşleşmiyor')
      return
    }

    if (password.length < 6) {
      setError('Şifre en az 6 karakter olmalıdır')
      return
    }

    // Direkt kayıt işlemini tamamla
    setIsLoading(true)
    try {
      const registerResponse = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password, image: profileImage }),
      })

      const registerData = await registerResponse.json()
      if (!registerResponse.ok) {
        setError(registerData.error || 'Kayıt işlemi başarısız')
        setIsLoading(false)
        return
      }

      setStep('complete')
      setTimeout(() => {
        router.push('/login')
      }, 2000)
    } catch (error) {
      setError('Bir hata oluştu')
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-secondary flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-text mb-2">
          {step === 'info' && 'Kayıt Ol'}
          {step === 'complete' && 'Kayıt Tamamlandı!'}
        </h2>

        {step === 'info' && (
          <form onSubmit={handleInfoSubmit} className="space-y-4 mt-6">
            {/* Profil Fotoğrafı */}
            <div className="flex flex-col items-center mb-4">
              <div className="relative w-24 h-24 rounded-full overflow-hidden bg-gray-200 border-2 border-gray-300 mb-3">
                {profileImage ? (
                  <>
                    <Image
                      src={profileImage}
                      alt="Profil fotoğrafı"
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={removeProfileImage}
                      className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                    >
                      ×
                    </button>
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="profile-image-input"
              />
              <label
                htmlFor="profile-image-input"
                className="text-sm text-brand hover:underline cursor-pointer"
              >
                {profileImage ? 'Fotoğrafı Değiştir' : 'Profil Fotoğrafı Ekle'}
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ad Soyad</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telefon</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="05XX XXX XX XX"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Şifre</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Şifre Tekrar</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
              {isLoading ? 'Kayıt yapılıyor...' : 'Kayıt Ol'}
            </button>
            <div className="text-center">
              <Link href="/login" className="text-sm text-brand hover:underline">
                Zaten hesabınız var mı? Giriş yapın
              </Link>
            </div>
          </form>
        )}

        {step === 'complete' && (
          <div className="mt-6 text-center">
            <div className="text-green-600 text-4xl mb-4">✓</div>
            <p className="text-gray-600">Kayıt işleminiz tamamlandı!</p>
            <p className="text-sm text-gray-500 mt-2">Giriş sayfasına yönlendiriliyorsunuz...</p>
          </div>
        )}
      </div>
    </div>
  )
}
