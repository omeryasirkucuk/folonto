/**
 * Session storage utilities for tracking anonymous users
 */

const SESSION_ID_KEY = 'folonto_session_id'
const SESSION_EXPIRY_DAYS = 30

export function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return ''

  let sessionId = localStorage.getItem(SESSION_ID_KEY)

  if (!sessionId) {
    // Generate a unique session ID
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`
    localStorage.setItem(SESSION_ID_KEY, sessionId)
    
    // Set expiry (clean up old sessions)
    const expiry = new Date()
    expiry.setDate(expiry.getDate() + SESSION_EXPIRY_DAYS)
    localStorage.setItem(`${SESSION_ID_KEY}_expiry`, expiry.toISOString())
  } else {
    // Check if session expired
    const expiryStr = localStorage.getItem(`${SESSION_ID_KEY}_expiry`)
    if (expiryStr) {
      const expiry = new Date(expiryStr)
      if (expiry < new Date()) {
        // Session expired, create new one
        sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`
        localStorage.setItem(SESSION_ID_KEY, sessionId)
        const newExpiry = new Date()
        newExpiry.setDate(newExpiry.getDate() + SESSION_EXPIRY_DAYS)
        localStorage.setItem(`${SESSION_ID_KEY}_expiry`, newExpiry.toISOString())
      }
    }
  }

  return sessionId
}

