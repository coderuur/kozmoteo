'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { playTone } from '../lib/audio';
import { getStackGameUrl } from '../lib/api';

interface MobileBottomNavProps {
  isLoggedIn: boolean;
  username?: string;
  pendingFriendCount: number;
  activeView: 'home' | 'quiz' | 'result';
  soundEnabled: boolean;
  onGoHome: () => void;
  onOpenPortal: (kind: 'dream' | 'zodiac' | 'tarot' | 'coffee') => void;
  onOpenConfessions: () => void;
  onOpenFriends: () => void;
  onOpenProfileOrAuth: () => void;
}

const PORTAL_ITEMS: { kind: 'dream' | 'zodiac' | 'tarot' | 'coffee'; title: string; desc: string }[] = [
  { kind: 'dream', title: 'Rüya Analizi', desc: 'Sembolik & Jungcu rüya çözümü' },
  { kind: 'zodiac', title: 'Burç & Yükselen', desc: 'Günlük yorum & 81 il yükselen' },
  { kind: 'tarot', title: 'Tarot Falı', desc: 'Yarım ay masa & niyetli yorum' },
  { kind: 'coffee', title: 'Kahve Falı', desc: 'Çok açılı gerçek fincan okuması' },
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  isLoggedIn,
  username,
  pendingFriendCount,
  activeView,
  soundEnabled,
  onGoHome,
  onOpenPortal,
  onOpenConfessions,
  onOpenFriends,
  onOpenProfileOrAuth,
}) => {
  const [portalSheetOpen, setPortalSheetOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Aktif test çözülürken tam ekran odak için alt bar gizlenir
  if (!mounted || activeView === 'quiz') return null;

  return createPortal(
    <>
      {/* Mobil Portallar Alt Çekmecesi (Bottom Sheet) */}
      {portalSheetOpen && (
        <div
          className="kozmo-mobile-sheet-backdrop"
          onClick={() => setPortalSheetOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Kozmos Portalları"
        >
          <div
            className="kozmo-mobile-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="kozmo-mobile-sheet-handle" aria-hidden="true" />
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px',
              }}
            >
              <span className="kozmo-serif" style={{ fontSize: '16px', color: '#ead29c', fontWeight: 500 }}>
                Keşif Portalları
              </span>
              <button
                type="button"
                onClick={() => setPortalSheetOpen(false)}
                aria-label="Kapat"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#9e99a8',
                  fontSize: '18px',
                  padding: '4px 8px',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: '10px',
              }}
            >
              {PORTAL_ITEMS.map((item) => (
                <button
                  key={item.kind}
                  type="button"
                  onClick={() => {
                    playTone(460, 'sine', 0.14, soundEnabled);
                    setPortalSheetOpen(false);
                    onOpenPortal(item.kind);
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '14px 12px',
                    borderRadius: '12px',
                    backgroundColor: '#161421',
                    border: '1px solid rgba(214, 180, 108, 0.28)',
                    color: '#f2efe9',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    minHeight: '76px',
                  }}
                >
                  <span className="kozmo-serif" style={{ fontSize: '14.5px', color: '#ead29c', fontWeight: 600 }}>
                    {item.title}
                  </span>
                  <span style={{ fontSize: '11.5px', color: '#9e99a8', lineHeight: 1.35 }}>
                    {item.desc}
                  </span>
                </button>
              ))}
            </div>
            <a
              href={getStackGameUrl(username)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                playTone(520, 'sine', 0.12, soundEnabled);
                setPortalSheetOpen(false);
              }}
              style={{
                marginTop: '10px',
                padding: '11px 14px',
                borderRadius: '12px',
                backgroundColor: '#161421',
                border: '1px solid rgba(214, 180, 108, 0.28)',
                color: '#f2efe9',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              <span style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span className="kozmo-serif" style={{ fontSize: '14px', color: '#ead29c', fontWeight: 600 }}>
                  Kozmos Stack
                </span>
                <span style={{ fontSize: '11px', color: '#9e99a8' }}>
                  Biraz mola ver, bakalım kozmik kuleni kurabilecek misin?
                </span>
              </span>
              <span style={{ fontSize: '11px', color: '#ead29c', fontWeight: 600, whiteSpace: 'nowrap' }}>
                Oyna ↗
              </span>
            </a>
          </div>
        </div>
      )}

      {/* Mobil Native Alt Sekme Çubuğu (Yalnızca <= 768px görünür) */}
      <nav className="kozmo-mobile-nav" aria-label="Alt Mobil Gezinme">
        <button
          type="button"
          className={`kozmo-mobile-nav-btn ${activeView === 'home' && !portalSheetOpen ? 'is-active' : ''}`}
          onClick={() => {
            setPortalSheetOpen(false);
            playTone(420, 'sine', 0.1, soundEnabled);
            onGoHome();
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
            <polygon points="12,7 14,12 12,17 10,12" stroke="currentColor" strokeWidth="1.3" />
          </svg>
          <span>Keşfet</span>
        </button>

        <button
          type="button"
          className={`kozmo-mobile-nav-btn ${portalSheetOpen ? 'is-active' : ''}`}
          onClick={() => {
            playTone(460, 'sine', 0.1, soundEnabled);
            setPortalSheetOpen((v) => !v);
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
            <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
            <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
            <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span>Portallar</span>
        </button>

        <button
          type="button"
          className="kozmo-mobile-nav-btn"
          onClick={() => {
            setPortalSheetOpen(false);
            playTone(440, 'sine', 0.1, soundEnabled);
            onOpenConfessions();
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 6.5C5 5.4 5.9 4.5 7 4.5H17C18.1 4.5 19 5.4 19 6.5V14.5C19 15.6 18.1 16.5 17 16.5H10.5L6.5 19.5V16.5H7C5.9 16.5 5 15.6 5 14.5V6.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
          <span>Fısıltılar</span>
        </button>

        <button
          type="button"
          className="kozmo-mobile-nav-btn"
          onClick={() => {
            setPortalSheetOpen(false);
            playTone(480, 'sine', 0.1, soundEnabled);
            onOpenFriends();
          }}
          style={{ position: 'relative' }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="9" cy="9" r="3.2" stroke="currentColor" strokeWidth="1.5" />
            <path d="M3.5 18.5C4.2 15.6 6.4 14.2 9 14.2C11.6 14.2 13.8 15.6 14.5 18.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="16.5" cy="9.8" r="2.4" stroke="currentColor" strokeWidth="1.4" />
            <path d="M16.5 14.6C18.3 14.7 19.8 15.8 20.5 18" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <span>Sohbet</span>
          {pendingFriendCount > 0 && (
            <span className="kozmo-mobile-nav-badge">{pendingFriendCount}</span>
          )}
        </button>

        <button
          type="button"
          className="kozmo-mobile-nav-btn"
          onClick={() => {
            setPortalSheetOpen(false);
            playTone(460, 'sine', 0.1, soundEnabled);
            onOpenProfileOrAuth();
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="8.5" r="3.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M5 19C6 15.8 8.6 14.2 12 14.2C15.4 14.2 18 15.8 19 19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span>{isLoggedIn ? (username ? `@${username.slice(0, 8)}` : 'Profil') : 'Giriş'}</span>
        </button>
      </nav>
    </>,
    document.body
  );
};
