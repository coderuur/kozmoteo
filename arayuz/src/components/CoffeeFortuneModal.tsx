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
  const [rejectReason, setRejectReason] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [reading, setReading] = useState<CoffeeReadingResult | null>(null);
  const [history, setHistory] = useState<CoffeeReadingResult[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewsRef = useRef<string[]>([]);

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

    setIsReading(true);
    playTone(432, 'triangle', 0.35, soundEnabled);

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

      if (!res.ok) {
        setErrorMsg(
          String(data?.detail || 'Fotoğraflar incelenirken sunucu hatası oluştu. Lütfen tekrar dene.')
        );
        setIsReading(false);
        return;
      }

      if (!data || data.is_coffee_cup !== true) {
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
      setErrorMsg(
        'Sunucuya şu an ulaşılamadı (uyku modundan uyanıyor olabilir). Uydurma yorum yapmamak için bekledik — birkaç saniye sonra tekrar dene.'
      );
    } finally {
      window.clearTimeout(timer);
      setIsReading(false);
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

          {/* Sekmeler */}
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

          {tab === 'history' ? (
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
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
