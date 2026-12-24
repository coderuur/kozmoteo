'use client';

import React, { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const DISMISS_KEY = 'kozmo_pwa_install_dismissed_at';
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 gün

export const PwaRegistrar: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIosSafari, setIsIosSafari] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [isStandalone, setIsStandalone] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [autoHidden, setAutoHidden] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // 1. Service Worker kaydı
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
          // Tarayıcı SW desteklemiyor veya engelli — sessiz devam et
        });
      });
    }

    // 2. Zaten uygulama (standalone) modunda açıldıysa kurulum çubuğunu gösterme
    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);
    if (standalone) return;

    // 3. Yakın zamanda kapatıldıysa tekrar rahatsız etme
    let recentlyDismissed = false;
    try {
      const rawTs = localStorage.getItem(DISMISS_KEY);
      if (rawTs && Date.now() - Number(rawTs) < DISMISS_COOLDOWN_MS) {
        recentlyDismissed = true;
      }
    } catch {}
    setDismissed(recentlyDismissed);

    // 4. iOS Safari tespiti (iOS beforeinstallprompt desteklemez; 2 adımlı rehber gösteririz)
    const ua = window.navigator.userAgent || '';
    const isIos = /iPad|iPhone|iPod/.test(ua) && !(window as Window & { MSStream?: unknown }).MSStream;
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
    if (isIos && isSafari) {
      setIsIosSafari(true);
    }

    // 5. Android / Chrome / Edge kurulum olayını yakala
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
      setShowIosGuide(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  // Kurulum pop-up'ı göründükten 2 saniye sonra yumuşak şekilde kaybolur (kullanıcı dokunmadıysa)
  useEffect(() => {
    if (isStandalone || dismissed || autoHidden) return;
    if (!deferredPrompt && !isIosSafari) return;
    if (showIosGuide || installing) return;

    const fadeTimer = window.setTimeout(() => {
      setIsFadingOut(true);
    }, 2000);

    const hideTimer = window.setTimeout(() => {
      setAutoHidden(true);
    }, 2320);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [isStandalone, dismissed, autoHidden, deferredPrompt, isIosSafari, showIosGuide, installing]);

  const handleDismiss = () => {
    setDismissed(true);
    setShowIosGuide(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {}
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      setInstalling(true);
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          setDeferredPrompt(null);
          setIsStandalone(true);
        }
      } catch {
        // Kullanıcı iptal etti
      } finally {
        setInstalling(false);
      }
      return;
    }
    if (isIosSafari) {
      setShowIosGuide((v) => !v);
    }
  };

  if (isStandalone || dismissed || autoHidden) return null;
  if (!deferredPrompt && !isIosSafari) return null;

  return (
    <div
      className="kozmo-pwa-install-wrap"
      style={{
        opacity: isFadingOut ? 0 : 1,
        transform: isFadingOut ? 'translateY(10px)' : 'translateY(0)',
        transition: 'opacity 0.32s ease, transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)',
        pointerEvents: isFadingOut ? 'none' : 'auto',
      }}
    >
      {showIosGuide && (
        <div
          style={{
            marginBottom: '8px',
            backgroundColor: '#111018',
            border: '1px solid rgba(214, 180, 108, 0.42)',
            borderRadius: '12px',
            padding: '12px 14px',
            width: '280px',
            maxWidth: 'calc(100vw - 32px)',
            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.72)',
          }}
        >
          <div style={{ fontSize: '12px', color: '#ead29c', fontWeight: 600, marginBottom: '6px' }}>
            iPhone / iPad Ana Ekrana Ekle
          </div>
          <ol style={{ margin: 0, paddingLeft: '16px', fontSize: '11.5px', color: '#cbd5e1', lineHeight: 1.55 }}>
            <li>Alt bardaki <strong>Paylaş</strong> simgesine dokun.</li>
            <li>Listeden <strong>Ana Ekrana Ekle</strong> seçeneğini seç.</li>
          </ol>
        </div>
      )}

      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: '#111018',
          border: '1px solid rgba(214, 180, 108, 0.38)',
          borderRadius: '10px',
          padding: '7px 10px',
          boxShadow: '0 10px 28px rgba(0, 0, 0, 0.6)',
        }}
      >
        <img
          src="/icon-192.png"
          alt="Kozmos"
          width={22}
          height={22}
          style={{ borderRadius: '6px', flexShrink: 0 }}
        />
        <button
          type="button"
          disabled={installing}
          onClick={handleInstallClick}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#ead29c',
            fontSize: '12px',
            fontWeight: 600,
            cursor: installing ? 'wait' : 'pointer',
            padding: '2px 4px',
            whiteSpace: 'nowrap',
          }}
        >
          {installing ? 'Kuruluyor...' : isIosSafari && !deferredPrompt ? 'Ana Ekrana Ekle' : 'Uygulamayı Kur'}
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Kurulum önerisini kapat"
          style={{
            background: 'transparent',
            border: 'none',
            color: '#9e99a8',
            fontSize: '13px',
            cursor: 'pointer',
            padding: '2px 4px',
            lineHeight: 1,
          }}
        >
          ✕
        </button>
      </div>
    </div>
  );
};
