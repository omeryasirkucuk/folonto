import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Providers from '@/components/Providers'
import FloatingActionButton from '@/components/FloatingActionButton'
import CookieConsent from '@/components/CookieConsent'
import PageViewTracker from '@/components/PageViewTracker'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'Folonto - Öneri Paylaşım Platformu',
    template: '%s | Folonto',
  },
  description: 'İnsanların birbirine öneriler paylaştığı platform. Ücretsiz veya ücretli önerilerle değerli içeriklere ulaşın.',
  keywords: ['öneri', 'paylaşım', 'platform', 'ürün önerileri', 'hizmet önerileri', 'mekan önerileri'],
  authors: [{ name: 'Folonto' }],
  creator: 'Folonto',
  publisher: 'Folonto',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'http://localhost:3000'),
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    url: '/',
    siteName: 'Folonto',
    title: 'Folonto - Öneri Paylaşım Platformu',
    description: 'İnsanların birbirine öneriler paylaştığı platform. Ücretsiz veya ücretli önerilerle değerli içeriklere ulaşın.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Folonto - Öneri Paylaşım Platformu',
    description: 'İnsanların birbirine öneriler paylaştığı platform.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="tr">
      <body className={inter.className}>
        <Providers>
          <Header />
          <main className="min-h-screen bg-background-light">
            {children}
          </main>
          <FloatingActionButton />
          <CookieConsent />
          <PageViewTracker />
          <Footer />
        </Providers>
      </body>
    </html>
  )
}

