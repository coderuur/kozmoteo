import type { Metadata, Viewport } from 'next'
import './globals.css'
import { MotionPolish } from '../components/MotionPolish'

export const viewport: Viewport = {
  themeColor: '#07060c',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export const metadata: Metadata = {
  title: 'Kozmo-Teo | Bilinçaltı Teolojik & Ontolojik Harita',
  description: 'Bilinçaltı Teolojik ve Ontolojik İnanç Eşleştirme Motoru',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.png', type: 'image/png', sizes: '32x32' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-icon.png',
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
        {children}
      </body>
    </html>
  )
}
