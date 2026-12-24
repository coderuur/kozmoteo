import type { Metadata, Viewport } from 'next'
import './globals.css'
import { MotionPolish } from '../components/MotionPolish'
import { PwaRegistrar } from '../components/PwaRegistrar'

export const viewport: Viewport = {
  themeColor: '#09080d',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export const metadata: Metadata = {
  title: 'Kozmos',
  description: 'Bilinçaltı Felsefi ve Ontolojik İnanç Haritası',
  applicationName: 'Kozmos',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Kozmos',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon-512.png', type: 'image/png', sizes: '512x512' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body>
        <div className="kozmo-grain" aria-hidden="true" />
        <MotionPolish />
        <PwaRegistrar />
        {children}
      </body>
    </html>
  )
}
