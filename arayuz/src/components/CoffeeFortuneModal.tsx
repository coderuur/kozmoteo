'use client';

import React, { useEffect, useRef, useState } from 'react';
import { getApiUrl } from '../lib/api';
import { playCosmicChime, playTone } from '../lib/audio';

interface CoffeeSymbol {
  name: string;
  meaning: string;
}

interface CoffeeReadingResult {
  id: string;
  createdAt: string;
  summary: string;
  symbols: CoffeeSymbol[];
  love: string;
  career: string;
  near_future: string;
  philosophical_note: string;
  vision_verified?: boolean;
  uploaded_angles?: string;
  focus_label: string;
  intention?: string;
}

interface CoffeeFortuneModalProps {
  soundEnabled: boolean;
  onClose: () => void;
  onStartBlendTest: (contextLabel: string) => void;
}

type AngleId = 'dibi' | 'sag' | 'sol' | 'on' | 'tabak';

interface AngleSlot {
  id: AngleId;
  label: string;
  shortHint: string;
  required?: boolean;
}

const ANGLE_SLOTS: AngleSlot[] = [
  { id: 'dibi', label: 'Üstten / Dibi', shortHint: 'Fincan içi & taban', required: true },
  { id: 'sag', label: 'Sağ Yan', shortHint: 'Sağ iç duvar' },
  { id: 'sol', label: 'Sol Yan', shortHint: 'Sol iç duvar' },
  { id: 'on', label: 'Ön Yan', shortHint: 'Kulp karşısı' },
  { id: 'tabak', label: 'Tabak', shortHint: 'Kahve tabağı' },
];

const COFFEE_HISTORY_KEY = 'kozmo_coffee_history_v2';

const FOCUS_OPTIONS = [
  { id: 'genel', label: 'Genel Akış' },
  { id: 'ask', label: 'Aşk & İlişki' },
  { id: 'kariyer', label: 'Kariyer & Yol' },
  { id: 'huzur', label: 'İç Huzur' },
] as const;

const COFFEE_RITUAL_STEPS = [
  {
    short: 'Fincanı Al',
    title: 'Fincan Alınıyor...',
    subtitle: 'Kahve fincanı tabağından kavranıyor, niyetin sıcak buharla toplanıyor.',
  },
  {
    short: 'Ters Çevir',
    title: 'Fincan Ters Çevriliyor...',
    subtitle: 'Fincan tabağa kapatılıyor; koyu telve duvarlardan ağır ağır süzülüyor.',
  },
  {
    short: 'Döndür',
    title: 'Tabakta Döndürülüyor...',
    subtitle: 'Fincan saat yönünde üç kez döndürülüp soğutuluyor; semboller yerleşiyor.',
  },
  {
    short: 'Fincanı Aç',
    title: 'Fincan Açılıyor...',
    subtitle: 'Telve haritası gün yüzüne çıktı; fincanındaki gerçek izler okunuyor.',
  },
] as const;

