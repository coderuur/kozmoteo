'use client';
import React, { useState } from 'react';
import { getApiUrl } from '../lib/api';
import { playTone, playCosmicChime } from '../lib/audio';

interface DreamArchiveModalProps {
  archetype: string;
  vector5d: number[];
  soundEnabled: boolean;
  onClose: () => void;
  hasCompletedTest?: boolean;
  onStartBlendTest?: () => void;
}

interface DreamEntry {
  id: string;
  text: string;
  archetype: string;
  symbols?: string[];
  interpretation: string;
  resonance: string;
  timestamp: number;
}

const GOLD = '#D4AF37';
const GOLD_LIGHT = '#FFE699';
const LOCAL_KEY = 'kozmo_dream_archive';
const TRASH_KEY = 'kozmo_dream_trash';

const DREAM_SYMBOL_LEXICON = [
  {
    label: 'Su ve Akışkanlık',
    keywords: ['su', 'ıslak', 'islak', 'yağmur', 'yagmur', 'deniz', 'okyanus', 'nehir', 'dere', 'göl', 'gol', 'sel', 'dalga', 'yüz', 'yuz', 'boğul', 'bogul', 'nem', 'damla', 'akış', 'akis'],
    meaning: 'Su ve ıslaklık imgeleri, Jung psikolojisinde bilinçdışının duygusal katmanını ve bastırılmış hislerin yüzeye sızmasını temsil eder; kontrol etmeye çalıştığın bir duygunun artık sınırlarından taştığına işaret eder.',
    dimension: 'Doğa ve İçsel Akış',
  },
  {
    label: 'Geçiş ve Hareket',
    keywords: ['geçti', 'gecti', 'geç', 'gec', 'yol', 'yürü', 'yuru', 'koş', 'kos', 'araba', 'tren', 'gemi', 'uçak', 'ucak', 'git', 'uzaklaş', 'uzaklas', 'dön', 'don', 'seyahat'],
    meaning: 'Rüyadaki geçiş ve hareket izi, zihninin bir dönemi kapatıp yenisine hazırlanma eşiğinde olduğunu gösterir; bir olayın ya da duygunun yanından sıyrılıp geçmesi, onunla tam vedalaşmadan ilerlediğini anlatır.',
    dimension: 'Ölüm Sonrası ve Zaman Algısı',
  },
  {
    label: 'Yükseklik, Düşme ve Uçuş',
    keywords: ['düş', 'dus', 'uç', 'uc', 'yüksek', 'yuksek', 'uçurum', 'ucurum', 'gök', 'gok', 'bulut', 'kanat', 'çatı', 'cati', 'dağ', 'dag', 'tepe', 'boşluk', 'bosluk'],
    meaning: 'Düşme veya yükselme imgeleri, gündelik hayatta tutunduğun güven zeminini ve kontrol kaygını doğrudan yansıtır; zihnin bırakmakla tutunmak arasındaki gerilimi ölçüyor.',
    dimension: 'Otorite ve Kontrol',
  },
  {
    label: 'Kovalanma ve Gölge',
    keywords: ['kovala', 'kaç', 'kac', 'korku', 'karanlık', 'karanlik', 'gölge', 'golge', 'canavar', 'tehlike', 'saklan', 'peşim', 'pesim', 'takip', 'kabus'],
    meaning: 'Kaçış ve karanlık figürleri, yüzleşmekten kaçındığın ama seni içeriden takip eden Gölge yanının somutlaşmış halidir; korkunun kendisi değil, ona sırtını dönmen gerilimi büyütüyor.',
    dimension: 'İçsel Yüzleşme',
  },
  {
    label: 'Ev, Kapı ve Labirent',
    keywords: ['ev', 'oda', 'kapı', 'kapi', 'pencere', 'merdiven', 'koridor', 'duvar', 'kilit', 'anahtar', 'kaybol', 'labirent', 'bina', 'salon'],
    meaning: 'Mekân ve eşik imgeleri doğrudan kendi zihninin mimarisini simgeler; açılan veya kilitli kalan her kapı, hayatında henüz karar vermediğin bir alanı işaret eder.',
    dimension: 'Ritüel ve İçsel Düzen',
  },
  {
    label: 'İlişki, Yüzler ve Bağ',
    keywords: ['anne', 'baba', 'sevgili', 'eski', 'arkadaş', 'arkadas', 'aile', 'insan', 'kalabalık', 'kalabalik', 'yabancı', 'yabanci', 'sarıl', 'saril', 'konuş', 'konus', 'göz', 'goz', 'ağla', 'agla'],
    meaning: 'Rüyanda beliren kişiler çoğu zaman gerçek hayattaki karşılıklarından çok, sende uyandırdıkları duygunun ve söylenmemiş cümlelerin taşıyıcısıdır.',
    dimension: 'Vicdan ve Bağlılık',
  },
  {
    label: 'Ateş, Işık ve Gökyüzü',
    keywords: ['ateş', 'ates', 'yan', 'ışık', 'isik', 'güneş', 'gunes', 'ay', 'yıldız', 'yildiz', 'parla', 'alev', 'mum', 'şafak', 'safak'],
    meaning: 'Işık ve ateş sembolleri dönüşüm, arınma ve yakıcı bir farkındalık anına işaret eder; eski bir kalıbın eriyip yerini daha berrak bir iradeye bırakmak istediğini gösterir.',
    dimension: 'Yaratıcı ve Aşkınlık',
  },
  {
    label: 'Ölüm, Kayıp ve Yenilenme',
    keywords: ['öl', 'ol', 'mezar', 'cenaze', 'kayıp', 'kayip', 'veda', 'bit', 'tabut', 'ruh', 'hayalet'],
    meaning: 'Rüyadaki ölüm veya kayıp imgeleri kelimenin düz anlamıyla bir son değil, eski bir kimliğin ya da alışkanlığın artık sana dar gelip sembolik olarak kapanmasıdır.',
    dimension: 'Ölüm Sonrası ve Dönüşüm',
  },
  {
    label: 'Doğa ve Hayvanlar',
    keywords: ['orman', 'ağaç', 'agac', 'çiçek', 'cicek', 'toprak', 'hayvan', 'kedi', 'köpek', 'kopek', 'yılan', 'yilan', 'kuş', 'kus', 'kurt', 'at', 'balık', 'balik', 'böcek', 'bocek'],
    meaning: 'Doğa ve hayvan figürleri, rasyonel aklın bastırdığı içgüdüsel bilgeliği temsil eder; zihnin hesaptan çok sezgiye kulak vermeni istiyor.',
    dimension: 'Doğa ve Kozmik Bütünlük',
  },
  {
    label: 'Ayna, Beden ve Ses',
    keywords: ['ayna', 'diş', 'dis', 'saç', 'sac', 'çıplak', 'ciplak', 'kan', 'el', 'ayak', 'ses', 'çığlık', 'ciglik', 'sus', 'konuşama'],
    meaning: 'Beden ve sesle ilgili imgeler, dışarıya gösterdiğin maskeyle içeride gerçekten hissettiğin benlik arasındaki kırılganlığı ve duyulma ihtiyacını öne çıkarır.',
    dimension: 'Ritüel ve Benlik',
  },
  {
    label: 'Sınav, Zaman ve Gecikme',
    keywords: ['sınav', 'sinav', 'okul', 'ders', 'geç kal', 'gec kal', 'saat', 'zaman', 'yetiş', 'yetis', 'unut', 'hata'],
    meaning: 'Sınav veya yetişememe teması, dış dünyanın beklentilerine göre kendini sürekli ölçme alışkanlığını ve içsel yetersizlik baskısını açığa çıkarır.',
    dimension: 'Otorite ve Özgürlük',
  },
];

