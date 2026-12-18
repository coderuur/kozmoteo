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
  focus_label: string;
  intention?: string;
}

interface CoffeeFortuneModalProps {
  soundEnabled: boolean;
  onClose: () => void;
  onStartBlendTest: (contextLabel: string) => void;
}

const COFFEE_HISTORY_KEY = 'kozmo_coffee_history_v2';

const FOCUS_OPTIONS = [
  { id: 'genel', label: 'Genel Akış' },
  { id: 'ask', label: 'Aşk & İlişki' },
  { id: 'kariyer', label: 'Kariyer & Yol' },
  { id: 'huzur', label: 'İç Huzur' },
] as const;

async function compressImageFile(file: File): Promise<File> {
  if (file.size <= 1.2 * 1024 * 1024) return file;
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const maxSide = 1280;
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
            resolve(new File([blob], 'fincan.jpg', { type: 'image/jpeg' }));
          },
          'image/jpeg',
          0.84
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
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [reading, setReading] = useState<CoffeeReadingResult | null>(null);
  const [history, setHistory] = useState<CoffeeReadingResult[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const saveHistory = (item: CoffeeReadingResult) => {
    const next = [item, ...history.filter((h) => h.id !== item.id)].slice(0, 6);
    setHistory(next);
    try {
      localStorage.setItem(COFFEE_HISTORY_KEY, JSON.stringify(next));
    } catch {}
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
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    playTone(520, 'sine', 0.14, soundEnabled);
  };

  const handleReadFortune = async () => {
    if (isReading) return;
    setErrorMsg('');
    setRejectReason('');

    if (!photoFile) {
      setErrorMsg('Lütfen önce içtiğin Türk kahvesi fincanının fotoğrafını yükle.');
      return;
    }

    setIsReading(true);
    playTone(432, 'triangle', 0.35, soundEnabled);

    const prepared = await compressImageFile(photoFile);
    const formData = new FormData();
    formData.append('intention', intention.trim());
    formData.append('focus', focus);
    formData.append('file', prepared, prepared.name || 'fincan.jpg');

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 35000);

    try {
      const res = await fetch(`${getApiUrl()}/api/coffee-reading`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setErrorMsg(
          String(data?.detail || 'Fotoğraf incelenirken sunucu hatası oluştu. Lütfen tekrar dene.')
        );
        setIsReading(false);
        return;
      }

      // SIKI DOĞRULAMA: Kahve fincanı değilse ASLA fal yorumu üretme!
      if (!data || data.is_coffee_cup !== true) {
        setRejectReason(
          String(
            data?.reject_reason ||
              'Bu bir kahve falı fotoğrafı değil. Lütfen yalnızca içtiğin Türk kahvesi fincanının içini çekip yükle.'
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
        focus_label: String(data.focus_label || 'Genel Akış'),
        intention: intention.trim() || undefined,
      };

      setReading(finalReading);
      saveHistory(finalReading);
      playCosmicChime(soundEnabled);
    } catch {
      // Uydurma fal üretmek yerine dürüstçe bağlantı hatasını bildir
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
          maxWidth: '640px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: '#0d0d12',
          border: '1px solid rgba(212, 175, 55, 0.42)',
          borderRadius: '16px',
          padding: '24px 18px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.85)',
          position: 'relative',
          boxSizing: 'border-box',
        }}
      >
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

        <div style={{ textAlign: 'center', marginBottom: '16px', paddingRight: '20px' }}>
          <span style={{ fontSize: '10.5px', color: '#D4AF37', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 600 }}>
            GERÇEK TELVE DOĞRULAMALI OKUMA
          </span>
          <h3 className="kozmo-serif" style={{ color: '#FFE699', fontSize: 'clamp(20px, 5vw, 24px)', margin: '6px 0 4px 0', fontWeight: 500 }}>
            Kozmos Kahve Falı
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '12.5px', margin: 0, lineHeight: 1.5 }}>
            Yalnızca gerçek Türk kahvesi fincanı veya tabağı fotoğrafları incelenir; fincanda gerçekten görülen izler yorumlanır.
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
            Fincan Fotoğrafı Yükle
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
              <div
                style={{
                  textAlign: 'center',
                  padding: '28px 14px',
                  color: '#94a3b8',
                  fontSize: '13px',
                  border: '1px dashed rgba(255,255,255,0.12)',
                  borderRadius: '12px',
                }}
              >
                Henüz bu cihazda kayıtlı bir kahve falın yok. İlk fincanının fotoğrafını yükleyebilirsin.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setReading(item);
                      setTab('upload');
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#d6b46c', marginBottom: '4px' }}>
                      <span>{item.focus_label}</span>
                      <span>{item.createdAt}</span>
                    </div>
                    <div style={{ fontSize: '12.5px', color: '#e2e8f0', lineHeight: 1.45 }}>
                      {item.summary.slice(0, 130)}...
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : !reading ? (
          <div>
            {/* Odak Alanı Seçimi */}
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '11.5px', color: '#cbd5e1', marginBottom: '7px' }}>Hangi konuda odaklanalım?</div>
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

            {/* Fotoğraf Yükleme Alanı */}
            <div style={{ marginBottom: '14px' }}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: rejectReason
                    ? '1.5px solid rgba(244, 63, 94, 0.65)'
                    : '1.5px dashed rgba(214, 180, 108, 0.45)',
                  borderRadius: '12px',
                  padding: photoPreview ? '12px' : '26px 16px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  backgroundColor: rejectReason ? 'rgba(244, 63, 94, 0.05)' : 'rgba(214, 180, 108, 0.04)',
                }}
              >
                {photoPreview ? (
                  <div>
                    <img
                      src={photoPreview}
                      alt="Yüklenen fotoğraf"
                      style={{
                        maxHeight: '200px',
                        maxWidth: '100%',
                        borderRadius: '10px',
                        objectFit: 'cover',
                        marginBottom: '8px',
                        border: '1px solid rgba(214, 180, 108, 0.3)',
                      }}
                    />
                    <div style={{ fontSize: '11.5px', color: '#ead29c' }}>
                      Fotoğraf seçildi · Değiştirmek için dokun
                    </div>
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize: '14px', color: '#ead29c', fontWeight: 600, marginBottom: '4px' }}>
                      Türk Kahvesi Fincanının İçini Çek veya Seç
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>
                      JPG, PNG veya WEBP · Fincan içi aydınlık ve net görünmelidir. Kahve fincanı dışındaki fotoğraflar kabul edilmez.
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* KAHVE FALI DEĞİL REDDİ */}
            {rejectReason && (
              <div
                style={{
                  backgroundColor: 'rgba(244, 63, 94, 0.12)',
                  border: '1px solid rgba(244, 63, 94, 0.45)',
                  borderRadius: '12px',
                  padding: '14px',
                  marginBottom: '14px',
                }}
              >
                <div style={{ color: '#fda4af', fontSize: '13.5px', fontWeight: 700, marginBottom: '5px' }}>
                  Bu kahve falı değil
                </div>
                <p style={{ margin: '0 0 10px 0', color: '#ffe4e6', fontSize: '12.5px', lineHeight: 1.55 }}>
                  {rejectReason}
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    padding: '8px 14px',
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(253, 164, 175, 0.4)',
                    borderRadius: '8px',
                    color: '#fff1f2',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Türk Kahvesi Fincanı Fotoğrafı Yükle
                </button>
              </div>
            )}

            {/* Niyet Alanı */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '6px' }}>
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
                  padding: '11px 13px',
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
              {isReading ? 'Fincan Doğrulanıyor ve Telve İzleri İnceleniyor...' : 'Fincanımı İncele ve Yorumla'}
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
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', fontSize: '11px', color: '#d6b46c', marginBottom: '8px' }}>
                <span>
                  {reading.focus_label} · {reading.vision_verified ? 'Türk Kahvesi Doğrulandı · Görsel Okuma' : 'Türk Kahvesi Doğrulandı · Yoğunluk Analizi'}
                </span>
                <span style={{ color: '#94a3b8' }}>{reading.createdAt}</span>
              </div>
              <p style={{ margin: 0, fontSize: '13.5px', color: '#f2efe9', lineHeight: 1.65 }}>
                {reading.summary}
              </p>
            </div>

            {/* Fincanda Gerçekte Görülen İzler */}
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
  );
};
