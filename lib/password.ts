// Password Hashing and Validation Utilities
import bcrypt from 'bcryptjs'

// Salt rounds - 10 is a good balance between security and performance
// Higher values (12-15) are more secure but slower
// For production, consider using 12 rounds
const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10')

/**
 * Hash a password using bcrypt
 * @param password Plain text password
 * @returns Hashed password
 */
export async function hashPassword(password: string): Promise<string> {
  try {
    const hashed = await bcrypt.hash(password, SALT_ROUNDS)
    return hashed
  } catch (error) {
    throw new Error('Şifre hashleme hatası')
  }
}

/**
 * Compare a plain text password with a hashed password
 * Uses constant-time comparison to prevent timing attacks
 * @param password Plain text password
 * @param hashedPassword Hashed password from database
 * @returns true if passwords match, false otherwise
 */
export async function comparePassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  try {
    // bcrypt.compare already uses constant-time comparison
    const isMatch = await bcrypt.compare(password, hashedPassword)
    return isMatch
  } catch (error) {
    // Always return false on error to prevent information leakage
    return false
  }
}

/**
 * Validate password strength
 * @param password Password to validate
 * @returns Object with isValid and errors array
 */
export function validatePasswordStrength(password: string): {
  isValid: boolean
  errors: string[]
  strength: 'weak' | 'medium' | 'strong'
} {
  const errors: string[] = []
  let strength: 'weak' | 'medium' | 'strong' = 'weak'
  let score = 0

  // Minimum length
  if (password.length < 6) {
    errors.push('Şifre en az 6 karakter olmalıdır')
  } else {
    score += 1
  }

  // Maximum length (prevent DoS)
  if (password.length > 128) {
    errors.push('Şifre çok uzun (maksimum 128 karakter)')
  }

  // Has uppercase letter
  if (/[A-Z]/.test(password)) {
    score += 1
  } else {
    errors.push('Şifre en az bir büyük harf içermelidir')
  }

  // Has lowercase letter
  if (/[a-z]/.test(password)) {
    score += 1
  } else {
    errors.push('Şifre en az bir küçük harf içermelidir')
  }

  // Has number
  if (/\d/.test(password)) {
    score += 1
  } else {
    errors.push('Şifre en az bir rakam içermelidir')
  }

  // Has special character
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    score += 1
  } else {
    errors.push('Şifre en az bir özel karakter içermelidir (!@#$%^&* vb.)')
  }

  // Length bonus
  if (password.length >= 12) {
    score += 1
  }

  // Determine strength
  if (score >= 5) {
    strength = 'strong'
  } else if (score >= 3) {
    strength = 'medium'
  }

  // For basic validation, only check minimum length
  // Full strength validation is optional
  const isValid = password.length >= 6 && password.length <= 128

  return {
    isValid,
    errors: isValid ? [] : errors, // Only return errors if invalid
    strength,
  }
}

/**
 * Check if password is in common passwords list (optional)
 * In production, use a larger list or external service
 */
const COMMON_PASSWORDS = [
  'password',
  '123456',
  '12345678',
  'qwerty',
  'abc123',
  'password1',
  'admin',
  'letmein',
  'welcome',
  'monkey',
  '1234567',
  '1234567890',
  'qwerty123',
  'password123',
]

export function isCommonPassword(password: string): boolean {
  return COMMON_PASSWORDS.includes(password.toLowerCase())
}

/**
 * Generate a secure random password (for password reset tokens, etc.)
 */
export function generateSecureToken(length: number = 32): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let token = ''
  const randomValues = new Uint8Array(length)
  crypto.getRandomValues(randomValues)
  
  for (let i = 0; i < length; i++) {
    token += chars[randomValues[i] % chars.length]
  }
  
  return token
}

