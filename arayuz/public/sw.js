/* Kozmos Güvenli Service Worker (v1)
 * Güvenlik politikası:
 * - /api/* rotaları, WebSocket istekleri, POST/PUT/DELETE ve yetkili oturum verileri ASLA önbelleğe alınmaz.
 * - Sayfa gezinmelerinde (HTML) her zaman Network-First uygulanır; yalnızca internet yoksa offline.html gösterilir.
 * - Yalnızca herkese açık, statik arayüz dosyaları (/_next/static/* ve ikonlar) önbelleklenir.
 */

const CACHE_NAME = 'kozmos-static-v1';
const OFFLINE_URL = '/offline.html';
const PRECACHE_ASSETS = [
  OFFLINE_URL,
  '/icon-192.png',
  '/icon-512.png',
  '/apple-icon.png',
  '/favicon.ico',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Farklı origin (harici backend API, Google OAuth, vb.) ve tüm /api/* isteklerini asla yakalama/önbellekleme
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/ws/')) return;
  if (req.headers.get('authorization')) return;

  // HTML sayfa gezinmeleri: Her zaman önce ağ (güncel sürüm anında gelsin), ağ yoksa offline.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.match(OFFLINE_URL))
    );
    return;
  }

  // Yalnızca değişmez statik varlıklar: önbellekten hızlı sun, arka planda güncelle
  const isStaticAsset =
    url.pathname.startsWith('/_next/static/') ||
    url.pathname === '/icon-192.png' ||
    url.pathname === '/icon-512.png' ||
    url.pathname === '/apple-icon.png' ||
    url.pathname === '/favicon.ico' ||
    url.pathname === '/icon.svg';

  if (isStaticAsset) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        });
      })
    );
  }
});