const analyzeDreamLocally = (archetype: string, dreamText: string, vector5d: number[]) => {
  const lower = dreamText.toLowerCase();
  const matched = DREAM_SYMBOL_LEXICON
    .map((entry) => ({
      entry,
      hits: entry.keywords.filter((kw) => lower.includes(kw)).length,
    }))
    .filter((m) => m.hits > 0)
    .sort((a, b) => b.hits - a.hits);

  const words = dreamText
    .split(/\s+/)
    .map((w) => w.replace(/[.,!?;:"'()\[\]]/g, ''))
    .filter((w) => w.length >= 3);
  const uniqueWords = Array.from(new Set(words)).slice(0, 4);
  const quotedPhrase = dreamText.trim().slice(0, 70);

  const dimNames = ['Tektanrıcılık', 'Ritüel ve Pratik', 'Ölüm Sonrası', 'Otorite ve Gelenek', 'Doğa ve Kozmos'];
  let dominantDim = 'Doğa ve Kozmos';
  if (Array.isArray(vector5d) && vector5d.length >= 5) {
    let maxIdx = 0;
    for (let i = 1; i < 5; i++) {
      if (vector5d[i] > vector5d[maxIdx]) maxIdx = i;
    }
    dominantDim = dimNames[maxIdx];
  }

  if (matched.length > 0) {
    const top = matched.slice(0, 2).map((m) => m.entry);
    const symbols = top.map((e) => e.label);
    const interpretation =
      top.length >= 2
        ? `Rüyandaki "${quotedPhrase}" imgesinde iki belirgin iz öne çıkıyor: ${top[0].label} ve ${top[1].label}. ${top[0].meaning} Aynı zamanda ${top[1].meaning.charAt(0).toLowerCase()}${top[1].meaning.slice(1)} ${archetype} mizacınla birleştiğinde bu rüya, yalnızca izleyici kalmak yerine hissettiğin duyguya isim koymanı istiyor.`
        : `Rüyandaki "${quotedPhrase}" sahnesinde en güçlü sembol ${top[0].label}. ${top[0].meaning} ${archetype} bakış açın bu deneyimi aceleyle bastırmak yerine sakin bir farkındalıkla okumanı öneriyor.`;
    return {
      symbols,
      interpretation,
      resonance: `Rüyan özellikle ${top[0].dimension} temasıyla ve profilindeki ${dominantDim} ekseniyle doğrudan rezonans kuruyor.`,
    };
  }

  const wordHint = uniqueWords.length > 0
    ? uniqueWords.slice(0, 3).map((w) => `"${w}"`).join(', ')
    : `"${quotedPhrase}"`;

  const interpretation =
    words.length < 4
      ? `Rüyanda özellikle ${wordHint} ifadesi öne çıkıyor; metin çok kısa olduğu için bilinçaltın tam bir hikâye yerine tek bir anlık iz bırakmış. ${archetype} perspektifinden bakıldığında bu parça, gün içinde hızla geçiştirdiğin bir duygunun gece kısa bir flaş gibi geri dönmesine benziyor. Mekânı, yanında kimin olduğunu ve uyandığındaki duyguyu birkaç cümle daha eklersen çok daha derin bir okuma çıkarabilirim.`
      : `Rüyandaki ${wordHint} vurguları, kalıp sembollerden çok kişisel hafızandan beslenen özgün bir sahne kuruyor. ${archetype} eğiliminle birleştiğinde bilinçaltın, gündüz mantıkla açıklayamadığın bir detayı bu görüntüler üzerinden yeniden işliyor. Bu sahnede seni en çok şaşırtan ya da huzursuz eden an hangisiydi — asıl mesaj tam o kırılma noktasında saklı.`;

  return {
    symbols: ['Serbest İmge', 'Kişisel Hafıza'],
    interpretation,
    resonance: `Rüyan, profilindeki ${dominantDim} ekseniyle sessiz ama kişisel bir bağ kuruyor.`,
  };
};

export const DreamArchiveModal: React.FC<DreamArchiveModalProps> = ({
  archetype, vector5d, soundEnabled, onClose, hasCompletedTest = true, onStartBlendTest
}) => {
  const [dreamText, setDreamText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [dreams, setDreams] = useState<DreamEntry[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  });
  const [trash, setTrash] = useState<DreamEntry[]>(() => {
    try {
      const raw = localStorage.getItem(TRASH_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  });
  const [activeTab, setActiveTab] = useState<'write' | 'archive'>('write');

  const persistDreams = (nextDreams: DreamEntry[], nextTrash?: DreamEntry[]) => {
    setDreams(nextDreams);
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(nextDreams)); } catch {}
    if (nextTrash !== undefined) {
      setTrash(nextTrash);
      try { localStorage.setItem(TRASH_KEY, JSON.stringify(nextTrash)); } catch {}
    }
  };

  const handleInterpret = async () => {
    const cleanText = dreamText.trim();
    if (!cleanText || cleanText.length < 10) {
      alert('Lütfen en az 10 karakter bir rüya açıklaması yaz.');
      return;
    }
    setIsLoading(true);
    playTone(216, 'sine', 1.0, soundEnabled);

    let symbols: string[] = [];
    let interpretation = '';
    let resonance = '';

    try {
      const res = await fetch(`${getApiUrl()}/api/dream-interpret`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dream_text: cleanText, archetype, vector: vector5d })
      });
      if (res.ok) {
        const data = await res.json();
        const rawInterp = String(data.interpretation || '');
        // Eski jenerik fallback dönerse yerel sembolik analizi devreye al
        const isGenericBoilerplate = rawInterp.includes('bastırılmış bir özgürlük arzusunu yansıtıyor. Semboller bilinçaltının çözülmeye çalıştığı');
        if (!rawInterp || isGenericBoilerplate) {
          throw new Error('generic_fallback');
        }
        symbols = Array.isArray(data.symbols) ? data.symbols : [];
        interpretation = rawInterp;
        resonance = String(data.resonance || '');
      } else {
        throw new Error('API hatası');
      }
    } catch {
      const local = analyzeDreamLocally(archetype, cleanText, vector5d);
      symbols = local.symbols;
      interpretation = local.interpretation;
      resonance = local.resonance;
    }

    const entry: DreamEntry = {
      id: Date.now().toString(),
      text: cleanText,
      archetype,
      symbols,
      interpretation,
      resonance,
      timestamp: Date.now()
    };
    persistDreams([entry, ...dreams].slice(0, 30));
    playCosmicChime(soundEnabled);
    setDreamText('');
    setActiveTab('archive');
    setIsLoading(false);
  };

  const deleteDream = (id: string) => {
    const target = dreams.find((d) => d.id === id);
    if (!target) return;
    const updatedDreams = dreams.filter((d) => d.id !== id);
    const updatedTrash = [target, ...trash.filter((t) => t.id !== id)].slice(0, 10);
    persistDreams(updatedDreams, updatedTrash);
  };

  const restoreLastDeleted = () => {
    if (trash.length === 0) return;
    const [latest, ...restTrash] = trash;
    const updatedDreams = [latest, ...dreams.filter((d) => d.id !== latest.id)].sort(
      (a, b) => b.timestamp - a.timestamp
    );
    persistDreams(updatedDreams, restTrash);
    playTone(540, 'sine', 0.2, soundEnabled);
  };

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(5,4,8,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
      <div onClick={(e) => e.stopPropagation()}
        data-lenis-prevent=""
        style={{ backgroundColor: '#12101a', border: '1px solid rgba(214, 180, 108, 0.34)', borderRadius: '14px', maxWidth: '640px', width: '100%', maxHeight: '90vh', overflowY: 'auto', overflowX: 'hidden', padding: '28px 24px', position: 'relative', boxShadow: '0 24px 56px rgba(0, 0, 0, 0.62)' }}
      >
        {/* Arka Plan Canlı Rüya Bulutları ve Dönen Spiraller */}
        <div className="kozmo-modal-ambient" aria-hidden="true">
          <svg width="100%" height="260" viewBox="0 0 640 260" fill="none" preserveAspectRatio="xMidYMin slice">
            <g className="kozmo-dream-spiral-cw" style={{ transformOrigin: '86px 76px' }}>
              <path
                d="M86 30 C116 30, 134 54, 130 80 C126 106, 102 122, 78 118 C56 114, 44 94, 48 74 C52 56, 70 46, 86 50 C100 54, 108 66, 104 78"
                stroke="rgba(214, 180, 108, 0.16)"
                strokeWidth="1.2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
            </g>
            <g className="kozmo-dream-spiral-ccw" style={{ transformOrigin: '556px 96px' }}>
              <path
                d="M556 44 C590 44, 610 72, 606 102 C602 132, 574 150, 546 146 C520 142, 506 118, 510 94 C514 74, 534 62, 554 66"
                stroke="rgba(234, 210, 156, 0.13)"
                strokeWidth="1.1"
                strokeDasharray="6 5"
                strokeLinecap="round"
              />
            </g>
            <g className="kozmo-dream-cloud-drift-1">
              <path
                d="M36 168 C50 152, 74 152, 88 164 C100 148, 128 150, 140 168 Z"
                fill="rgba(214, 180, 108, 0.05)"
                stroke="rgba(214, 180, 108, 0.14)"
                strokeWidth="1"
              />
            </g>
            <g className="kozmo-dream-cloud-drift-2">
              <path
                d="M440 202 C454 186, 480 186, 496 198 C510 182, 540 184, 554 202 Z"
                fill="rgba(214, 180, 108, 0.04)"
                stroke="rgba(214, 180, 108, 0.12)"
                strokeWidth="1"
              />
            </g>
            <circle className="kozmo-constellation-star" cx="195" cy="48" r="1.8" fill="rgba(234, 210, 156, 0.5)" />
            <circle className="kozmo-constellation-star" cx="445" cy="54" r="2.1" fill="rgba(214, 180, 108, 0.45)" style={{ animationDelay: '0.6s' }} />
            <circle className="kozmo-constellation-star" cx="320" cy="28" r="1.5" fill="rgba(234, 210, 156, 0.4)" style={{ animationDelay: '1.1s' }} />
          </svg>
        </div>

        <button onClick={onClose} aria-label="Kapat" style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 4, background: 'transparent', border: 'none', color: '#9e99a8', fontSize: '20px', cursor: 'pointer' }}>×</button>

        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ fontSize: '11px', color: '#d6b46c', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '6px', fontWeight: 600 }}>Rüya Arşivi</div>
          <h2 style={{ color: GOLD_LIGHT, fontSize: '24px', margin: '0 0 8px 0' }}>Gece Felsefesi</h2>
          <p style={{ color: '#9e99a8', fontSize: '13px', margin: 0 }}>Rüyalarındaki somut semboller, mekânlar ve duygular üzerinden felsefi ve Jungian analiz.</p>
        </div>

        {/* Sekmeler */}
        <div style={{ display: 'flex', gap: '1px', backgroundColor: 'rgba(242, 239, 233, 0.08)', borderRadius: '8px', overflow: 'hidden', marginBottom: '20px' }}>
          {(['write', 'archive'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{ flex: 1, padding: '10px', background: activeTab === tab ? '#181523' : '#12101a', border: 'none', color: activeTab === tab ? GOLD_LIGHT : '#9e99a8', fontSize: '13px', cursor: 'pointer', fontWeight: activeTab === tab ? 600 : 400, transition: 'all 0.2s' }}>
              {tab === 'write' ? 'Rüya Yaz' : `Arşiv (${dreams.length})`}
            </button>
          ))}
        </div>

        {activeTab === 'write' && (
          <>
            <div style={{ backgroundColor: '#181523', border: '1px solid rgba(242, 239, 233, 0.10)', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
              <div style={{ fontSize: '11px', color: '#d6b46c', letterSpacing: '1.5px', marginBottom: '8px' }}>Şu anki arketip frekansın</div>
              <div style={{ fontSize: '16px', color: GOLD_LIGHT, fontWeight: 'bold' }}>{archetype}</div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>Gece gördüğün rüyayı anlat:</label>
              <textarea
                value={dreamText}
                onChange={e => setDreamText(e.target.value)}
                placeholder="Rüyamda... (gördüğün nesneler, mekânlar, kişiler ve hissettiğin duygu — ne kadar somut yazarsan analiz o kadar derin olur)"
                rows={5}
                style={{ width: '100%', padding: '14px', backgroundColor: '#13111f', border: '1px solid #3d3558', color: '#e5e7eb', borderRadius: '8px', fontSize: '14px', lineHeight: '1.6', resize: 'vertical', outline: 'none', boxSizing: 'border-box' }}
              />
              <div style={{ textAlign: 'right', fontSize: '11px', color: '#6b7280', marginTop: '4px' }}>{dreamText.length} karakter</div>
            </div>

            <button
              onClick={handleInterpret}
              disabled={isLoading || dreamText.trim().length < 10}
              style={{ width: '100%', padding: '14px', backgroundColor: isLoading || dreamText.trim().length < 10 ? '#181523' : '#d6b46c', border: 'none', color: isLoading || dreamText.trim().length < 10 ? '#6e6a78' : '#09080d', borderRadius: '8px', fontWeight: 700, fontSize: '14px', cursor: isLoading || dreamText.trim().length < 10 ? 'not-allowed' : 'pointer', transition: 'all 0.2s' }}
            >
              {isLoading ? 'Rüya sembolleri çözümleniyor...' : 'Felsefi Yorum Al'}
            </button>

            <div style={{ marginTop: '16px', backgroundColor: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.2)', borderRadius: '8px', padding: '12px' }}>
              <p style={{ color: '#94a3b8', fontSize: '12px', lineHeight: '1.6', margin: 0 }}>
                <strong style={{ color: '#FFE699' }}>Not:</strong> Rüyaların yalnızca kendi cihazında saklanır. Analiz, yazdığın somut imgeler ve arketipine göre sana özel üretilir.
              </p>
            </div>
          </>
        )}

        {activeTab === 'archive' && (
          <>
            {/* Yanlışlıkla silinen rüyayı geri alma çubuğu */}
            {trash.length > 0 && (
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                backgroundColor: 'rgba(214, 180, 108, 0.09)',
                border: '1px solid rgba(214, 180, 108, 0.35)',
                borderRadius: '10px',
                padding: '10px 14px',
                marginBottom: '14px'
              }}>
                <span style={{ fontSize: '12px', color: '#e2e8f0' }}>
                  Silinen son rüya: <em>&ldquo;{trash[0].text.slice(0, 36)}{trash[0].text.length > 36 ? '...' : ''}&rdquo;</em>
                </span>
                <button
                  type="button"
                  onClick={restoreLastDeleted}
                  style={{
                    backgroundColor: '#d6b46c',
                    color: '#09080d',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '6px 12px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    flexShrink: 0
                  }}
                >
                  Geri Al
                </button>
              </div>
            )}

            {dreams.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 20px', backgroundColor: '#111116', borderRadius: '10px', border: '1px dashed rgba(212,175,55,0.25)' }}>
                <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '12px' }}>Henüz hiç rüya kaydın yok. İlk rüyanı anlat.</p>
                <button onClick={() => setActiveTab('write')} style={{ marginTop: '4px', padding: '8px 20px', background: 'rgba(212,175,55,0.12)', border: '1px solid rgba(212,175,55,0.45)', color: '#FFE699', borderRadius: '20px', cursor: 'pointer', fontSize: '12px' }}>
                  Rüya Yaz
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {dreams.map(dream => (
                  <div key={dream.id} style={{ backgroundColor: '#0f0d1e', border: '1px solid #2d2645', borderRadius: '12px', padding: '16px' }}>
                    {/* Üst satır: Arketip solda, tarih + ayrı Sil butonu sağda (üst üste binme yok) */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '11px', color: '#FFE699', fontWeight: 'bold', letterSpacing: '0.5px' }}>{dream.archetype}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '10.5px', color: '#6b7280' }}>
                          {new Date(dream.timestamp).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteDream(dream.id)}
                          style={{
                            background: 'rgba(255, 255, 255, 0.04)',
                            border: '1px solid rgba(255, 255, 255, 0.10)',
                            borderRadius: '6px',
                            color: '#9e99a8',
                            cursor: 'pointer',
                            fontSize: '10.5px',
                            padding: '3px 8px'
                          }}
                        >
                          Sil
                        </button>
                      </div>
                    </div>

                    <p style={{ color: '#cbd5e1', fontSize: '13px', fontStyle: 'italic', borderLeft: '2px solid #3d3558', paddingLeft: '10px', margin: '0 0 12px 0', lineHeight: '1.55' }}>
                      &ldquo;{dream.text}&rdquo;
                    </p>

                    {dream.symbols && dream.symbols.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                        {dream.symbols.map((sym, idx) => (
                          <span
                            key={idx}
                            style={{
                              fontSize: '10.5px',
                              color: '#ead29c',
                              backgroundColor: 'rgba(214, 180, 108, 0.10)',
                              border: '1px solid rgba(214, 180, 108, 0.28)',
                              borderRadius: '6px',
                              padding: '2px 8px'
                            }}
                          >
                            {sym}
                          </span>
                        ))}
                      </div>
                    )}

                    <div style={{ backgroundColor: 'rgba(212,175,55,0.08)', borderRadius: '8px', padding: '12px', marginBottom: '8px' }}>
                      <div style={{ fontSize: '10px', color: GOLD, letterSpacing: '2px', marginBottom: '6px' }}>FELSEFİ YORUM</div>
                      <p style={{ color: '#e2e8f0', fontSize: '13px', lineHeight: '1.65', margin: 0 }}>{dream.interpretation}</p>
                    </div>

                    <div style={{ fontSize: '11px', color: '#9e99a8', fontStyle: 'italic' }}>↯ {dream.resonance}</div>
                  </div>
                ))}

                {!hasCompletedTest && onStartBlendTest && (
                  <div style={{
                    backgroundColor: 'rgba(212, 175, 55, 0.08)',
                    border: '1px solid rgba(212, 175, 55, 0.35)',
                    borderRadius: '12px',
                    padding: '16px',
                    textAlign: 'center',
                    marginTop: '6px'
                  }}>
                    <p style={{ color: '#FFE699', fontSize: '13px', lineHeight: 1.55, margin: '0 0 12px 0' }}>
                      Rüyanın sembollerini gördün. Şimdi bunu kendi inanç ve dünya görüşünle harmanlayıp sana özel sentezini görmek ister misin?
                    </p>
                    <button
                      type="button"
                      onClick={onStartBlendTest}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        backgroundColor: '#d6b46c',
                        border: 'none',
                        borderRadius: '999px',
                        color: '#07060c',
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: 'pointer'
                      }}
                    >
                      İnancımla Harmanla · 12 Soruluk Hızlı Keşif
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
