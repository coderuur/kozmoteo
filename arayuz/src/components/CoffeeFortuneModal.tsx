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
  analyzed_with_photo: boolean;
  focus_label: string;
  intention?: string;
}

interface CoffeeFortuneModalProps {
  soundEnabled: boolean;
  onClose: () => void;
  onStartBlendTest: (contextLabel: string) => void;
}

const COFFEE_HISTORY_KEY = 'kozmo_coffee_history_v1';

const FOCUS_OPTIONS = [
  { id: 'genel', label: 'Genel Akış' },
  { id: 'ask', label: 'Aşk & İlişki' },
  { id: 'kariyer', label: 'Kariyer & Yol' },
  { id: 'huzur', label: 'İç Huzur' },
] as const;

const SYMBOLIC_CUPS = [
  { id: '1', name: 'Sakin Fincan', hint: 'Durulma ve netlik arayanlar için' },
  { id: '2', name: 'Yolcu Fincanı', hint: 'Değişim ve yeni kapılar için' },
  { id: '3', name: 'Gece Fincanı', hint: 'Sezgi ve derin hisler için' },
];

const LOCAL_SYMBOLS: CoffeeSymbol[] = [
  {
    name: 'Açık Yol ve Çatal',
    meaning: 'Fincanın orta hattında ikiye ayrılan ama ucu ferah bir yol çizgisi beliriyor. Yakın zamanda önünde duran iki seçenekten biri sandığından daha rahat bir kapı açacak.',
  },
  {
    name: 'Kanatlı Kuş',
    meaning: 'Kenara yakın bir yerde kanat açmış bir kuş silueti göze çarpıyor. Beklediğin bir haber, kısa bir mesaj ya da aklında dönen bir konudan gelecek net dönüş yakında.',
  },
  {
    name: 'Anahtar ve Eşik',
    meaning: 'Fincan tabanına yakın yoğun telvenin yanında ince bir anahtar izi seçiliyor. Uzun süredir kilitli sandığın bir konu tek bir samimi konuşmayla çözülecek.',
  },
  {
    name: 'Yarım Ay',
    meaning: 'İçinde biriken yorgunluk yavaş yavaş duruluyor. Kontrol etmeye çalıştığın bir detayı akışına bıraktığında zihnin belirgin biçimde rahatlayacak.',
  },
  {
    name: 'Köprü',
    meaning: 'İki ayrı telve kümesini birleştiren ince bir hat var. Mesafe girmiş bir bağın yeniden ısınması ya da ayrı duran iki planının birleşmesi gündeme gelebilir.',
  },
  {
    name: 'Fener Işığı',
    meaning: 'Koyu telvenin ortasında küçük ama berrak bir açıklık seçiliyor. Kafa karışıklığı yaşadığın bir meselede ufak bir ipucu her şeyi yerli yerine oturtacak.',
  },
  {
    name: 'Merdiven Basamakları',
    meaning: 'Yukarı doğru çıkan üç basamaklı iz, büyük bir sıçramadan çok peş peşe atılacak üç küçük ve kararlı adımın seni hedefine taşıyacağını söylüyor.',
  },
  {
    name: 'Zarf',
    meaning: 'Ağız kenarına yakın köşeli bir zarf izi belirmiş. Yazılı bir dönüş, davet ya da resmî bir onay çok uzak görünmüyor.',
  },
];

