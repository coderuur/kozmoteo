'use client';

import React from 'react';

export interface PartialPartnerProfile {
  username: string;
  archetype: string;
  belief_name?: string | null;
  vector_5d?: number[] | null;
  is_verified?: boolean;
  compatibility?: number;
  member_since?: string | null;
  is_ai_companion?: boolean;
}

interface PartialProfileCardProps {
  profile: PartialPartnerProfile;
  onClose: () => void;
  actionButton?: React.ReactNode;
}

const DIM_LABELS = [
  { label: 'Tektanrı / Aşkınlık', color: '#d6b46c' },
  { label: 'Ritüel & Tefekkür', color: '#c97a63' },
  { label: 'Ölümsüzlük & Devamlılık', color: '#8ec5b2' },
  { label: 'Gelenek & İlke', color: '#b497d6' },
  { label: 'Doğa & Kozmik Bağ', color: '#6fa894' },
];

export const PartialProfileCard: React.FC<PartialProfileCardProps> = ({
  profile,
  onClose,
  actionButton,
}) => {
  const initials = (profile.username || 'K').replace(/^@/, '').slice(0, 2).toUpperCase();

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(6, 5, 10, 0.86)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 100020,
        padding: '16px',
        boxSizing: 'border-box',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent=""
        style={{
          width: '100%',
          maxWidth: '440px',
          maxHeight: '88vh',
          overflowY: 'auto',
          backgroundColor: '#110f1a',
          border: '1px solid rgba(214, 180, 108, 0.45)',
          borderRadius: '16px',
          padding: '22px 18px',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.92)',
          position: 'relative',
          boxSizing: 'border-box',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Profili Kapat"
          style={{
            position: 'absolute',
            top: '12px',
            right: '14px',
            background: 'transparent',
            border: 'none',
            color: '#94a3b8',
            fontSize: '19px',
            cursor: 'pointer',
            padding: '4px 8px',
          }}
        >
          ✕
        </button>

        {/* Üst Kimlik Özeti */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
          <div
            className="kozmo-serif"
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: 'linear-gradient(145deg, #251e34 0%, #141020 100%)',
              border: '1.5px solid #d6b46c',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFE699',
              fontSize: '19px',
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {initials}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '10px', color: '#d6b46c', letterSpacing: '1.4px', textTransform: 'uppercase', fontWeight: 700 }}>
              Kozmos Profil Özeti
            </div>
            <h4 className="kozmo-serif" style={{ margin: '2px 0 4px 0', color: '#FFE699', fontSize: '20px', wordBreak: 'break-word' }}>
              @{profile.username}
            </h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
              <span
                style={{
                  fontSize: '10.5px',
                  padding: '2px 9px',
                  borderRadius: '999px',
                  backgroundColor: 'rgba(214, 180, 108, 0.14)',
                  border: '1px solid rgba(214, 180, 108, 0.35)',
                  color: '#ead29c',
                  fontWeight: 600,
                }}
              >
                {profile.archetype}
              </span>
              {profile.is_verified && (
                <span
                  style={{
                    fontSize: '10px',
                    padding: '2px 8px',
                    borderRadius: '999px',
                    backgroundColor: 'rgba(111, 168, 148, 0.14)',
                    border: '1px solid rgba(111, 168, 148, 0.38)',
                    color: '#8ec5b2',
                    fontWeight: 600,
                  }}
                >
                  ✓ Doğrulanmış Yolcu
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Uyum & Baskın İnanç Kutucukları */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '8px',
            marginBottom: '14px',
          }}
        >
          <div
            style={{
              backgroundColor: '#161322',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '10px',
              padding: '10px 12px',
            }}
          >
            <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
              Ortak Uyum
            </div>
            <div className="kozmo-serif" style={{ fontSize: '20px', color: '#FFE699', fontWeight: 600, marginTop: '2px' }}>
              %{profile.compatibility ?? 88}
            </div>
          </div>
          <div
            style={{
              backgroundColor: '#161322',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '10px',
              padding: '10px 12px',
            }}
          >
            <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
              {profile.belief_name ? 'Felsefi Yönelim' : 'Katılım'}
            </div>
            <div style={{ fontSize: '12.5px', color: '#f2efe9', fontWeight: 600, marginTop: '4px', lineHeight: 1.3 }}>
              {profile.belief_name
                ? profile.belief_name.replace(/\s*\([^)]*\)/g, '').trim()
                : profile.member_since || 'Kozmos Ağı Üyesi'}
            </div>
          </div>
        </div>

        {/* 5 Boyutlu Zihin Haritası Özeti */}
        {Array.isArray(profile.vector_5d) && profile.vector_5d.length >= 5 && (
          <div
            style={{
              backgroundColor: '#151220',
              border: '1px solid rgba(214, 180, 108, 0.2)',
              borderRadius: '11px',
              padding: '12px 14px',
              marginBottom: '14px',
            }}
          >
            <div style={{ fontSize: '10.5px', color: '#d6b46c', textTransform: 'uppercase', letterSpacing: '1.1px', fontWeight: 700, marginBottom: '10px' }}>
              Zihin Haritası Eğilimleri
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {DIM_LABELS.map((dim, idx) => {
                const raw = Number(profile.vector_5d?.[idx] ?? 0.5);
                const pct = Math.min(100, Math.max(4, Math.round(raw * 100)));
                return (
                  <div key={dim.label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#cbd5e1', marginBottom: '3px' }}>
                      <span>{dim.label}</span>
                      <span style={{ color: '#ead29c', fontWeight: 600 }}>%{pct}</span>
                    </div>
                    <div style={{ width: '100%', height: '5px', borderRadius: '999px', backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', backgroundColor: dim.color, borderRadius: '999px' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <p style={{ margin: '0 0 14px 0', fontSize: '11px', color: '#94a3b8', lineHeight: 1.5, textAlign: 'center', fontStyle: 'italic' }}>
          Yalnızca açık kozmik profil özeti gösteriliyor; özel bilgiler, e-posta ve kişisel arşiv her zaman gizli kalır.
        </p>

        {actionButton}
      </div>
    </div>
  );
};
