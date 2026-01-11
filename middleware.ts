import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'
import { securityHeaders } from './middleware.security'

export default withAuth(
  function middleware(req) {
    // Apply security headers first
    let response = securityHeaders(req)
    // Google ile giriş yapan ve telefonu doğrulanmamış kullanıcıları yönlendir
    const token = req.nextauth.token
    const pathname = req.nextUrl.pathname

    // Telefon doğrulama sayfasından kaçın
    if (pathname === '/verify-phone') {
      return response
    }

    // "Şimdilik atla" cookie'sini kontrol et
    const skipPhoneVerification = req.cookies.get('skip_phone_verification')?.value === 'true'

    // Eğer telefon doğrulanmamışsa ve Google ile giriş yapmışsa
    if (token && !token.phoneVerified && !skipPhoneVerification && pathname !== '/verify-phone') {
      // Login ve register sayfalarından kaçın
      if (pathname.startsWith('/login') || pathname.startsWith('/register')) {
        return response
      }
      // Public sayfalardan kaçın (ana sayfa, listing detayları vb.)
      const publicPaths = ['/', '/listings', '/listing', '/category', '/search', '/requests', '/request', '/user', '/cookie-policy']
      if (publicPaths.some(path => pathname.startsWith(path))) {
        return response
      }
      // Diğer sayfalarda telefon doğrulama sayfasına yönlendir
      const redirect = NextResponse.redirect(new URL('/verify-phone', req.url))
      // Apply security headers to redirect
      return securityHeaders(req)
    }

    return response
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Public sayfalar
        const publicPaths = ['/login', '/register', '/', '/listings', '/listing', '/category', '/search', '/requests', '/request', '/user', '/cookie-policy']
        const pathname = req.nextUrl.pathname

        // Public path'lerde herkes erişebilir
        if (publicPaths.some(path => pathname.startsWith(path))) {
          return true
        }

        // Diğer sayfalarda token gerekli
        return !!token
      },
    },
  }
)

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}

