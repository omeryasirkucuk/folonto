// SMS gönderme servisi
// Türkiye için Netgsm veya başka bir SMS servisi kullanılabilir

export async function sendVerificationSMS(phone: string, code: string) {
  try {
    const netgsmUsername = process.env.NETGSM_USERNAME
    const netgsmPassword = process.env.NETGSM_PASSWORD
    const netgsmMsgId = process.env.NETGSM_MSG_ID || '1'

    // Development modunda veya SMS servisi yapılandırılmamışsa console'a yazdır
    if (process.env.NODE_ENV === 'development' || !netgsmUsername || !netgsmPassword) {
      console.log(`📱 SMS Gönderildi (Test Modu): ${phone} - Kod: ${code}`)
      if (!netgsmUsername || !netgsmPassword) {
        console.warn('⚠️ Netgsm credentials not configured. SMS will not be sent in production.')
      }
      return { success: true, message: 'SMS sent (test mode)' }
    }

    // Telefon numarasını temizle (sadece rakamlar)
    const cleanPhone = phone.replace(/\D/g, '')
    // Türkiye telefon numarası formatına çevir (90 ile başlamalı)
    const formattedPhone = cleanPhone.startsWith('0') 
      ? '90' + cleanPhone.substring(1)
      : cleanPhone.startsWith('90')
      ? cleanPhone
      : '90' + cleanPhone

    const message = `Folonto doğrulama kodunuz: ${code}. Bu kod 10 dakika geçerlidir.`

    // Netgsm API çağrısı
    const url = `https://api.netgsm.com.tr/sms/send/get?usercode=${encodeURIComponent(netgsmUsername)}&password=${encodeURIComponent(netgsmPassword)}&gsmno=${formattedPhone}&message=${encodeURIComponent(message)}&msgheader=${netgsmMsgId}`
    
    const response = await fetch(url)
    const result = await response.text()
    
    // Netgsm başarılı yanıtı "00" ile başlar
    if (result.startsWith('00')) {
      console.log(`✅ SMS sent successfully to ${phone}`)
      return { success: true, message: 'SMS sent', messageId: result }
    } else {
      console.error(`❌ Netgsm error: ${result}`)
      // Hata durumunda da development modunda başarılı say
      if (process.env.NODE_ENV === 'development') {
        console.log(`📱 SMS Gönderildi (Test Modu - Netgsm Error): ${phone} - Kod: ${code}`)
        return { success: true, message: 'SMS sent (test mode - Netgsm error)' }
      }
      return { success: false, error: `SMS gönderilemedi: ${result}` }
    }
  } catch (error) {
    console.error('SMS send error:', error)
    // Development modunda hata olsa bile başarılı say
    if (process.env.NODE_ENV === 'development') {
      console.log(`📱 SMS Gönderildi (Test Modu - Error): ${phone} - Kod: ${code}`)
      return { success: true, message: 'SMS sent (test mode - error)' }
    }
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

// Basit SMS servisi - Netgsm entegrasyonu için örnek
export async function sendSMSViaNetgsm(phone: string, message: string) {
  const username = process.env.NETGSM_USERNAME
  const password = process.env.NETGSM_PASSWORD
  const msgId = process.env.NETGSM_MSG_ID || '1'

  if (!username || !password) {
    throw new Error('Netgsm credentials not configured')
  }

  // Telefon numarasını formatla
  const cleanPhone = phone.replace(/\D/g, '')
  const formattedPhone = cleanPhone.startsWith('0') 
    ? '90' + cleanPhone.substring(1)
    : cleanPhone.startsWith('90')
    ? cleanPhone
    : '90' + cleanPhone

  const url = `https://api.netgsm.com.tr/sms/send/get?usercode=${username}&password=${password}&gsmno=${formattedPhone}&message=${encodeURIComponent(message)}&msgheader=${msgId}`

  try {
    const response = await fetch(url)
    const result = await response.text()
    
    // Netgsm başarılı yanıtı "00" ile başlar
    if (result.startsWith('00')) {
      return { success: true, messageId: result }
    } else {
      throw new Error(`Netgsm error: ${result}`)
    }
  } catch (error) {
    console.error('Netgsm API error:', error)
    throw error
  }
}