function buildLocalCoffeeReading(
  intention: string,
  focus: string,
  cupChoice: string,
  hasPhoto: boolean
): CoffeeReadingResult {
  const seedStr = `${intention}|${focus}|${cupChoice}|${new Date().toISOString().slice(0, 13)}|${hasPhoto ? 'p' : 'n'}`;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }

  const i1 = hash % LOCAL_SYMBOLS.length;
  const i2 = (i1 + 2 + (hash % 3)) % LOCAL_SYMBOLS.length;
  const i3 = (i2 + 2) % LOCAL_SYMBOLS.length;
  const symbols = [LOCAL_SYMBOLS[i1], LOCAL_SYMBOLS[i2], LOCAL_SYMBOLS[i3]];

  const focusLabel = FOCUS_OPTIONS.find((f) => f.id === focus)?.label || 'Genel Akış';
  const cleanIntent = intention.trim();

  return {
    id: `cf_${Date.now().toString(36)}`,
    createdAt: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }),
    summary: `${hasPhoto ? 'Yüklediğin fincanın telve yoğunluğu tabandan kenara doğru açılarak ferah bir geçişe işaret ediyor.' : 'Tuttuğun niyetin fincandaki sembolik izdüşümü, biriken yükün yavaşça hafiflediğine işaret ediyor.'} ${cleanIntent ? `"${cleanIntent.slice(0, 80)}" niyetin ekseninde ` : ''}${symbols[0].name.toLowerCase()} ve ${symbols[1].name.toLowerCase()} izleri yan yana duruyor.`,
    symbols,
    love: 'Gönül tarafında adı tam konmamış bir his netleşmeye başlıyor. Sözlerden çok sakin tavırlara ve istikrara baktığında içindeki soru işareti kendiliğinden azalacak.',
    career: 'Üretim, iş veya eğitim tarafında ertelediğin tek bir adımı somutlaştırmak için çok doğru bir aralık. Sabırla büyüttüğün bir emeğin küçük ama net bir karşılığını görebilirsin.',
    near_future: 'Önümüzdeki birkaç gün içinde beklemediğin bir mesaj ya da kısa bir buluşma gününün havasını belirgin şekilde açabilir.',
    philosophical_note: 'Fincandaki telve kaderi zorla yazmaz; zaten içinde sezdiğin ihtimallere ayna tutar. Yönü her zaman senin seçimin belirler.',
    analyzed_with_photo: hasPhoto,
    focus_label: focusLabel,
    intention: cleanIntent || undefined,
  };
}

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
  const [mode, setMode] = useState<'photo' | 'intention' | 'history'>('photo');
  const [focus, setFocus] = useState<'genel' | 'ask' | 'kariyer' | 'huzur'>('genel');
  const [intention, setIntention] = useState('');
  const [cupChoice, setCupChoice] = useState('1');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isReading, setIsReading] = useState(false);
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
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorMsg('Yalnızca JPG, PNG veya WEBP fotoğrafı seçebilirsin.');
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

    if (mode === 'photo' && !photoFile) {
      setErrorMsg('Fincan fotoğrafı yükle veya "Niyet Tut & Hızlı Bak" sekmesine geç.');
      return;
    }

    setIsReading(true);
    playTone(432, 'triangle', 0.4, soundEnabled);

    const formData = new FormData();
    formData.append('intention', intention.trim());
    formData.append('focus', focus);
    formData.append('cup_choice', cupChoice);

    const hasPhoto = mode === 'photo' && !!photoFile;
    if (hasPhoto && photoFile) {
      const prepared = await compressImageFile(photoFile);
      formData.append('file', prepared, prepared.name || 'fincan.jpg');
    }

    let finalReading: CoffeeReadingResult | null = null;
    const controller = new AbortController();
    const timeoutMs = hasPhoto ? 12000 : 4500;
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(`${getApiUrl()}/api/coffee-reading`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.summary && Array.isArray(data.symbols)) {
          finalReading = {
            id: `cf_${Date.now().toString(36)}`,
            createdAt: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }),
            summary: data.summary,
            symbols: data.symbols,
            love: data.love || '',
            career: data.career || '',
            near_future: data.near_future || '',
            philosophical_note: data.philosophical_note || '',
            analyzed_with_photo: !!data.analyzed_with_photo,
            focus_label: data.focus_label || 'Genel Akış',
            intention: intention.trim() || undefined,
          };
        }
      } else {
        const err = await res.json().catch(() => null);
        if (err?.detail && res.status === 400) {
          setErrorMsg(String(err.detail));
          setIsReading(false);
          window.clearTimeout(timer);
          return;
        }
      }
    } catch {
      // Sunucu uykudaysa veya geciktiyse anında yerel sembolik yoruma geç
    } finally {
      window.clearTimeout(timer);
    }

    if (!finalReading) {
      finalReading = buildLocalCoffeeReading(intention, focus, cupChoice, hasPhoto);
    }

    setReading(finalReading);
    saveHistory(finalReading);
    playCosmicChime(soundEnabled);
    setIsReading(false);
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
            GELENEKSEL TELVE OKUMASI
          </span>
          <h3 className="kozmo-serif" style={{ color: '#FFE699', fontSize: 'clamp(20px, 5vw, 24px)', margin: '6px 0 4px 0', fontWeight: 500 }}>
            Kozmos Kahve Falı
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '12.5px', margin: 0, lineHeight: 1.5 }}>
            Fincanının fotoğrafını yükle ya da niyetini tutup fincanını seç; telvedeki izleri birlikte okuyalım.
          </p>
        </div>

        {/* Sekmeler */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr auto',
          gap: '6px',
          marginBottom: '16px',
          backgroundColor: 'rgba(255, 255, 255, 0.03)',
          padding: '4px',
          borderRadius: '10px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
        }}>
          <button
            type="button"
            onClick={() => { setMode('photo'); setReading(null); setErrorMsg(''); }}
            style={{
              padding: '8px 10px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: mode === 'photo' ? '#d6b46c' : 'transparent',
              color: mode === 'photo' ? '#09080d' : '#cbd5e1',
              fontWeight: mode === 'photo' ? 700 : 500,
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            Fincan Fotoğrafı
          </button>
          <button
            type="button"
            onClick={() => { setMode('intention'); setReading(null); setErrorMsg(''); }}
            style={{
              padding: '8px 10px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: mode === 'intention' ? '#d6b46c' : 'transparent',
              color: mode === 'intention' ? '#09080d' : '#cbd5e1',
              fontWeight: mode === 'intention' ? 700 : 500,
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            Niyet Tut & Hızlı Bak
          </button>
          <button
            type="button"
            onClick={() => { setMode('history'); setReading(null); setErrorMsg(''); }}
            style={{
              padding: '8px 10px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: mode === 'history' ? '#d6b46c' : 'transparent',
              color: mode === 'history' ? '#09080d' : '#94a3b8',
              fontWeight: mode === 'history' ? 700 : 500,
              fontSize: '11.5px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            Geçmiş ({history.length})
          </button>
        </div>

        {mode === 'history' ? (
          <div>
            {history.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '28px 14px', color: '#94a3b8', fontSize: '13px', border: '1px dashed rgba(255,255,255,0.12)', borderRadius: '12px' }}>
                Henüz bu cihazda kayıtlı bir kahve falın yok. İlk fincanını şimdi baktırabilirsin.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setReading(item);
                      setMode(item.analyzed_with_photo ? 'photo' : 'intention');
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
                      <span>{item.focus_label} · {item.analyzed_with_photo ? 'Fotoğraflı' : 'Niyetli'}</span>
                      <span>{item.createdAt}</span>
                    </div>
                    <div style={{ fontSize: '12.5px', color: '#e2e8f0', lineHeight: 1.45 }}>
                      {item.summary.slice(0, 120)}...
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
              <div style={{ fontSize: '11.5px', color: '#cbd5e1', marginBottom: '7px' }}>Hangi konuda işaret arıyorsun?</div>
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

            {mode === 'photo' ? (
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
                    border: '1.5px dashed rgba(214, 180, 108, 0.45)',
                    borderRadius: '12px',
                    padding: photoPreview ? '12px' : '24px 16px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    backgroundColor: 'rgba(214, 180, 108, 0.04)',
                  }}
                >
                  {photoPreview ? (
                    <div>
                      <img
                        src={photoPreview}
                        alt="Yüklenen kahve fincanı"
                        style={{
                          maxHeight: '190px',
                          maxWidth: '100%',
                          borderRadius: '10px',
                          objectFit: 'cover',
                          marginBottom: '8px',
                          border: '1px solid rgba(214, 180, 108, 0.3)',
                        }}
                      />
                      <div style={{ fontSize: '11.5px', color: '#ead29c' }}>
                        Fincan hazır · Değiştirmek için dokun
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ fontSize: '14px', color: '#ead29c', fontWeight: 600, marginBottom: '4px' }}>
                        Fincanının İçini Çek veya Galeriden Seç
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>
                        JPG, PNG veya WEBP · Işıklı bir açıdan çekersen telve izleri çok daha net okunur.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '11.5px', color: '#cbd5e1', marginBottom: '7px' }}>
                  İçinden bir fincan seç (kapatıp niyet tutar gibi):
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' }}>
                  {SYMBOLIC_CUPS.map((cup) => (
                    <button
                      key={cup.id}
                      type="button"
                      onClick={() => {
                        setCupChoice(cup.id);
                        playTone(460 + Number(cup.id) * 40, 'sine', 0.12, soundEnabled);
                      }}
                      style={{
                        padding: '12px 8px',
                        borderRadius: '10px',
                        border: cupChoice === cup.id ? '1.5px solid #d6b46c' : '1px solid rgba(255,255,255,0.1)',
                        backgroundColor: cupChoice === cup.id ? 'rgba(214, 180, 108, 0.14)' : 'rgba(255,255,255,0.025)',
                        color: cupChoice === cup.id ? '#FFE699' : '#e2e8f0',
                        cursor: 'pointer',
                        textAlign: 'center',
                      }}
                    >
                      <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '4px' }}>{cup.name}</div>
                      <div style={{ fontSize: '10px', color: '#94a3b8', lineHeight: 1.35 }}>{cup.hint}</div>
                    </button>
                  ))}
                </div>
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
              <div style={{ color: '#fda4af', fontSize: '12px', marginBottom: '12px', backgroundColor: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.3)', padding: '9px 12px', borderRadius: '8px' }}>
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
              {isReading ? 'Fincandaki Telve İzleri Okunuyor...' : 'Kahve Falıma Bak'}
            </button>
          </div>
        ) : (
          /* FAL SONUCU */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(214, 180, 108, 0.35)',
              borderRadius: '12px',
              padding: '16px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', fontSize: '11px', color: '#d6b46c', marginBottom: '8px' }}>
                <span>{reading.focus_label} · {reading.analyzed_with_photo ? 'Fincan Görseli İncelendi' : 'Niyet Okuması'}</span>
                <span style={{ color: '#94a3b8' }}>{reading.createdAt}</span>
              </div>
              <p style={{ margin: 0, fontSize: '13.5px', color: '#f2efe9', lineHeight: 1.65 }}>
                {reading.summary}
              </p>
            </div>

            {/* Görünen 3 Sembol */}
            <div>
              <div style={{ fontSize: '11px', color: '#d6b46c', letterSpacing: '1.2px', textTransform: 'uppercase', marginBottom: '8px', fontWeight: 600 }}>
                Fincanda Beliren Semboller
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

            {/* Aşk / Kariyer / Yakın Zaman */}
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
                onClick={() => setReading(null)}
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
                Yeni Fincan Baktır
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
