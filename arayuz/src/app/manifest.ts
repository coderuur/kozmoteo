import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Kozmos — Bilinçaltı İnanç & Keşif',
    short_name: 'Kozmos',
    description:
      '45 felsefi akım, rüya analizi, günlük burç & yükselen, Türk kahvesi falı, tarot ve anonim sohbet ağı.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#09080d',
    theme_color: '#09080d',
    lang: 'tr',
    categories: ['lifestyle', 'entertainment', 'social'],
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
