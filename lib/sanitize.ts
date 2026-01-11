// Enhanced HTML sanitization
// For production, consider using DOMPurify library for even stronger protection

export function sanitizeHtml(html: string): string {
  if (!html) return ''

  // Remove script tags and their content (including nested)
  html = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
  
  // Remove style tags (can contain XSS)
  html = html.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
  
  // Remove iframe, embed, object tags
  html = html.replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
  html = html.replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '')
  html = html.replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
  
  // Remove event handlers (onclick, onerror, onload, etc.)
  html = html.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '')
  html = html.replace(/\s*on\w+\s*=\s*[^\s>]*/gi, '')
  
  // Remove javascript: protocol (case insensitive)
  html = html.replace(/javascript:/gi, '')
  html = html.replace(/data:text\/html/gi, '')
  html = html.replace(/vbscript:/gi, '')
  html = html.replace(/file:/gi, '')
  
  // Remove expression() in CSS (IE vulnerability)
  html = html.replace(/expression\s*\(/gi, '')
  
  // Remove dangerous attributes
  html = html.replace(/\s*style\s*=\s*["'][^"']*expression[^"']*["']/gi, '')
  
  // Remove base64 encoded data URLs that could be dangerous
  html = html.replace(/data:\s*text\/html[^,]*base64[^"'>]*/gi, '')
  
  return html.trim()
}

export function sanitizeText(text: string): string {
  if (!text) return ''
  
  // Escape HTML entities
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .trim()
}

export function sanitizeUrl(url: string | null | undefined): string | null {
  if (!url) return null
  
  // Only allow http, https protocols
  const trimmed = url.trim()
  if (!trimmed.match(/^https?:\/\//i)) {
    return null
  }
  
  return trimmed
}

