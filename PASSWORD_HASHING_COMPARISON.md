# SHA-256 vs Bcrypt - Parola Hashleme Karşılaştırması

## Kısa Cevap: **Bcrypt daha güvenli!** ✅

SHA-256 parola hashleme için **uygun değildir**. Bcrypt parola hashleme için özel olarak tasarlanmıştır.

## Detaylı Karşılaştırma

### SHA-256

**Özellikler:**
- ⚡ **Çok hızlı** (nanosaniyeler)
- 🔓 **Brute-force'a karşı zayıf**
- 🚫 **Salt yok** (manuel eklenmeli)
- 🚫 **Work factor yok** (yavaşlatma yok)
- 📊 **Genel amaçlı hash** (dosya bütünlüğü, imza vb. için)

**Sorunlar:**
1. **Çok hızlı**: GPU ile saniyede milyarlarca hash denenebilir
2. **Rainbow table saldırıları**: Yaygın şifreler için hazır tablolar var
3. **Parola için tasarlanmamış**: Güvenlik açıklarına karşı dirençsiz

**Örnek:**
```javascript
// SHA-256 - ÇOK HIZLI (tehlikeli!)
const hash = crypto.createHash('sha256').update(password).digest('hex')
// Saniyede milyarlarca deneme yapılabilir
```

### Bcrypt

**Özellikler:**
- 🐌 **Yavaş** (100-400ms) - Bu iyi bir şey!
- 🛡️ **Brute-force'a karşı güçlü**
- ✅ **Otomatik salt** (her hash için unique)
- ✅ **Work factor** (yavaşlatma mekanizması)
- 🔒 **Parola hashleme için özel tasarım**

**Avantajlar:**
1. **Yavaşlatma**: 10 rounds = 2^10 = 1024 iterasyon
2. **GPU direnci**: CPU-intensive, GPU ile hızlandırma zor
3. **Adaptive**: Zamanla work factor artırılabilir
4. **Otomatik salt**: Her şifre için farklı salt

**Örnek:**
```javascript
// Bcrypt - YAVAŞ (güvenli!)
const hash = await bcrypt.hash(password, 10)
// Saniyede sadece ~10 deneme yapılabilir
```

## Güvenlik Karşılaştırması

### Brute-Force Saldırısı Senaryosu

**SHA-256 ile:**
- GPU: **~1 milyar hash/saniye**
- 8 karakter şifre: **~1 saniyede kırılabilir**
- 12 karakter şifre: **~1 günde kırılabilir**

**Bcrypt (10 rounds) ile:**
- CPU: **~10 hash/saniye**
- 8 karakter şifre: **~3 yıl**
- 12 karakter şifre: **~milyonlarca yıl**

### Rainbow Table Saldırıları

**SHA-256:**
- ❌ Yaygın şifreler için hazır tablolar mevcut
- ❌ Salt yoksa anında kırılabilir
- ❌ Salt olsa bile çok hızlı denenebilir

**Bcrypt:**
- ✅ Her hash için unique salt
- ✅ Yavaş olduğu için tablo oluşturma pratik değil
- ✅ Her deneme yavaş olduğu için brute-force zor

## Performans Karşılaştırması

| Özellik | SHA-256 | Bcrypt (10 rounds) |
|---------|---------|-------------------|
| Hash Süresi | ~0.001ms | ~100ms |
| Saniyede Hash | ~1,000,000,000 | ~10 |
| GPU Direnci | ❌ Zayıf | ✅ Güçlü |
| Salt | Manuel | Otomatik |
| Work Factor | ❌ Yok | ✅ Var |

## Gerçek Dünya Örnekleri

### SHA-256 Kullanımı (Yanlış!)

```javascript
// ❌ TEHLİKELİ - Kullanmayın!
const crypto = require('crypto')
const password = 'userPassword123'
const hash = crypto.createHash('sha256').update(password).digest('hex')
// Hash: a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3
// Bu hash çok hızlı kırılabilir!
```

### Bcrypt Kullanımı (Doğru!)

```javascript
// ✅ GÜVENLİ - Kullanın!
const bcrypt = require('bcryptjs')
const password = 'userPassword123'
const hash = await bcrypt.hash(password, 10)
// Hash: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
// Bu hash kırılması çok zor!
```

## Neden SHA-256 Parola İçin Uygun Değil?

1. **Çok Hızlı**: GPU ile saniyede milyarlarca deneme
2. **Tasarım Amacı**: Parola değil, veri bütünlüğü için
3. **Yavaşlatma Yok**: Work factor mekanizması yok
4. **Salt Yönetimi**: Manuel yönetim gerekir, hatalara açık

## Modern Alternatifler

Bcrypt'ten daha güvenli alternatifler:

1. **Argon2** ⭐ (En güvenli)
   - 2015 Password Hashing Competition birincisi
   - GPU ve ASIC saldırılarına karşı en güçlü
   - Memory-hard (RAM kullanımı yüksek)

2. **scrypt**
   - Memory-hard
   - GPU saldırılarına karşı dirençli

3. **PBKDF2**
   - Bcrypt'ten daha eski
   - Yineleme sayısı ayarlanabilir
   - Bcrypt kadar güçlü değil

## Sonuç

| Kriter | SHA-256 | Bcrypt |
|--------|---------|--------|
| **Parola Hashleme** | ❌ Uygun değil | ✅ Uygun |
| **Güvenlik** | ⚠️ Zayıf | ✅ Güçlü |
| **Hız** | ⚡ Çok hızlı | 🐌 Yavaş (iyi!) |
| **Önerilen** | ❌ Hayır | ✅ Evet |

**Kesin Cevap: Bcrypt SHA-256'dan çok daha güvenlidir parola hashleme için!**

SHA-256 dosya hashleme, dijital imzalar, blockchain gibi alanlar için uygundur, ama **asla parola hashleme için kullanılmamalıdır**.

