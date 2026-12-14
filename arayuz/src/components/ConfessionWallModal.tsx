'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ConfessionItem } from '../lib/viral';
import { downloadConfessionCard } from '../lib/canvas';
import { playTone, playCosmicChime } from '../lib/audio';
import { getApiUrl } from '../lib/api';

interface ConfessionWallModalProps {
  userArchetype?: string;
  soundEnabled: boolean;
  onClose: () => void;
}

const ARCHETYPES_LIST = [
  'ALL',
  'HİÇLİK YOLCUSU',
  'GELENEK MUHAFIZI',
  'AKIŞIN USTASI',
  'KOZMİK RUH',
  'SARSILMAZ İRADE',
  'ABSÜRT İSYANKAR'
];

const ECHOED_IDS_KEY = 'kozmo_echoed_confessions';

const readEchoedIds = (): Set<string> => {
  try {
    const raw = localStorage.getItem(ECHOED_IDS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
};

const writeEchoedIds = (ids: Set<string>) => {
  try {
    localStorage.setItem(ECHOED_IDS_KEY, JSON.stringify(Array.from(ids)));
  } catch {}
};

export const ConfessionWallModal: React.FC<ConfessionWallModalProps> = ({
  userArchetype,
  soundEnabled,
  onClose
}) => {
  const [confessions, setConfessions] = useState<ConfessionItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [filter, setFilter] = useState<string>('ALL');
  const [newText, setNewText] = useState('');
  const [selectedArch, setSelectedArch] = useState(userArchetype || 'HİÇLİK YOLCUSU');
  const [isExporting, setIsExporting] = useState<string | null>(null);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const fetchConfessions = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      // Başka bir cihazda/tarayıcıda hâlâ eski yerel fısıltı varsa (sahte c-1..c-6 hariç) otomatik sunucuya taşı
      const FAKE_IDS = new Set(['c-1', 'c-2', 'c-3', 'c-4', 'c-5', 'c-6']);
      try {
        const legacyRaw = localStorage.getItem('kozmo_confessions');
        if (legacyRaw) {
          const legacyParsed = JSON.parse(legacyRaw);
          if (Array.isArray(legacyParsed)) {
            const realLocal = legacyParsed.filter(
              (item: any) => item && !FAKE_IDS.has(String(item.id)) && typeof item.text === 'string' && item.text.trim().length >= 3
            );
            for (const item of realLocal) {
              await fetch(`${getApiUrl()}/api/confessions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  archetype: String(item.archetype || 'KOZMİK RUH').slice(0, 60),
                  text: item.text.trim().slice(0, 250),
                }),
              }).catch(() => {});
            }
          }
          localStorage.removeItem('kozmo_confessions');
        }
      } catch {}

      const res = await fetch(`${getApiUrl()}/api/confessions`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Sunucuya bağlanılamadı.');
      const data = await res.json();
      const echoedIds = readEchoedIds();
      const list: ConfessionItem[] = Array.isArray(data.confessions)
        ? data.confessions.map((item: ConfessionItem) => ({
            ...item,
            id: String(item.id),
            isUserEchoed: echoedIds.has(String(item.id)),
          }))
        : [];
      setConfessions(list);
      setErrorMsg('');
    } catch {
      if (!silent) {
        setErrorMsg('Fısıltılar şu an sunucudan yüklenemedi. Birkaç saniye sonra tekrar deneyebilirsin.');
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfessions(false);
    const interval = window.setInterval(() => {
      fetchConfessions(true);
    }, 15000);
    return () => window.clearInterval(interval);
  }, [fetchConfessions]);

  const handleEcho = async (id: string) => {
    playTone(640, 'sine', 0.25, soundEnabled);
    const echoedIds = readEchoedIds();
    const currentlyEchoed = echoedIds.has(id);
    const delta = currentlyEchoed ? -1 : 1;

    if (currentlyEchoed) echoedIds.delete(id);
    else echoedIds.add(id);
    writeEchoedIds(echoedIds);

    setConfessions((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              echoCount: Math.max(0, c.echoCount + delta),
              isUserEchoed: !currentlyEchoed,
            }
          : c
      )
    );

    try {
      const res = await fetch(`${getApiUrl()}/api/confessions/${encodeURIComponent(id)}/echo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.confession) {
          setConfessions((prev) =>
            prev.map((c) =>
              c.id === id
                ? { ...data.confession, id: String(data.confession.id), isUserEchoed: !currentlyEchoed }
                : c
            )
          );
        }
      }
    } catch {}
  };

  const handleAddConfession = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanText = newText.trim();
    if (cleanText.length < 3 || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${getApiUrl()}/api/confessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          archetype: selectedArch,
          text: cleanText,
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || 'Fısıltı gönderilemedi.');
      }
      const data = await res.json();
      if (data.confession) {
        const createdId = String(data.confession.id);
        const echoedIds = readEchoedIds();
        echoedIds.add(createdId);
        writeEchoedIds(echoedIds);

        const createdItem: ConfessionItem = {
          ...data.confession,
          id: createdId,
          isUserEchoed: true,
        };
        setConfessions((prev) => [createdItem, ...prev.filter((c) => c.id !== createdId)]);
        setNewText('');
        playCosmicChime(soundEnabled);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Fısıltı sunucuya iletilemedi, lütfen tekrar dene.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadCard = async (conf: ConfessionItem) => {
    setIsExporting(conf.id);
    playTone(720, 'sine', 0.4, soundEnabled);
    try {
      await downloadConfessionCard(conf);
    } finally {
      setIsExporting(null);
    }
  };

  const filteredConfessions = filter === 'ALL'
    ? confessions
    : confessions.filter((c) => c.archetype.toUpperCase().includes(filter.toUpperCase()));

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(5, 5, 8, 0.9)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 99999,
        padding: '16px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        overscrollBehavior: 'contain'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '620px',
          height: 'min(88dvh, 760px)',
          maxHeight: '88dvh',
          backgroundColor: '#0d0d12',
          border: '1px solid rgba(255, 230, 153, 0.2)',
          borderRadius: '16px',
          padding: '20px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.85), 0 0 1px rgba(255, 230, 153, 0.25)',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          overflow: 'hidden',
          overscrollBehavior: 'contain'
        }}
      >
        {/* Kapat Butonu */}
        <button
          onClick={onClose}
          aria-label="Kapat"
          style={{
            position: 'absolute',
            top: '18px',
            right: '20px',
            background: 'transparent',
            border: 'none',
            color: '#94a3b8',
            fontSize: '20px',
            cursor: 'pointer',
            padding: '4px 8px',
            lineHeight: 1,
            zIndex: 10
          }}
        >
          ✕
        </button>

        {/* Üst Başlık - flexShrink 0 */}
        <div style={{ textAlign: 'center', marginBottom: '18px', flexShrink: 0 }}>
          <span style={{
            fontSize: '11px',
            color: '#d4af37',
            letterSpacing: '3px',
            textTransform: 'uppercase',
            fontWeight: 600,
            display: 'block',
            marginBottom: '4px'
          }}>
            ✦ KOZMİK GECE FISILTILARI
          </span>
          <h3 style={{
            color: '#f8fafc',
            fontSize: '22px',
            margin: '0 0 6px 0',
            fontWeight: 400,
            letterSpacing: '0.5px'
          }}>
            Anonim Zihinlerin İtirafları
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0, lineHeight: 1.4 }}>
            Gece yalnız kaldığında evrenle paylaştığın filtresiz düşünceler.
          </p>
        </div>

        {/* Filtre Rozetleri - yatay kaydırılabilir tek satır */}
        <div
          className="hide-scroll"
          style={{
            display: 'flex',
            flexWrap: 'nowrap',
            gap: '8px',
            marginBottom: '16px',
            justifyContent: 'flex-start',
            flexShrink: 0,
            overflowX: 'auto',
            paddingBottom: '4px',
            overscrollBehaviorX: 'contain',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          {ARCHETYPES_LIST.map((f) => {
            const isSelected = filter === f;
            const label = f === 'ALL' ? '✦ Tüm Zihinler' : f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setFilter(f);
                  playTone(560, 'sine', 0.15, soundEnabled);
                }}
                style={{
                  padding: '7px 14px',
                  borderRadius: '999px',
                  border: isSelected
                    ? '1px solid rgba(255, 230, 153, 0.7)'
                    : '1px solid rgba(255, 255, 255, 0.08)',
                  backgroundColor: isSelected
                    ? 'rgba(255, 230, 153, 0.12)'
                    : 'rgba(255, 255, 255, 0.03)',
                  color: isSelected ? '#FFE699' : '#cbd5e1',
                  fontSize: '11px',
                  fontWeight: isSelected ? 600 : 400,
                  letterSpacing: '0.4px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  lineHeight: '1.2'
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* İtiraflar Listesi - flex: 1 1 0%, minHeight: 0, bağımsız iç kaydırma */}
        <div
          data-lenis-prevent=""
          style={{
            flex: '1 1 0%',
            minHeight: 0,
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            WebkitOverflowScrolling: 'touch',
            touchAction: 'pan-y',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            marginBottom: '16px',
            paddingRight: '6px'
          }}
        >
          {errorMsg && (
            <div style={{
              textAlign: 'center',
              color: '#fca5a5',
              fontSize: '12px',
              padding: '10px 14px',
              backgroundColor: 'rgba(244, 63, 94, 0.08)',
              border: '1px solid rgba(244, 63, 94, 0.28)',
              borderRadius: '10px',
              flexShrink: 0
            }}>
              {errorMsg}
            </div>
          )}

          {isLoading ? (
            <div style={{
              textAlign: 'center',
              color: '#94a3b8',
              fontSize: '13px',
              padding: '32px 16px',
              flexShrink: 0
            }}>
              Gece fısıltıları yükleniyor...
            </div>
          ) : filteredConfessions.length === 0 ? (
            <div style={{
              textAlign: 'center',
              color: '#94a3b8',
              fontSize: '13px',
              padding: '32px 16px',
              backgroundColor: 'rgba(255, 255, 255, 0.02)',
              border: '1px dashed rgba(255, 255, 255, 0.08)',
              borderRadius: '12px',
              flexShrink: 0
            }}>
              {filter === 'ALL'
                ? 'Henüz gece fısıltısı bırakılmadı. İlk fısıltıyı sen bırakabilirsin.'
                : 'Bu arketip için henüz gece fısıltısı yok. İlk fısıltıyı sen bırakabilirsin.'}
            </div>
          ) : (
            filteredConfessions.map((conf) => (
              <div
                key={conf.id}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.025)',
                  border: '1px solid rgba(255, 255, 255, 0.07)',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  flexShrink: 0,
                  transition: 'border-color 0.2s ease'
                }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '8px'
                }}>
                  <span style={{
                    color: '#FFE699',
                    fontSize: '11px',
                    fontWeight: 600,
                    letterSpacing: '0.5px'
                  }}>
                    ✦ {conf.archetype}
                  </span>
                  <span style={{ color: '#64748b', fontSize: '11px' }}>
                    {conf.timestamp}
                  </span>
                </div>

                <p style={{
                  color: '#e2e8f0',
                  fontSize: '13.5px',
                  fontStyle: 'italic',
                  margin: '0 0 12px 0',
                  lineHeight: '1.55'
                }}>
                  &ldquo;{conf.text}&rdquo;
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => handleEcho(conf.id)}
                    style={{
                      background: conf.isUserEchoed ? 'rgba(255, 230, 153, 0.15)' : 'transparent',
                      border: conf.isUserEchoed ? '1px solid rgba(255, 230, 153, 0.4)' : '1px solid rgba(255, 255, 255, 0.1)',
                      color: conf.isUserEchoed ? '#FFE699' : '#94a3b8',
                      borderRadius: '999px',
                      padding: '5px 12px',
                      fontSize: '11px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <span>✦</span>
                    <span>Yankıla · {conf.echoCount}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadCard(conf)}
                    disabled={isExporting === conf.id}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#d4af37',
                      fontSize: '11px',
                      cursor: 'pointer',
                      textDecoration: 'none',
                      letterSpacing: '0.3px',
                      fontWeight: 500
                    }}
                  >
                    {isExporting === conf.id ? 'Hazırlanıyor...' : 'Hikaye Kartı İndir ↗'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Yeni Fısıltı Gönder Formu - flexShrink 0 */}
        <form
          onSubmit={handleAddConfession}
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            paddingTop: '14px',
            flexShrink: 0
          }}
        >
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <select
              value={selectedArch}
              onChange={(e) => setSelectedArch(e.target.value)}
              style={{
                backgroundColor: '#14141c',
                border: '1px solid rgba(255, 230, 153, 0.25)',
                color: '#FFE699',
                borderRadius: '8px',
                padding: '6px 10px',
                fontSize: '11px',
                cursor: 'pointer',
                outline: 'none'
              }}
            >
              <option value="HİÇLİK YOLCUSU">Hiçlik Yolcusu</option>
              <option value="GELENEK MUHAFIZI">Gelenek Muhafızı</option>
              <option value="AKIŞIN USTASI">Akışın Ustası</option>
              <option value="KOZMİK RUH">Kozmik Ruh</option>
              <option value="SARSILMAZ İRADE">Sarsılmaz İrade</option>
              <option value="ABSÜRT İSYANKAR">Absürt İsyankar</option>
            </select>
            <span style={{ fontSize: '11px', color: '#64748b', alignSelf: 'center', letterSpacing: '0.3px' }}>
              %100 Anonim · Herkese Açık Duvar
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="Gece evrene fısıldamak istediğin bir düşünce yaz..."
              style={{
                flex: 1,
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '8px',
                padding: '10px 14px',
                color: '#f8fafc',
                fontSize: '12px',
                outline: 'none'
              }}
              maxLength={250}
            />
            <button
              type="submit"
              disabled={newText.trim().length < 3 || isSubmitting}
              style={{
                padding: '10px 18px',
                background: newText.trim().length >= 3 && !isSubmitting
                  ? '#d6b46c'
                  : 'rgba(255, 255, 255, 0.06)',
                color: newText.trim().length >= 3 && !isSubmitting ? '#09080d' : '#64748b',
                border: 'none',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: newText.trim().length >= 3 && !isSubmitting ? 'pointer' : 'default',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap'
              }}
            >
              {isSubmitting ? 'Gönderiliyor...' : 'Fısılda'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
