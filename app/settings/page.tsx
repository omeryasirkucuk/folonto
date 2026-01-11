'use client'

import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function SettingsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('account')
  
  // Form states
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  
  // Notification settings
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [pushNotifications, setPushNotifications] = useState(true)
  const [smsNotifications, setSmsNotifications] = useState(false)
  const [marketingEmails, setMarketingEmails] = useState(false)

  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
      return
    }
    if (status === 'authenticated' && session?.user) {
      fetchUserData()
    }
  }, [status, router, session])

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/profile')
      if (response.ok) {
        const data = await response.json()
        setName(data.user.name || '')
        setEmail(data.user.email || '')
        setPhone(data.user.phone || '')
        
        // Fetch notification settings if they exist
        const notifResponse = await fetch('/api/user/notifications')
        if (notifResponse.ok) {
          const notifData = await notifResponse.json()
          setEmailNotifications(notifData.emailNotifications ?? true)
          setPushNotifications(notifData.pushNotifications ?? true)
          setSmsNotifications(notifData.smsNotifications ?? false)
          setMarketingEmails(notifData.marketingEmails ?? false)
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error)
    }
  }

  const handleSaveProfile = async () => {
    setIsSaving(true)
    setMessage({ type: '', text: '' })
    
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone }),
      })
      
      const data = await response.json()
      
      if (response.ok) {
        setMessage({ type: 'success', text: 'Profil bilgileriniz güncellendi.' })
        // Update session if needed
        window.location.reload()
      } else {
        setMessage({ type: 'error', text: data.error || 'Güncelleme başarısız oldu.' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Bir hata oluştu. Lütfen tekrar deneyin.' })
    } finally {
      setIsSaving(false)
    }
  }

  const handleChangePassword = async () => {
    if (!currentPassword) {
      setMessage({ type: 'error', text: 'Mevcut şifrenizi giriniz.' })
      return
    }
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'Şifreler eşleşmiyor.' })
      return
    }
    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Şifre en az 6 karakter olmalıdır.' })
      return
    }

    setIsSaving(true)
    setMessage({ type: '', text: '' })
    
    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      })
      
      const data = await response.json()
      
      if (response.ok) {
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        setMessage({ type: 'success', text: 'Şifreniz başarıyla güncellendi.' })
      } else {
        setMessage({ type: 'error', text: data.error || 'Şifre değiştirme başarısız oldu.' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Bir hata oluştu. Lütfen tekrar deneyin.' })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteAccount = async () => {
    const confirmed = confirm('Hesabınızı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.')
    if (!confirmed) return
    
    try {
      const response = await fetch('/api/user/delete', {
        method: 'DELETE',
      })
      
      if (response.ok) {
        await signOut({ callbackUrl: '/' })
      } else {
        const data = await response.json()
        setMessage({ type: 'error', text: data.error || 'Hesap silme başarısız oldu.' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Bir hata oluştu. Lütfen tekrar deneyin.' })
    }
  }

  const handleSaveNotifications = async () => {
    setIsSaving(true)
    setMessage({ type: '', text: '' })
    
    try {
      const response = await fetch('/api/user/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailNotifications,
          pushNotifications,
          smsNotifications,
          marketingEmails,
        }),
      })
      
      const data = await response.json()
      
      if (response.ok) {
        setMessage({ type: 'success', text: 'Bildirim tercihleriniz kaydedildi.' })
      } else {
        setMessage({ type: 'error', text: data.error || 'Kaydetme başarısız oldu.' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Bir hata oluştu. Lütfen tekrar deneyin.' })
    } finally {
      setIsSaving(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-secondary flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-heading"></div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-screen bg-secondary py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <ol className="flex items-center space-x-2 text-sm text-gray-500">
            <li><Link href="/" className="hover:text-text">Ana Sayfa</Link></li>
            <li>/</li>
            <li className="text-text font-medium">Ayarlar</li>
          </ol>
        </nav>

        <h1 className="text-2xl font-bold text-text mb-6">Ayarlar</h1>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar */}
          <div className="w-full md:w-64 flex-shrink-0">
            <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <button
                onClick={() => setActiveTab('account')}
                className={`w-full px-4 py-3 text-left text-sm font-medium transition flex items-center space-x-3 ${
                  activeTab === 'account' ? 'bg-brand text-white' : 'text-text-light hover:bg-secondary'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>Hesap Bilgileri</span>
              </button>
              <button
                onClick={() => setActiveTab('security')}
                className={`w-full px-4 py-3 text-left text-sm font-medium transition flex items-center space-x-3 ${
                  activeTab === 'security' ? 'bg-brand text-white' : 'text-text-light hover:bg-secondary'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <span>Güvenlik</span>
              </button>
              <button
                onClick={() => setActiveTab('notifications')}
                className={`w-full px-4 py-3 text-left text-sm font-medium transition flex items-center space-x-3 ${
                  activeTab === 'notifications' ? 'bg-brand text-white' : 'text-text-light hover:bg-secondary'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <span>Bildirimler</span>
              </button>
              <button
                onClick={() => setActiveTab('privacy')}
                className={`w-full px-4 py-3 text-left text-sm font-medium transition flex items-center space-x-3 ${
                  activeTab === 'privacy' ? 'bg-brand text-white' : 'text-text-light hover:bg-secondary'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span>Gizlilik</span>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1">
            {message.text && (
              <div className={`mb-4 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {message.text}
              </div>
            )}

            {/* Account Tab */}
            {activeTab === 'account' && (
              <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-text mb-6">Hesap Bilgileri</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-text-light mb-1">Ad Soyad</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-light mb-1">Email</label>
                    <input
                      type="email"
                      value={email}
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                    />
                    <p className="text-xs text-gray-500 mt-1">Email adresi güvenlik nedeniyle değiştirilemez</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-light mb-1">Telefon</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="05XX XXX XX XX"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    onClick={handleSaveProfile}
                    disabled={isSaving}
                    className="px-6 py-2 bg-brand text-white rounded-lg hover:bg-brand transition disabled:opacity-50"
                  >
                    {isSaving ? 'Kaydediliyor...' : 'Kaydet'}
                  </button>
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-6">
                  <h2 className="text-lg font-semibold text-text mb-6">Şifre Değiştir</h2>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-text-light mb-1">Mevcut Şifre</label>
                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-light mb-1">Yeni Şifre</label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-light mb-1">Yeni Şifre (Tekrar)</label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <button
                      onClick={handleChangePassword}
                      disabled={isSaving}
                      className="px-6 py-2 bg-brand text-white rounded-lg hover:bg-brand transition disabled:opacity-50"
                    >
                      {isSaving ? 'Güncelleniyor...' : 'Şifreyi Güncelle'}
                    </button>
                  </div>
                </div>

                <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-6">
                  <h2 className="text-lg font-semibold text-text mb-2">Oturum Açık Cihazlar</h2>
                  <p className="text-sm text-gray-500 mb-4">Hesabınıza bağlı cihazları görüntüleyin.</p>
                  
                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-secondary rounded-lg">
                          <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-medium text-text">Bu Cihaz</p>
                          <p className="text-sm text-gray-500">Aktif</p>
                        </div>
                      </div>
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">Mevcut</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-text mb-6">Bildirim Tercihleri</h2>
                
                <div className="space-y-6">
                  {message.text && (
                    <div className={`p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {message.text}
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-text">Email Bildirimleri</p>
                      <p className="text-sm text-gray-500">Önemli güncellemeleri email ile alın</p>
                    </div>
                    <button
                      onClick={() => setEmailNotifications(!emailNotifications)}
                      className={`relative w-12 h-6 rounded-full transition ${emailNotifications ? 'bg-brand' : 'bg-gray-300'}`}
                    >
                      <span className={`absolute top-1 left-1 w-4 h-4 bg-background-light rounded-full transition-transform ${emailNotifications ? 'translate-x-6' : ''}`}></span>
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-text">Push Bildirimleri</p>
                      <p className="text-sm text-gray-500">Tarayıcı bildirimleri alın</p>
                    </div>
                    <button
                      onClick={() => setPushNotifications(!pushNotifications)}
                      className={`relative w-12 h-6 rounded-full transition ${pushNotifications ? 'bg-brand' : 'bg-gray-300'}`}
                    >
                      <span className={`absolute top-1 left-1 w-4 h-4 bg-background-light rounded-full transition-transform ${pushNotifications ? 'translate-x-6' : ''}`}></span>
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-text">SMS Bildirimleri</p>
                      <p className="text-sm text-gray-500">SMS ile bildirim alın</p>
                    </div>
                    <button
                      onClick={() => setSmsNotifications(!smsNotifications)}
                      className={`relative w-12 h-6 rounded-full transition ${smsNotifications ? 'bg-brand' : 'bg-gray-300'}`}
                    >
                      <span className={`absolute top-1 left-1 w-4 h-4 bg-background-light rounded-full transition-transform ${smsNotifications ? 'translate-x-6' : ''}`}></span>
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-text">Pazarlama Emailleri</p>
                      <p className="text-sm text-gray-500">Kampanya ve fırsatlardan haberdar olun</p>
                    </div>
                    <button
                      onClick={() => setMarketingEmails(!marketingEmails)}
                      className={`relative w-12 h-6 rounded-full transition ${marketingEmails ? 'bg-brand' : 'bg-gray-300'}`}
                    >
                      <span className={`absolute top-1 left-1 w-4 h-4 bg-background-light rounded-full transition-transform ${marketingEmails ? 'translate-x-6' : ''}`}>                      </span>
                    </button>
                  </div>
                </div>
                
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={handleSaveNotifications}
                    disabled={isSaving}
                    className="px-6 py-2 bg-brand text-white rounded-lg hover:bg-brand transition disabled:opacity-50"
                  >
                    {isSaving ? 'Kaydediliyor...' : 'Kaydet'}
                  </button>
                </div>
              </div>
            )}

            {/* Privacy Tab */}
            {activeTab === 'privacy' && (
              <div className="space-y-6">
                <div className="bg-background-light rounded-lg shadow-sm border border-gray-200 p-6">
                  <h2 className="text-lg font-semibold text-text mb-6">Gizlilik Ayarları</h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between py-3 border-b border-gray-100">
                      <div>
                        <p className="font-medium text-text">Profil Görünürlüğü</p>
                        <p className="text-sm text-gray-500">Profilinizi herkese açık yapın</p>
                      </div>
                      <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent">
                        <option>Herkese Açık</option>
                        <option>Sadece Takipçiler</option>
                        <option>Gizli</option>
                      </select>
                    </div>
                    
                    <div className="flex items-center justify-between py-3 border-b border-gray-100">
                      <div>
                        <p className="font-medium text-text">Aktivite Durumu</p>
                        <p className="text-sm text-gray-500">Çevrimiçi durumunuzu gösterin</p>
                      </div>
                      <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heading focus:border-transparent">
                        <option>Göster</option>
                        <option>Gizle</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="bg-background-light rounded-lg shadow-sm border border-red-200 p-6">
                  <h2 className="text-lg font-semibold text-red-600 mb-2">Tehlikeli Bölge</h2>
                  <p className="text-sm text-gray-500 mb-4">Bu işlemler geri alınamaz. Lütfen dikkatli olun.</p>
                  
                  <button
                    onClick={handleDeleteAccount}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                  >
                    Hesabı Sil
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

