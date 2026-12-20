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
  emotionalTone?: string;
  interpretation: string;
  wakingLifeClue?: string;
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
  const [analysisPhase, setAnalysisPhase] = useState(0);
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
    setAnalysisPhase(0);
    playTone(216, 'sine', 0.8, soundEnabled);

    const startedAt = Date.now();
    const phaseTimer = window.setTimeout(() => {
      setAnalysisPhase(1);
      playTone(396, 'triangle', 0.3, soundEnabled);
    }, 1050);

    let symbols: string[] = [];
    let emotionalTone = '';
    let interpretation = '';
    let wakingLifeClue = '';
    let resonance = '';

    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 16000);
      const res = await fetch(`${getApiUrl()}/api/dream-interpret`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dream_text: cleanText, archetype, vector: vector5d }),
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        const rawInterp = String(data.interpretation || '');
        // Eski jenerik fallback dönerse yerel sembolik analizi devreye al
        const isGenericBoilerplate = rawInterp.includes('bastırılmış bir özgürlük arzusunu yansıtıyor. Semboller bilinçaltının çözülmeye çalıştığı');
        if (!rawInterp || isGenericBoilerplate) {
          throw new Error('generic_fallback');
        }
        symbols = Array.isArray(data.symbols) ? data.symbols : [];
        emotionalTone = String(data.emotional_tone || '');
        interpretation = rawInterp;
        wakingLifeClue = String(data.waking_life_clue || '');
        resonance = String(data.resonance || '');
      } else {
        throw new Error('API hatası');
      }
    } catch {
      const local = analyzeDreamLocally(archetype, cleanText, vector5d);
      symbols = local.symbols;
      emotionalTone = 'Bilinçaltı Sembol Çözümlemesi';
      interpretation = local.interpretation;
      wakingLifeClue = 'Uyandığında aklında ilk kalan duyguyu bugün kısa bir not olarak yazmak, rüyadaki sahnenin gerçek hayatındaki karşılığını netleştirecektir.';
      resonance = local.resonance;
    }

    // Rüya çözümleme ritüel animasyonu en az 2.1 saniye akıcı şekilde görünsün
    const elapsed = Date.now() - startedAt;
    if (elapsed < 2100) {
      await new Promise((resolve) => window.setTimeout(resolve, 2100 - elapsed));
    }
    window.clearTimeout(phaseTimer);

    const entry: DreamEntry = {
      id: Date.now().toString(),
      text: cleanText,
      archetype,
      symbols,
      emotionalTone: emotionalTone || undefined,
      interpretation,
      wakingLifeClue: wakingLifeClue || undefined,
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

  const permanentlyDeleteLastTrash = () => {
    if (trash.length === 0) return;
    const [, ...restTrash] = trash;
    persistDreams(dreams, restTrash);
    playTone(280, 'sine', 0.14, soundEnabled);
  };

  const emptyDreamTrash = () => {
    persistDreams(dreams, []);
    playTone(240, 'sine', 0.16, soundEnabled);
  };

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(5,4,8,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
      <div onClick={(e) => e.stopPropagation()}
        data-lenis-prevent=""
        style={{ backgroundColor: '#12101a', border: '1px solid rgba(214, 180, 108, 0.34)', borderRadius: '14px', maxWidth: '640px', width: '100%', maxHeight: '90vh', overflowY: 'auto', overflowX: 'hidden', padding: '28px 24px', position: 'relative', boxShadow: '0 24px 56px rgba(0, 0, 0, 0.62)' }}
      >
        {/* Çok Katmanlı Canlı Rüya Gökyüzü: Dönen Spiraller, Bulutlar, Kayan Yıldızlar ve Yükselen Işık Zerreleri */}
        <div className="kozmo-modal-ambient" style={{ bottom: 0 }} aria-hidden="true">
          <svg width="100%" height="100%" viewBox="0 0 640 520" fill="none" preserveAspectRatio="xMidYMid slice">
            <defs>
              <radialGradient id="dreamModalGlow" cx="50%" cy="22%" r="55%">
                <stop offset="0%" stopColor="rgba(214, 180, 108, 0.14)" />
                <stop offset="100%" stopColor="rgba(214, 180, 108, 0)" />
              </radialGradient>
            </defs>
            <rect width="640" height="520" fill="url(#dreamModalGlow)" />

            {/* Sol Üst Dönen Bilinçaltı Spirali */}
            <g className="kozmo-dream-spiral-cw" style={{ transformOrigin: '86px 86px' }}>
              <path
                d="M86 24 C126 24, 152 54, 148 92 C144 128, 112 152, 76 146 C44 140, 26 112, 32 82 C38 56, 62 42, 86 48 C106 54, 118 72, 112 90 C106 106, 88 112, 74 106"
                stroke="rgba(214, 180, 108, 0.24)"
                strokeWidth="1.35"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
            </g>

            {/* Sağ Üst Ters Dönen Spiral */}
            <g className="kozmo-dream-spiral-ccw" style={{ transformOrigin: '554px 104px' }}>
              <path
                d="M554 38 C596 38, 622 72, 616 112 C610 150, 574 174, 538 168 C504 162, 486 132, 492 100 C498 72, 524 56, 552 62 C572 68, 584 86, 578 106"
                stroke="rgba(234, 210, 156, 0.20)"
                strokeWidth="1.25"
                strokeDasharray="6 5"
                strokeLinecap="round"
              />
            </g>

            {/* Alt Merkez Geniş Rüya Girdabı */}
            <g className="kozmo-dream-spiral-cw" style={{ transformOrigin: '320px 440px', animationDuration: '42s' }}>
              <circle cx="320" cy="440" r="115" stroke="rgba(214, 180, 108, 0.09)" strokeWidth="1" strokeDasharray="8 8" />
              <circle cx="320" cy="440" r="76" stroke="rgba(234, 210, 156, 0.08)" strokeWidth="0.9" strokeDasharray="3 6" />
            </g>

            {/* Kayan Yıldızlar */}
            <line className="kozmo-dream-meteor-1" x1="110" y1="32" x2="182" y2="74" stroke="rgba(234, 210, 156, 0.72)" strokeWidth="1.4" strokeLinecap="round" />
            <line className="kozmo-dream-meteor-2" x1="510" y1="48" x2="438" y2="96" stroke="rgba(214, 180, 108, 0.6)" strokeWidth="1.2" strokeLinecap="round" />

            {/* Süzülen Katmanlı Rüya Bulutları */}
            <g className="kozmo-dream-cloud-drift-1">
              <path
                d="M18 176 C36 156, 66 156, 84 170 C98 152, 134 154, 150 176 Z"
                fill="rgba(214, 180, 108, 0.08)"
                stroke="rgba(214, 180, 108, 0.22)"
                strokeWidth="1.1"
              />
            </g>
            <g className="kozmo-dream-cloud-drift-2">
              <path
                d="M448 214 C468 194, 502 194, 520 208 C536 188, 574 192, 592 214 Z"
                fill="rgba(214, 180, 108, 0.07)"
                stroke="rgba(214, 180, 108, 0.20)"
                strokeWidth="1.1"
              />
            </g>
            <g className="kozmo-dream-cloud-drift-1" style={{ animationDuration: '20s', animationDelay: '-5s' }}>
              <path
                d="M170 432 C192 414, 228 414, 248 428 C266 410, 306 412, 326 432 Z"
                fill="rgba(234, 210, 156, 0.05)"
                stroke="rgba(214, 180, 108, 0.14)"
                strokeWidth="1"
              />
            </g>

            {/* Yükselen Düşünce Baloncukları / Yıldız Zerreleri */}
            {[
              { cx: 140, cy: 360, r: 2.1, d: '0s' },
              { cx: 245, cy: 410, r: 1.7, d: '1.1s' },
              { cx: 388, cy: 380, r: 2.3, d: '0.6s' },
              { cx: 492, cy: 340, r: 1.9, d: '1.8s' },
              { cx: 318, cy: 290, r: 1.6, d: '2.3s' },
            ].map((mote, i) => (
              <circle
                key={i}
                className="kozmo-dream-mote-rise"
                cx={mote.cx}
                cy={mote.cy}
                r={mote.r}
                fill="#ead29c"
                style={{ animationDelay: mote.d }}
              />
            ))}

            {/* Parıldayan Sabit Gökyüzü Yıldızları */}
            <circle className="kozmo-constellation-star" cx="195" cy="48" r="2.1" fill="rgba(234, 210, 156, 0.72)" />
            <circle className="kozmo-constellation-star" cx="445" cy="54" r="2.4" fill="rgba(214, 180, 108, 0.65)" style={{ animationDelay: '0.6s' }} />
            <circle className="kozmo-constellation-star" cx="320" cy="24" r="1.8" fill="rgba(234, 210, 156, 0.6)" style={{ animationDelay: '1.1s' }} />
          </svg>
        </div>

        <button onClick={onClose} aria-label="Kapat" style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 4, background: 'transparent', border: 'none', color: '#9e99a8', fontSize: '20px', cursor: 'pointer' }}>×</button>

        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', marginBottom: '20px' }}>
          {/* Nefes Alan Hilal Ay + Rüya Gözü Amblemi (Yazarken Işıldar) */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }} aria-hidden="true">
            <svg
              width="66"
              height="54"
              viewBox="0 0 66 54"
              fill="none"
              className="kozmo-dream-emblem-float"
              style={{
                filter: dreamText.length > 0 ? 'drop-shadow(0 0 12px rgba(234, 210, 156, 0.45))' : 'drop-shadow(0 0 6px rgba(214, 180, 108, 0.25))',
                transition: 'filter 0.3s ease',
              }}
            >
              <circle cx="33" cy="27" r="23" stroke="rgba(214, 180, 108, 0.3)" strokeWidth="0.9" strokeDasharray="3 3" className="kozmo-dream-spiral-cw" style={{ transformOrigin: '33px 27px', animationDuration: dreamText.length > 0 ? '10s' : '22s' }} />
              <path
                d="M37 11 C27 12, 20 19, 20 28 C20 37, 28 44, 37 44 C41 44, 44 42.5, 47 40.5 C40 40.5, 34 36, 33 29.5 C31.5 22, 36 15, 43 12.5 C41 11.2, 39 10.8, 37 11Z"
                fill="rgba(234, 210, 156, 0.18)"
                stroke="#ead29c"
                strokeWidth="1.35"
              />
              <path d="M24 27 C28 22.5, 36 22.5, 40 27 C36 31.5, 28 31.5, 24 27Z" stroke="#d6b46c" strokeWidth="1.05" />
              <circle cx="32" cy="27" r="2" fill="#fff4d1" className="kozmo-constellation-star" />
            </svg>
          </div>
          <div style={{ fontSize: '11px', color: '#d6b46c', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '6px', fontWeight: 600 }}>Rüya Arşivi</div>
          <h2 style={{ color: GOLD_LIGHT, fontSize: '24px', margin: '0 0 8px 0' }}>Gece Felsefesi</h2>
          <p style={{ color: '#9e99a8', fontSize: '13px', margin: 0 }}>Rüyalarındaki somut semboller, mekânlar ve duygular üzerinden felsefi ve Jungian analiz.</p>
        </div>

        {/* Sekmeler */}
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', gap: '1px', backgroundColor: 'rgba(242, 239, 233, 0.08)', borderRadius: '8px', overflow: 'hidden', marginBottom: '20px' }}>
          {(['write', 'archive'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{ flex: 1, padding: '10px', background: activeTab === tab ? '#181523' : '#12101a', border: 'none', color: activeTab === tab ? GOLD_LIGHT : '#9e99a8', fontSize: '13px', cursor: 'pointer', fontWeight: activeTab === tab ? 600 : 400, transition: 'all 0.2s' }}>
              {tab === 'write' ? 'Rüya Yaz' : `Arşiv (${dreams.length})`}
            </button>
          ))}
        </div>

        {isLoading ? (
          /* HİPNOTİK RÜYA ÇÖZÜMLEME ARA SEKANSI (~2.1sn) */
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              minHeight: '290px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '28px 16px',
              borderRadius: '14px',
              background: 'radial-gradient(circle at 50% 45%, rgba(214, 180, 108, 0.14) 0%, rgba(14, 12, 22, 0.9) 72%)',
              border: '1px solid rgba(214, 180, 108, 0.35)',
            }}
          >
            <svg width="168" height="148" viewBox="0 0 168 148" fill="none" aria-hidden="true" style={{ marginBottom: '12px' }}>
              <g className="kozmo-anim-spiral-cw" style={{ transformOrigin: '84px 72px', animationDuration: '4.5s', animationIterationCount: 'infinite' }}>
                <path
                  d="M84 12 C118 12, 142 38, 140 72 C138 106, 110 128, 78 124 C50 120, 32 96, 36 70 C40 48, 60 34, 82 38 C100 42, 110 58, 106 74"
                  stroke="#d6b46c"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  strokeLinecap="round"
                />
              </g>
              <g className="kozmo-anim-spiral-ccw" style={{ transformOrigin: '84px 72px', animationDuration: '3.2s' }}>
                <circle cx="84" cy="72" r="40" stroke="rgba(234, 210, 156, 0.45)" strokeWidth="1" strokeDasharray="8 6" />
                <circle cx="84" cy="32" r="3" fill="#ead29c" />
                <circle cx="124" cy="72" r="2.2" fill="#d6b46c" />
              </g>
              <path d="M58 72 C68 58, 100 58, 110 72 C100 86, 68 86, 58 72Z" fill="rgba(234, 210, 156, 0.12)" stroke="#ead29c" strokeWidth="1.5" />
              <circle cx="84" cy="72" r="6" fill="#d6b46c" className="kozmo-constellation-star" />
              <circle cx="84" cy="72" r="2.4" fill="#fff8e0" />
              <g className="kozmo-dream-cloud-drift-1" style={{ animationDuration: '4s' }}>
                <path d="M10 128 C22 116, 42 116, 54 124 C64 114, 86 116, 96 128 Z" fill="rgba(24, 21, 35, 0.92)" stroke="rgba(214, 180, 108, 0.55)" strokeWidth="1.1" />
              </g>
              <g className="kozmo-dream-cloud-drift-2" style={{ animationDuration: '4.6s' }}>
                <path d="M88 136 C100 124, 120 124, 132 132 C142 122, 158 124, 164 136 Z" fill="rgba(24, 21, 35, 0.92)" stroke="rgba(214, 180, 108, 0.45)" strokeWidth="1.1" />
              </g>
            </svg>

            <div className="kozmo-serif" style={{ color: '#FFE699', fontSize: '20px', marginBottom: '6px' }}>
              Rüyan Çözümleniyor...
            </div>
            <p style={{ color: '#cbd5e1', fontSize: '13px', fontStyle: 'italic', margin: '0 0 18px 0', minHeight: '20px' }}>
              {analysisPhase === 0
                ? 'Rüyandaki imgeler, mekânlar ve duygular ayrıştırılıyor...'
                : 'Bilinçaltı sembolleri felsefi haritanla eşleştiriliyor...'}
            </p>
            <div style={{ width: 'min(260px, 82%)', height: '4px', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '999px', overflow: 'hidden' }}>
              <div className="kozmo-tarot-interpret-bar" />
            </div>
          </div>
        ) : activeTab === 'write' && (
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ backgroundColor: 'rgba(24, 21, 35, 0.85)', border: '1px solid rgba(242, 239, 233, 0.10)', borderRadius: '10px', padding: '14px 16px', marginBottom: '14px' }}>
              <div style={{ fontSize: '11px', color: '#d6b46c', letterSpacing: '1.5px', marginBottom: '4px' }}>Şu anki arketip frekansın</div>
              <div style={{ fontSize: '16px', color: GOLD_LIGHT, fontWeight: 'bold' }}>{archetype}</div>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>Gece gördüğün rüyayı anlat:</label>
              <textarea
                value={dreamText}
                onChange={e => setDreamText(e.target.value)}
                placeholder="Rüyamda... (gördüğün nesneler, mekânlar, kişiler ve hissettiğin duygu — ne kadar somut yazarsan analiz o kadar derin olur)"
                rows={5}
                style={{ width: '100%', padding: '14px', backgroundColor: 'rgba(19, 17, 31, 0.9)', border: dreamText.trim().length >= 10 ? '1px solid rgba(214, 180, 108, 0.5)' : '1px solid #3d3558', color: '#e5e7eb', borderRadius: '10px', fontSize: '14px', lineHeight: '1.6', resize: 'vertical', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.25s ease' }}
              />
              {/* Rüya Derinliği Canlı İlerleme Çizgisi */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginTop: '6px' }}>
                <div style={{ flex: 1, height: '3px', backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(100, Math.round((dreamText.trim().length / 120) * 100))}%`, height: '100%', background: 'linear-gradient(90deg, #b89146, #ead29c)', transition: 'width 0.25s ease' }} />
                </div>
                <span style={{ fontSize: '11px', color: dreamText.trim().length >= 10 ? '#ead29c' : '#6b7280', whiteSpace: 'nowrap' }}>
                  {dreamText.trim().length < 10 ? `${dreamText.length} / 10+ karakter` : `${dreamText.length} karakter · Analize hazır`}
                </span>
              </div>
            </div>

            <button
              onClick={handleInterpret}
              disabled={isLoading || dreamText.trim().length < 10}
              style={{ width: '100%', padding: '14px', backgroundColor: isLoading || dreamText.trim().length < 10 ? '#181523' : '#d6b46c', border: 'none', color: isLoading || dreamText.trim().length < 10 ? '#6e6a78' : '#09080d', borderRadius: '10px', fontWeight: 700, fontSize: '14px', cursor: isLoading || dreamText.trim().length < 10 ? 'not-allowed' : 'pointer', transition: 'all 0.2s' }}
            >
              Felsefi Yorum Al
            </button>

            <div style={{ marginTop: '14px', backgroundColor: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.2)', borderRadius: '8px', padding: '12px' }}>
              <p style={{ color: '#94a3b8', fontSize: '12px', lineHeight: '1.6', margin: 0 }}>
                <strong style={{ color: '#FFE699' }}>Not:</strong> Rüyaların yalnızca kendi cihazında saklanır. Analiz, yazdığın somut imgeler ve arketipine göre sana özel üretilir.
              </p>
            </div>
          </div>
        )}

        {!isLoading && activeTab === 'archive' && (
          <div style={{ position: 'relative', zIndex: 2 }}>
            {/* Yanlışlıkla silinen rüyayı geri alma veya kalıcı silme çubuğu */}
            {trash.length > 0 && (
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px',
                backgroundColor: 'rgba(214, 180, 108, 0.09)',
                border: '1px solid rgba(214, 180, 108, 0.35)',
                borderRadius: '10px',
                padding: '10px 14px',
                marginBottom: '14px'
              }}>
                <span style={{ fontSize: '12px', color: '#e2e8f0', flex: '1 1 180px', minWidth: 0 }}>
                  Silinen son rüya: <em>&ldquo;{trash[0].text.slice(0, 36)}{trash[0].text.length > 36 ? '...' : ''}&rdquo;</em>
                  {trash.length > 1 ? ` (+${trash.length - 1} çöp)` : ''}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={restoreLastDeleted}
                    style={{
                      backgroundColor: '#d6b46c',
                      color: '#09080d',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '6px 11px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    Geri Al
                  </button>
                  <button
                    type="button"
                    onClick={permanentlyDeleteLastTrash}
                    style={{
                      backgroundColor: 'rgba(244, 63, 94, 0.14)',
                      color: '#fda4af',
                      border: '1px solid rgba(244, 63, 94, 0.4)',
                      borderRadius: '6px',
                      padding: '6px 11px',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    Kalıcı Sil
                  </button>
                  {trash.length > 1 && (
                    <button
                      type="button"
                      onClick={emptyDreamTrash}
                      style={{
                        backgroundColor: 'transparent',
                        color: '#94a3b8',
                        border: '1px solid rgba(255, 255, 255, 0.14)',
                        borderRadius: '6px',
                        padding: '6px 9px',
                        fontSize: '11px',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      Çöpü Boşalt
                    </button>
                  )}
                </div>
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
                {dreams.map((dream, idx) => (
                  <div key={dream.id} className="kozmo-tarot-reveal-card" style={{ backgroundColor: 'rgba(15, 13, 30, 0.92)', border: '1px solid #2d2645', borderRadius: '12px', padding: '16px', animationDelay: `${idx * 65}ms` }}>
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

                    {(dream.emotionalTone || (dream.symbols && dream.symbols.length > 0)) && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px', alignItems: 'center' }}>
                        {dream.emotionalTone && (
                          <span
                            style={{
                              fontSize: '10.5px',
                              fontWeight: 700,
                              color: '#FFE699',
                              backgroundColor: 'rgba(201, 122, 99, 0.16)',
                              border: '1px solid rgba(201, 122, 99, 0.42)',
                              borderRadius: '6px',
                              padding: '2px 9px'
                            }}
                          >
                            {dream.emotionalTone}
                          </span>
                        )}
                        {dream.symbols?.map((sym, idx) => (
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

                    <div style={{ backgroundColor: 'rgba(212,175,55,0.08)', borderRadius: '8px', padding: '13px', marginBottom: '9px' }}>
                      <div style={{ fontSize: '10px', color: GOLD, letterSpacing: '2px', marginBottom: '7px', fontWeight: 700 }}>DERİN RÜYA ÇÖZÜMLEMESİ</div>
                      <p style={{ color: '#e2e8f0', fontSize: '13.2px', lineHeight: '1.7', margin: 0, whiteSpace: 'pre-line' }}>{dream.interpretation}</p>
                    </div>

                    {dream.wakingLifeClue && (
                      <div style={{ backgroundColor: 'rgba(111, 168, 148, 0.08)', borderLeft: '2px solid #7ec2ad', borderRadius: '0 8px 8px 0', padding: '10px 12px', marginBottom: '9px' }}>
                        <div style={{ fontSize: '10px', color: '#7ec2ad', letterSpacing: '1.4px', marginBottom: '4px', fontWeight: 700 }}>GÜNDELİK HAYAT İPUCU</div>
                        <p style={{ color: '#cbd5e1', fontSize: '12.5px', lineHeight: '1.6', margin: 0 }}>{dream.wakingLifeClue}</p>
                      </div>
                    )}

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
          </div>
        )}
      </div>
    </div>
  );
};