const AngleIcon: React.FC<{ id: AngleId }> = ({ id }) => (
  <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-hidden="true">
    {id === 'dibi' && (
      <>
        <circle cx="18" cy="18" r="13" stroke="#ead29c" strokeWidth="1.3" />
        <circle cx="18" cy="18" r="6" fill="rgba(214, 180, 108, 0.25)" stroke="#d6b46c" strokeWidth="1.1" />
        <path d="M18 2V6M18 30V34M2 18H6M30 18H34" stroke="rgba(214,180,108,0.45)" strokeWidth="1" />
      </>
    )}
    {id === 'sag' && (
      <>
        <path d="M8 12H24L22 26C21 28 19 29 16 29C13 29 11 28 10 26L8 12Z" stroke="#ead29c" strokeWidth="1.3" />
        <path d="M24 15C28 15 28 22 23 23" stroke="#d6b46c" strokeWidth="1.3" />
        <path d="M27 8L32 13L27 18" stroke="#ead29c" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
    {id === 'sol' && (
      <>
        <path d="M12 12H28L26 26C25 28 23 29 20 29C17 29 15 28 14 26L12 12Z" stroke="#ead29c" strokeWidth="1.3" />
        <path d="M12 15C8 15 8 22 13 23" stroke="#d6b46c" strokeWidth="1.3" />
        <path d="M9 8L4 13L9 18" stroke="#ead29c" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      </>
    )}
    {id === 'on' && (
      <>
        <ellipse cx="18" cy="12" rx="10" ry="4" stroke="#ead29c" strokeWidth="1.2" />
        <path d="M8 12L10.5 25C11.5 27.5 14.5 29 18 29C21.5 29 24.5 27.5 25.5 25L28 12" stroke="#ead29c" strokeWidth="1.3" />
        <path d="M18 16V24M15 21L18 24L21 21" stroke="#d6b46c" strokeWidth="1.2" strokeLinecap="round" />
      </>
    )}
    {id === 'tabak' && (
      <>
        <ellipse cx="18" cy="20" rx="14" ry="8" stroke="#ead29c" strokeWidth="1.3" />
        <ellipse cx="18" cy="20" rx="7" ry="4" fill="rgba(214, 180, 108, 0.22)" stroke="#d6b46c" strokeWidth="1" />
      </>
    )}
  </svg>
);

async function compressImageFile(file: File, namePrefix: string): Promise<File> {
  if (file.size <= 950 * 1024) return file;
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const maxSide = 1150;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const ratio = Math.min(maxSide / width, maxSide / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(url);
            if (!blob) {
              resolve(file);
              return;
            }
            resolve(new File([blob], `${namePrefix}.jpg`, { type: 'image/jpeg' }));
          },
          'image/jpeg',
          0.82
        );
      } catch {
        URL.revokeObjectURL(url);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export const CoffeeFortuneModal: React.FC<CoffeeFortuneModalProps> = ({
  soundEnabled,
  onClose,
  onStartBlendTest,
}) => {
  const [tab, setTab] = useState<'upload' | 'history'>('upload');
  const [focus, setFocus] = useState<'genel' | 'ask' | 'kariyer' | 'huzur'>('genel');
  const [intention, setIntention] = useState('');
  const [photos, setPhotos] = useState<Partial<Record<AngleId, { file: File; preview: string }>>>({});
  const [activeSlot, setActiveSlot] = useState<AngleId>('dibi');
  const [isReading, setIsReading] = useState(false);
  const [ritualStage, setRitualStage] = useState<0 | 1 | 2 | 3>(0);
  const [ritualDone, setRitualDone] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [reading, setReading] = useState<CoffeeReadingResult | null>(null);
  const [history, setHistory] = useState<CoffeeReadingResult[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewsRef = useRef<string[]>([]);
  const ritualTimersRef = useRef<number[]>([]);
  const mountedRef = useRef(true);

  const clearRitualTimers = () => {
    ritualTimersRef.current.forEach((t) => window.clearTimeout(t));
    ritualTimersRef.current = [];
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearRitualTimers();
    };
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(COFFEE_HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setHistory(parsed.slice(0, 6));
      }
    } catch {}
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    return () => {
      previewsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const saveHistory = (item: CoffeeReadingResult) => {
    const next = [item, ...history.filter((h) => h.id !== item.id)].slice(0, 6);
    setHistory(next);
    try {
      localStorage.setItem(COFFEE_HISTORY_KEY, JSON.stringify(next));
    } catch {}
  };

  const permanentlyDeleteCoffeeHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = history.filter((h) => h.id !== id);
    setHistory(next);
    try {
      localStorage.setItem(COFFEE_HISTORY_KEY, JSON.stringify(next));
    } catch {}
    playTone(280, 'sine', 0.14, soundEnabled);
  };

  const clearAllCoffeeHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(COFFEE_HISTORY_KEY);
    } catch {}
    playTone(240, 'sine', 0.16, soundEnabled);
  };

  const triggerSlotPicker = (slotId: AngleId) => {
    setActiveSlot(slotId);
    setErrorMsg('');
    setRejectReason('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg('');
    setRejectReason('');
    setReading(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorMsg('Yalnızca JPG, PNG veya WEBP fincan fotoğrafı yükleyebilirsin.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Fotoğraf boyutu çok büyük. Lütfen 10 MB altı bir fotoğraf seç.');
      return;
    }
    const previewUrl = URL.createObjectURL(file);
    previewsRef.current.push(previewUrl);
    setPhotos((prev) => {
      const old = prev[activeSlot];
      if (old?.preview) URL.revokeObjectURL(old.preview);
      return { ...prev, [activeSlot]: { file, preview: previewUrl } };
    });
    playTone(540, 'sine', 0.14, soundEnabled);
  };

  const removeSlotPhoto = (slotId: AngleId, e: React.MouseEvent) => {
    e.stopPropagation();
    setPhotos((prev) => {
      const next = { ...prev };
      if (next[slotId]?.preview) URL.revokeObjectURL(next[slotId]!.preview);
      delete next[slotId];
      return next;
    });
  };

  const uploadedEntries = ANGLE_SLOTS.filter((s) => Boolean(photos[s.id]));

  const handleReadFortune = async () => {
    if (isReading) return;
    setErrorMsg('');
    setRejectReason('');

    if (uploadedEntries.length === 0) {
      setErrorMsg('Lütfen en az 1 açıdan (ör. Üstten / Dibi) Türk kahvesi fincanı fotoğrafı yükle.');
      return;
    }

    clearRitualTimers();
    setRitualStage(0);
    setRitualDone(false);
    setIsReading(true);

    // 4 Aşamalı Kahve Ritüel Ara Sekansı: Al -> Ters Çevir -> Döndür -> Aç
    playTone(340, 'sine', 0.32, soundEnabled);
    let resolveRitual!: () => void;
    const minRitualPromise = new Promise<void>((resolve) => {
      resolveRitual = resolve;
    });

    const t1 = window.setTimeout(() => {
      if (!mountedRef.current) return;
      setRitualStage(1);
      playTone(265, 'triangle', 0.28, soundEnabled);
    }, 1150);

    const t2 = window.setTimeout(() => {
      if (!mountedRef.current) return;
      setRitualStage(2);
      playTone(392, 'sine', 0.16, soundEnabled);
    }, 2300);

    const t2b = window.setTimeout(() => {
      if (!mountedRef.current) return;
      playTone(440, 'sine', 0.14, soundEnabled);
    }, 2750);

    const t2c = window.setTimeout(() => {
      if (!mountedRef.current) return;
      playTone(494, 'sine', 0.14, soundEnabled);
    }, 3200);

    const t3 = window.setTimeout(() => {
      if (!mountedRef.current) return;
      setRitualStage(3);
      playTone(587, 'triangle', 0.35, soundEnabled);
    }, 3650);

    const tDone = window.setTimeout(() => {
      if (!mountedRef.current) return;
      setRitualDone(true);
      resolveRitual();
    }, 4650);

    ritualTimersRef.current = [t1, t2, t2b, t2c, t3, tDone];

    const formData = new FormData();
    formData.append('intention', intention.trim());
    formData.append('focus', focus);
    formData.append('angles', uploadedEntries.map((s) => s.label).join(', '));

    for (const slot of uploadedEntries) {
      const entry = photos[slot.id];
      if (!entry) continue;
      const prepared = await compressImageFile(entry.file, `fincan_${slot.id}`);
      formData.append('files', prepared, prepared.name || `fincan_${slot.id}.jpg`);
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 40000);

    try {
      const res = await fetch(`${getApiUrl()}/api/coffee-reading`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
      const data = await res.json().catch(() => null);

      if (!mountedRef.current) return;

      if (!res.ok) {
        clearRitualTimers();
        resolveRitual();
        setErrorMsg(
          String(data?.detail || 'Fotoğraflar incelenirken sunucu hatası oluştu. Lütfen tekrar dene.')
        );
        setIsReading(false);
        return;
      }

      if (!data || data.is_coffee_cup !== true) {
        clearRitualTimers();
        resolveRitual();
        setRejectReason(
          String(
            data?.reject_reason ||
              'Bu bir kahve falı fotoğrafı değil. Lütfen yalnızca içtiğin Türk kahvesi fincanı fotoğraflarını yükle.'
          )
        );
        playTone(260, 'sawtooth', 0.2, soundEnabled);
        setIsReading(false);
        return;
      }

      // Fincan alınıp ters çevrilip döndürülüp açılana kadar ara sekansı tamamla
      await minRitualPromise;
      if (!mountedRef.current) return;

      const finalReading: CoffeeReadingResult = {
        id: `cf_${Date.now().toString(36)}`,
        createdAt: new Date().toLocaleDateString('tr-TR', {
          day: 'numeric',
          month: 'long',
          hour: '2-digit',
          minute: '2-digit',
        }),
        summary: String(data.summary || ''),
        symbols: Array.isArray(data.symbols) ? data.symbols : [],
        love: String(data.love || ''),
        career: String(data.career || ''),
        near_future: String(data.near_future || ''),
        philosophical_note: String(data.philosophical_note || ''),
        vision_verified: Boolean(data.vision_verified),
        uploaded_angles: String(data.uploaded_angles || uploadedEntries.map((s) => s.label).join(', ')),
        focus_label: String(data.focus_label || 'Genel Akış'),
        intention: intention.trim() || undefined,
      };

      setReading(finalReading);
      saveHistory(finalReading);
      playCosmicChime(soundEnabled);
    } catch {
      if (!mountedRef.current) return;
      clearRitualTimers();
      resolveRitual();
      setErrorMsg(
        'Sunucuya şu an ulaşılamadı (uyku modundan uyanıyor olabilir). Uydurma yorum yapmamak için bekledik — birkaç saniye sonra tekrar dene.'
      );
    } finally {
      window.clearTimeout(timer);
      if (mountedRef.current) {
        setIsReading(false);
      }
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(5, 5, 8, 0.88)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 99999,
        padding: '16px',
        boxSizing: 'border-box',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent=""
        style={{
          width: '100%',
          maxWidth: '660px',
          maxHeight: '90vh',
          overflowY: 'auto',
          overflowX: 'hidden',
          backgroundColor: '#0d0d12',
          border: '1px solid rgba(212, 175, 55, 0.42)',
          borderRadius: '16px',
          padding: '24px 18px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.85)',
          position: 'relative',
          boxSizing: 'border-box',
        }}
      >
        {/* Arka Plan Yükselen Sıcak Kahve Buharı Animasyonu */}
        <div className="kozmo-modal-ambient" aria-hidden="true">
          <svg width="100%" height="180" viewBox="0 0 600 180" fill="none" preserveAspectRatio="none">
            <path className="kozmo-ambient-steam-1" d="M120 175 C95 130, 145 95, 118 45 C100 18, 125 6, 118 0" stroke="rgba(214,180,108,0.16)" strokeWidth="2.4" strokeLinecap="round" />
            <path className="kozmo-ambient-steam-2" d="M310 175 C282 125, 340 85, 306 38 C290 14, 314 5, 308 0" stroke="rgba(201,122,99,0.15)" strokeWidth="2.8" strokeLinecap="round" />
            <path className="kozmo-ambient-steam-3" d="M485 175 C460 132, 510 92, 482 42 C468 18, 492 6, 485 0" stroke="rgba(214,180,108,0.14)" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>

        <button
          type="button"
          onClick={() => {
            playTone(420, 'sine', 0.15, soundEnabled);
            onClose();
          }}
          aria-label="Kapat"
          style={{
            position: 'absolute',
            top: '14px',
            right: '16px',
            zIndex: 4,
            background: 'transparent',
            border: 'none',
            color: '#94a3b8',
            fontSize: '20px',
            cursor: 'pointer',
            padding: '4px 8px',
            lineHeight: 1,
          }}
        >
          ✕
        </button>

        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ textAlign: 'center', marginBottom: '16px', paddingRight: '20px' }}>
            <span style={{ fontSize: '10.5px', color: '#D4AF37', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 600 }}>
              ÇOK AÇILI GERÇEK FİNCAN OKUMASI
            </span>
            <h3 className="kozmo-serif" style={{ color: '#FFE699', fontSize: 'clamp(20px, 5vw, 24px)', margin: '6px 0 4px 0', fontWeight: 500 }}>
              Kozmos Kahve Falı
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '12.5px', margin: 0, lineHeight: 1.5 }}>
              Fincanının dibini, sağ/sol yan duvarlarını ve tabağını ekle; yalnızca gerçek Türk kahvesi fotoğrafları incelenir.
            </p>
          </div>

          {/* Sekmeler (Ritüel ara sekansı oynarken gizlenir) */}
          {!isReading && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr auto',
                gap: '6px',
                marginBottom: '16px',
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                padding: '4px',
                borderRadius: '10px',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setTab('upload');
                  setReading(null);
                  setErrorMsg('');
                  setRejectReason('');
                }}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: tab === 'upload' ? '#d6b46c' : 'transparent',
                  color: tab === 'upload' ? '#09080d' : '#cbd5e1',
                  fontWeight: tab === 'upload' ? 700 : 500,
                  fontSize: '12.5px',
                  cursor: 'pointer',
                }}
              >
                Fincan Açıları ({uploadedEntries.length}/5)
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('history');
                  setReading(null);
                  setErrorMsg('');
                  setRejectReason('');
                }}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: tab === 'history' ? '#d6b46c' : 'transparent',
                  color: tab === 'history' ? '#09080d' : '#94a3b8',
                  fontWeight: tab === 'history' ? 700 : 500,
                  fontSize: '12px',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Geçmiş ({history.length})
              </button>
            </div>
          )}

          {isReading ? (
            /* 4 AŞAMALI KAHVE FALI ARA SEKANSI: Al -> Ters Çevir -> Tabakta Döndür -> Fincanı Aç */
            <div
              role="status"
              aria-live="polite"
              style={{
                position: 'relative',
                borderRadius: '14px',
                padding: '22px 16px 20px',
                border: '1px solid rgba(214, 180, 108, 0.34)',
                background:
                  'radial-gradient(circle at 50% 38%, rgba(201, 122, 99, 0.16) 0%, rgba(16, 13, 24, 0.96) 66%)',
                textAlign: 'center',
                overflow: 'hidden',
              }}
            >
              {/* Canlı Fincan Ritüel Sahnesi */}
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '6px' }}>
                <svg
                  width="280"
                  height="220"
                  viewBox="0 0 280 220"
                  fill="none"
                  aria-hidden="true"
                  style={{ maxWidth: '100%', height: 'auto', overflow: 'visible' }}
                >
                  <defs>
                    <radialGradient id="coffeeSeqAura" cx="50%" cy="55%" r="50%">
                      <stop offset="0%" stopColor="rgba(214, 180, 108, 0.34)" />
                      <stop offset="60%" stopColor="rgba(201, 122, 99, 0.12)" />
                      <stop offset="100%" stopColor="rgba(201, 122, 99, 0)" />
                    </radialGradient>
                    <radialGradient id="coffeeGroundsGrad" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="rgba(234, 210, 156, 0.52)" />
                      <stop offset="55%" stopColor="rgba(120, 74, 46, 0.45)" />
                      <stop offset="100%" stopColor="rgba(42, 24, 16, 0)" />
                    </radialGradient>
                  </defs>

                  {/* Sıcak Kehribar Aura */}
                  <circle cx="140" cy="120" r="96" fill="url(#coffeeSeqAura)" />

                  {/* Aşama 2 (Döndürme): Tabağın Etrafında Dönen Altın Ok Halkası */}
                  {ritualStage === 2 && (
                    <g className="kozmo-coffee-orbit-ring">
                      <ellipse
                        cx="140"
                        cy="154"
                        rx="82"
                        ry="24"
                        stroke="#ead29c"
                        strokeWidth="1.5"
                        strokeDasharray="16 10"
                        opacity="0.88"
                      />
                      <path d="M219 148 L225 154 L216 158" stroke="#FFE699" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M61 160 L55 154 L64 150" stroke="#FFE699" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  )}

                  {/* Aşama 1 (Ters Çevirme): Fincan Tabağa Kapanınca Çıkan Dalga */}
                  {ritualStage === 1 && (
                    <ellipse
                      className="kozmo-coffee-flip-ripple"
                      cx="140"
                      cy="154"
                      rx="66"
                      ry="16"
                      stroke="#ead29c"
                      strokeWidth="1.4"
                      fill="none"
                    />
                  )}

                  {/* Alt Kahve Tabağı */}
                  <ellipse cx="140" cy="158" rx="70" ry="16" fill="#13101d" stroke="#d6b46c" strokeWidth="1.7" />
                  <ellipse cx="140" cy="156" rx="44" ry="8.5" fill="#1b1626" stroke="rgba(214, 180, 108, 0.36)" strokeWidth="1.1" />

                  {/* Aşama 3 (Fincan Açıldı): Tabakta Parlayan Telve Haritası & Yükselen Kıvılcımlar */}
                  {ritualStage === 3 && (
                    <g className="kozmo-coffee-grounds-reveal">
                      <ellipse cx="140" cy="154" rx="42" ry="9" fill="url(#coffeeGroundsGrad)" />
                      <path
                        d="M114 155 C122 146, 134 148, 140 153 C147 146, 159 147, 166 155"
                        stroke="#FFE699"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                      <circle cx="128" cy="151" r="2.2" fill="#FFE699" />
                      <circle cx="142" cy="148" r="2.8" fill="#ead29c" />
                      <circle cx="155" cy="152" r="2" fill="#FFE699" />

                      {/* Yükselen Altın Telve Kıvılcımları */}
                      <circle className="kozmo-coffee-sparkle" cx="122" cy="138" r="2.2" fill="#FFE699" />
                      <circle className="kozmo-coffee-sparkle" cx="140" cy="132" r="2.8" fill="#ead29c" style={{ animationDelay: '0.35s' }} />
                      <circle className="kozmo-coffee-sparkle" cx="157" cy="138" r="2" fill="#c97a63" style={{ animationDelay: '0.7s' }} />
                      <path
                        className="kozmo-coffee-sparkle"
                        d="M132 142 C128 128, 138 118, 134 106"
                        stroke="rgba(255, 230, 153, 0.72)"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        style={{ animationDelay: '0.2s' }}
                      />
                      <path
                        className="kozmo-coffee-sparkle"
                        d="M148 140 C144 126, 154 116, 150 104"
                        stroke="rgba(214, 180, 108, 0.65)"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        style={{ animationDelay: '0.55s' }}
                      />
                    </g>
                  )}

                  {/* Hareketli Türk Kahvesi Fincanı (stage-0: Al -> stage-1: Ters Çevir -> stage-2: Döndür -> stage-3: Aç) */}
                  <g className={`kozmo-coffee-seq-cup stage-${ritualStage}`}>
                    {/* Aşama 0'da fincandan yükselen sıcak kahve buharı */}
                    {ritualStage === 0 && (
                      <g>
                        <path className="kozmo-ambient-steam-1" d="M122 82 C116 70, 128 60, 122 48" stroke="rgba(234, 210, 156, 0.7)" strokeWidth="1.6" strokeLinecap="round" />
                        <path className="kozmo-ambient-steam-2" d="M140 78 C134 64, 146 54, 140 40" stroke="#FFE699" strokeWidth="1.8" strokeLinecap="round" />
                        <path className="kozmo-ambient-steam-3" d="M158 82 C152 70, 164 60, 158 48" stroke="rgba(234, 210, 156, 0.65)" strokeWidth="1.6" strokeLinecap="round" />
                      </g>
                    )}

                    {/* Kulp (Döndürme aşamasında fincanın etrafında 360° döner) */}
                    <g className={`kozmo-coffee-seq-handle ${ritualStage === 2 ? 'is-spinning' : ''}`}>
                      <path
                        d="M178 100 C198 100, 199 130, 174 132"
                        stroke="#ead29c"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        fill="none"
                      />
                    </g>

                    {/* Porselen Fincan Gövdesi */}
                    <path
                      d="M100 92 H180 L172 142 C170 151, 157 156, 140 156 C123 156, 110 151, 108 142 L100 92 Z"
                      fill="#1d182b"
                      stroke="#ead29c"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    {/* Geleneksel Altın Fincan Deseni */}
                    <path d="M116 118 L140 128 L164 118" stroke="rgba(214, 180, 108, 0.65)" strokeWidth="1.3" strokeLinecap="round" />
                    <circle cx="140" cy="116" r="2.6" fill="#d6b46c" />

                    {/* Fincan Ağız İçi ve Koyu Türk Kahvesi / Telve */}
                    <ellipse cx="140" cy="92" rx="40" ry="10.5" fill="#2a1912" stroke="#ead29c" strokeWidth="1.6" />
                    <path d="M118 93 C129 88, 151 88, 162 93" stroke="rgba(214, 180, 108, 0.55)" strokeWidth="1.2" strokeLinecap="round" />

                    {/* Aşama 2'de Ters Fincanın Dibindeki Soğutma Yüzüğü / Altın Para */}
                    {ritualStage === 2 && (
                      <g>
                        <ellipse cx="140" cy="159" rx="11" ry="4" fill="rgba(255, 230, 153, 0.25)" stroke="#FFE699" strokeWidth="1.6" />
                        <circle cx="140" cy="159" r="2.4" fill="#FFE699" />
                      </g>
                    )}
                  </g>
                </svg>
              </div>

              {/* Aşama Başlığı ve Açıklaması */}
              <div
                style={{
                  fontSize: '10.5px',
                  color: '#d6b46c',
                  letterSpacing: '2px',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                  marginBottom: '6px',
                }}
              >
                {ritualDone
                  ? 'FİNCAN AÇILDI · TELVE ÇÖZÜMLENİYOR'
                  : `RİTÜEL AŞAMASI ${ritualStage + 1} / 4`}
              </div>
              <h4
                className="kozmo-serif"
                style={{
                  color: '#FFE699',
                  fontSize: '20px',
                  margin: '0 0 6px 0',
                  fontWeight: 500,
                }}
              >
                {ritualDone ? 'Fincan Açıldı, Falın Hazırlanıyor...' : COFFEE_RITUAL_STEPS[ritualStage].title}
              </h4>
              <p
                style={{
                  color: '#cbd5e1',
                  fontSize: '12.5px',
                  margin: '0 auto 16px',
                  maxWidth: '420px',
                  lineHeight: 1.55,
                }}
              >
                {ritualDone
                  ? `${uploadedEntries.length} açıdan yüklediğin fincanındaki telve izleri son kez okunuyor...`
                  : COFFEE_RITUAL_STEPS[ritualStage].subtitle}
              </p>

              {/* 4 Adımlı İlerleme Rozetleri */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                  gap: '6px',
                  marginBottom: '14px',
                }}
              >
                {COFFEE_RITUAL_STEPS.map((st, idx) => {
                  const isActive = ritualStage === idx;
                  const isPassed = ritualStage > idx || ritualDone;
                  return (
                    <div
                      key={st.short}
                      style={{
                        padding: '7px 6px',
                        borderRadius: '8px',
                        fontSize: '11px',
                        fontWeight: isActive ? 700 : 500,
                        border: isActive
                          ? '1px solid #ead29c'
                          : isPassed
                          ? '1px solid rgba(214, 180, 108, 0.38)'
                          : '1px solid rgba(255, 255, 255, 0.08)',
                        backgroundColor: isActive
                          ? 'rgba(214, 180, 108, 0.18)'
                          : isPassed
                          ? 'rgba(214, 180, 108, 0.07)'
                          : 'rgba(255, 255, 255, 0.02)',
                        color: isActive ? '#FFE699' : isPassed ? '#d6b46c' : '#64748b',
                        transition: 'all 0.3s ease',
                      }}
                    >
                      {idx + 1}. {st.short}
                    </div>
                  );
                })}
              </div>

              {/* Pürüzsüz İlerleme Çubuğu */}
              <div
                style={{
                  width: '100%',
                  maxWidth: '380px',
                  height: '4px',
                  borderRadius: '999px',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  margin: '0 auto 14px',
                  overflow: 'hidden',
                }}
              >
                <div className="kozmo-coffee-seq-bar" />
              </div>

              {/* İncelenen Fincan Fotoğraf Önizleme Şeridi */}
              {uploadedEntries.length > 0 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  {uploadedEntries.map((slot) => {
                    const entry = photos[slot.id];
                    if (!entry) return null;
                    return (
                      <div
                        key={slot.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '3px 8px 3px 3px',
                          borderRadius: '999px',
                          backgroundColor: 'rgba(255, 255, 255, 0.04)',
                          border: '1px solid rgba(214, 180, 108, 0.22)',
                          fontSize: '10.5px',
                          color: '#cbd5e1',
                        }}
                      >
                        <img
                          src={entry.preview}
                          alt={slot.label}
                          style={{ width: '20px', height: '20px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <span>{slot.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : tab === 'history' ? (
            <div>
              {history.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '28px 14px', color: '#94a3b8', fontSize: '13px', border: '1px dashed rgba(255,255,255,0.12)', borderRadius: '12px' }}>
                  Henüz bu cihazda kayıtlı bir kahve falın yok.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={clearAllCoffeeHistory}
                      style={{
                        backgroundColor: 'rgba(244, 63, 94, 0.12)',
                        color: '#fda4af',
                        border: '1px solid rgba(244, 63, 94, 0.35)',
                        borderRadius: '6px',
                        padding: '5px 10px',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Tüm Geçmişi Kalıcı Sil
                    </button>
                  </div>
                  {history.map((item) => (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setReading(item);
                        setTab('upload');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          setReading(item);
                          setTab('upload');
                        }
                      }}
                      style={{
                        textAlign: 'left',
                        padding: '12px 14px',
                        backgroundColor: 'rgba(255,255,255,0.025)',
                        border: '1px solid rgba(214, 180, 108, 0.22)',
                        borderRadius: '10px',
                        color: '#f2efe9',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#d6b46c', marginBottom: '5px', flexWrap: 'wrap' }}>
                        <span>{item.focus_label}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ color: '#94a3b8' }}>{item.createdAt}</span>
                          <button
                            type="button"
                            onClick={(ev) => permanentlyDeleteCoffeeHistory(item.id, ev)}
                            style={{
                              backgroundColor: 'rgba(244, 63, 94, 0.14)',
                              color: '#fda4af',
                              border: '1px solid rgba(244, 63, 94, 0.38)',
                              borderRadius: '5px',
                              padding: '2px 8px',
                              fontSize: '10.5px',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            Kalıcı Sil
                          </button>
                        </div>
                      </div>
                      <div style={{ fontSize: '12.5px', color: '#e2e8f0', lineHeight: 1.45 }}>
                        {item.summary.slice(0, 130)}...
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : !reading ? (
            <div>
              {/* Gizli Dosya Inputu */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />

              {/* 5 AÇILI FİNCAN YÜKLEME IZGARASI (Üstten/Dibi, Sağ Yan, Sol Yan, Ön Yan, Tabak) */}
              <div style={{ marginBottom: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '4px' }}>
                  <span style={{ fontSize: '11.5px', color: '#ead29c', fontWeight: 600 }}>
                    Fincan Fotoğraflarını Yükle (En az 1 açı · Ne kadar çok açı, o kadar derin okuma)
                  </span>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(min(112px, 100%), 1fr))',
                    gap: '8px',
                  }}
                >
                  {ANGLE_SLOTS.map((slot) => {
                    const loaded = photos[slot.id];
                    return (
                      <div
                        key={slot.id}
                        onClick={() => triggerSlotPicker(slot.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') triggerSlotPicker(slot.id);
                        }}
                        className="kozmo-coffee-angle-slot"
                        style={{
                          position: 'relative',
                          borderRadius: '11px',
                          padding: loaded ? '6px' : '12px 8px',
                          border: loaded
                            ? '1.5px solid #d6b46c'
                            : slot.required
                            ? '1.5px dashed rgba(214, 180, 108, 0.5)'
                            : '1px dashed rgba(255, 255, 255, 0.16)',
                          backgroundColor: loaded ? 'rgba(214, 180, 108, 0.1)' : 'rgba(255, 255, 255, 0.025)',
                          cursor: 'pointer',
                          textAlign: 'center',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          minHeight: '114px',
                          transition: 'border-color 0.2s ease, transform 0.2s ease',
                        }}
                      >
                        {loaded ? (
                          <>
                            <img
                              src={loaded.preview}
                              alt={slot.label}
                              style={{
                                width: '100%',
                                height: '74px',
                                objectFit: 'cover',
                                borderRadius: '7px',
                                marginBottom: '5px',
                              }}
                            />
                            <div style={{ fontSize: '11px', fontWeight: 600, color: '#FFE699' }}>{slot.label}</div>
                            <button
                              type="button"
                              aria-label={`${slot.label} kaldır`}
                              onClick={(ev) => removeSlotPhoto(slot.id, ev)}
                              style={{
                                position: 'absolute',
                                top: '4px',
                                right: '4px',
                                width: '20px',
                                height: '20px',
                                borderRadius: '50%',
                                border: 'none',
                                backgroundColor: 'rgba(9, 8, 13, 0.85)',
                                color: '#fda4af',
                                fontSize: '11px',
                                cursor: 'pointer',
                                lineHeight: 1,
                              }}
                            >
                              ✕
                            </button>
                          </>
                        ) : (
                          <>
                            <AngleIcon id={slot.id} />
                            <div style={{ fontSize: '11.5px', fontWeight: 600, color: '#f2efe9', marginTop: '5px' }}>
                              {slot.label}
                            </div>
                            <div style={{ fontSize: '9.5px', color: '#94a3b8', marginTop: '2px' }}>
                              {slot.shortHint}
                            </div>
                            {slot.required && (
                              <span style={{ marginTop: '4px', fontSize: '9px', color: '#d6b46c', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                                Ana Açı
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Odak Alanı Seçimi */}
              <div style={{ marginBottom: '13px' }}>
                <div style={{ fontSize: '11.5px', color: '#cbd5e1', marginBottom: '6px' }}>Hangi konuda odaklanalım?</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {FOCUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFocus(opt.id)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '999px',
                        border: focus === opt.id ? '1px solid #d6b46c' : '1px solid rgba(255,255,255,0.12)',
                        backgroundColor: focus === opt.id ? 'rgba(214, 180, 108, 0.16)' : 'rgba(255,255,255,0.025)',
                        color: focus === opt.id ? '#FFE699' : '#cbd5e1',
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* KAHVE FALI DEĞİL REDDİ */}
              {rejectReason && (
                <div
                  style={{
                    backgroundColor: 'rgba(244, 63, 94, 0.12)',
                    border: '1px solid rgba(244, 63, 94, 0.45)',
                    borderRadius: '12px',
                    padding: '13px',
                    marginBottom: '13px',
                  }}
                >
                  <div style={{ color: '#fda4af', fontSize: '13.5px', fontWeight: 700, marginBottom: '4px' }}>
                    Bu kahve falı değil
                  </div>
                  <p style={{ margin: 0, color: '#ffe4e6', fontSize: '12.5px', lineHeight: 1.55 }}>
                    {rejectReason}
                  </p>
                </div>
              )}

              {/* Niyet Alanı */}
              <div style={{ marginBottom: '13px' }}>
                <label style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '5px' }}>
                  Niyetin veya aklındaki soru (isteğe bağlı):
                </label>
                <input
                  type="text"
                  maxLength={240}
                  value={intention}
                  onChange={(e) => setIntention(e.target.value)}
                  placeholder="Örn: Önümüzdeki ay yeni iş/okul kararım nasıl şekillenecek?"
                  style={{
                    width: '100%',
                    minWidth: 0,
                    padding: '10px 13px',
                    backgroundColor: '#09080f',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: '10px',
                    color: '#f2efe9',
                    fontSize: '13px',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              {errorMsg && (
                <div
                  style={{
                    color: '#fda4af',
                    fontSize: '12px',
                    marginBottom: '12px',
                    backgroundColor: 'rgba(244, 63, 94, 0.1)',
                    border: '1px solid rgba(244, 63, 94, 0.3)',
                    padding: '9px 12px',
                    borderRadius: '8px',
                  }}
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="button"
                disabled={isReading}
                onClick={handleReadFortune}
                style={{
                  width: '100%',
                  padding: '13px 16px',
                  backgroundColor: isReading ? '#8b7644' : '#d6b46c',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#09080d',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  cursor: isReading ? 'wait' : 'pointer',
                }}
              >
                {isReading
                  ? `${uploadedEntries.length} Açı Doğrulanıyor ve Telve İzleri İnceleniyor...`
                  : uploadedEntries.length > 0
                  ? `${uploadedEntries.length} Açıyı İncele ve Falımı Yorumla`
                  : 'Fincanımı İncele ve Yorumla'}
              </button>
            </div>
          ) : (
            /* GERÇEK DOĞRULANMIŞ FAL SONUCU */
            <div className="kozmo-tarot-reveal-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div
                style={{
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(214, 180, 108, 0.35)',
                  borderRadius: '12px',
                  padding: '16px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', fontSize: '11px', color: '#d6b46c', marginBottom: '6px' }}>
                  <span>
                    {reading.focus_label} · {reading.vision_verified ? 'Türk Kahvesi Doğrulandı · Görsel Okuma' : 'Türk Kahvesi Doğrulandı · Yoğunluk Analizi'}
                  </span>
                  <span style={{ color: '#94a3b8' }}>{reading.createdAt}</span>
                </div>
                {reading.uploaded_angles && (
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '8px' }}>
                    İncelenen açılar: <strong style={{ color: '#ead29c' }}>{reading.uploaded_angles}</strong>
                  </div>
                )}
                <p style={{ margin: 0, fontSize: '13.5px', color: '#f2efe9', lineHeight: 1.65 }}>
                  {reading.summary}
                </p>
              </div>

              {reading.symbols.length > 0 && (
                <div>
                  <div style={{ fontSize: '11px', color: '#d6b46c', letterSpacing: '1.2px', textTransform: 'uppercase', marginBottom: '8px', fontWeight: 600 }}>
                    Fincanda Görülen Gerçek İzler
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {reading.symbols.map((sym, idx) => (
                      <div
                        key={idx}
                        style={{
                          backgroundColor: 'rgba(255,255,255,0.025)',
                          border: '1px solid rgba(255,255,255,0.08)',
                          borderRadius: '10px',
                          padding: '11px 13px',
                        }}
                      >
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#FFE699', marginBottom: '3px' }}>
                          {sym.name}
                        </div>
                        <div style={{ fontSize: '12.5px', color: '#cbd5e1', lineHeight: 1.55 }}>
                          {sym.meaning}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: '10px' }}>
                {reading.love && (
                  <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '12px' }}>
                    <div style={{ fontSize: '11px', color: '#c97a63', fontWeight: 600, marginBottom: '4px', textTransform: 'uppercase' }}>Gönül & İlişki</div>
                    <div style={{ fontSize: '12.5px', color: '#e2e8f0', lineHeight: 1.55 }}>{reading.love}</div>
                  </div>
                )}
                {reading.career && (
                  <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '12px' }}>
                    <div style={{ fontSize: '11px', color: '#6fa894', fontWeight: 600, marginBottom: '4px', textTransform: 'uppercase' }}>Yol & Üretim</div>
                    <div style={{ fontSize: '12.5px', color: '#e2e8f0', lineHeight: 1.55 }}>{reading.career}</div>
                  </div>
                )}
              </div>

              {reading.near_future && (
                <div style={{ backgroundColor: 'rgba(214, 180, 108, 0.06)', borderLeft: '2px solid #d6b46c', padding: '10px 13px', borderRadius: '0 8px 8px 0' }}>
                  <div style={{ fontSize: '10.5px', color: '#d6b46c', fontWeight: 600, textTransform: 'uppercase', marginBottom: '3px' }}>Yakın Zaman İşareti</div>
                  <div style={{ fontSize: '12.5px', color: '#f2efe9', lineHeight: 1.55 }}>{reading.near_future}</div>
                </div>
              )}

              {reading.philosophical_note && (
                <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8', fontStyle: 'italic', lineHeight: 1.55 }}>
                  {reading.philosophical_note}
                </p>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                <button
                  type="button"
                  onClick={() => {
                    playTone(580, 'triangle', 0.2, soundEnabled);
                    onStartBlendTest('Kahve Falı İşaretleri');
                    onClose();
                  }}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    backgroundColor: '#d6b46c',
                    border: 'none',
                    borderRadius: '999px',
                    color: '#09080d',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Fincan İşaretlerini İnancınla Harmanla · 12 Soruluk Keşif
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReading(null);
                    setRejectReason('');
                  }}
                  style={{
                    width: '100%',
                    padding: '9px',
                    backgroundColor: 'transparent',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '999px',
                    color: '#cbd5e1',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Yeni Fincan Yükle
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
