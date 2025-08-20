import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import { Toaster } from '@/components/ui/toaster'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'cyberGuard - Advanced Cybersecurity Platform',
  description: 'Production-grade cybersecurity platform for threat detection, analysis, and defense automation',
  keywords: 'cybersecurity, threat detection, security analysis, AI security, cyber defense',
  authors: [{ name: 'cyberGuard Team' }],
  creator: 'cyberGuard',
  publisher: 'cyberGuard',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://cyberguard.app',
    title: 'cyberGuard - Advanced Cybersecurity Platform',
    description: 'Production-grade cybersecurity platform for threat detection, analysis, and defense automation',
    siteName: 'cyberGuard',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'cyberGuard - Advanced Cybersecurity Platform',
    description: 'Production-grade cybersecurity platform for threat detection, analysis, and defense automation',
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  )
}