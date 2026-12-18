'use client';

import React, { useEffect, useRef, useState } from 'react';
import { playCosmicChime, playTone } from '../lib/audio';

export type PortalIntroKind = 'dream' | 'zodiac' | 'coffee' | 'tarot';

interface PortalTransitionOverlayProps {
  kind: PortalIntroKind;
  soundEnabled: boolean;
  onComplete: () => void;
}

const PORTAL_META: Record<
  PortalIntroKind,
  { durationMs: number; title: string; stages: string[] }
> = {
  dream: {
    durationMs: 1650,
    title: 'Rüya Analizi',
    stages: ['Bulutlar toplanıyor...', 'Bilinçaltı spirali dönüyor...'],
  },
  zodiac: {
    durationMs: 1650,
    title: 'Burç & Yükselen',
    stages: ['Yıldız haritası dönüyor...', 'Gökyüzü ekseni hizalanıyor...'],
  },
  coffee: {
    durationMs: 1950,
    title: 'Kahve Falı',
    stages: ['Fincan çalkalanıyor...', 'Ters çevrildi, niyet tut...', 'Fincan açılıyor...'],
  },
  tarot: {
    durationMs: 1900,
    title: 'Tarot Falı',
    stages: ['Büyük Arkana destesi karılıyor...', 'Kartlar kapalı hâlde masaya seriliyor...'],
  },
};

export const PortalTransitionOverlay: React.FC<PortalTransitionOverlayProps> = ({
  kind,
  soundEnabled,
  onComplete,
}) => {
  const meta = PORTAL_META[kind];
  const [stageIdx, setStageIdx] = useState(0);
  const [exiting, setExiting] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    setStageIdx(0);
    setExiting(false);

    // İlk ritüel sesi
    if (kind === 'dream') playTone(396, 'sine', 0.45, soundEnabled);
    if (kind === 'zodiac') playTone(528, 'triangle', 0.35, soundEnabled);
    if (kind === 'coffee') playTone(360, 'sine', 0.3, soundEnabled);
    if (kind === 'tarot') playTone(440, 'triangle', 0.14, soundEnabled);

    const timers: number[] = [];

    if (kind === 'coffee') {
      timers.push(
        window.setTimeout(() => {
          setStageIdx(1);
          playTone(430, 'triangle', 0.25, soundEnabled);
        }, 620)
      );
      timers.push(
        window.setTimeout(() => {
          setStageIdx(2);
          playCosmicChime(soundEnabled);
        }, 1280)
      );
    } else if (kind === 'tarot') {
      // Kart karıştırma tık sesleri
      [220, 420, 640, 860].forEach((ms, i) => {
        timers.push(
          window.setTimeout(() => {
            playTone(380 + i * 45, 'triangle', 0.08, soundEnabled);
          }, ms)
        );
      });
      timers.push(
        window.setTimeout(() => {
          setStageIdx(1);
          playCosmicChime(soundEnabled);
        }, 1050)
      );
    } else {
      timers.push(
        window.setTimeout(() => {
          setStageIdx(1);
          playCosmicChime(soundEnabled);
        }, Math.round(meta.durationMs * 0.48))
      );
    }

    timers.push(
      window.setTimeout(() => {
        setExiting(true);
      }, meta.durationMs - 260)
    );

    timers.push(
      window.setTimeout(() => {
        onCompleteRef.current();
      }, meta.durationMs)
    );

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [kind, meta.durationMs, soundEnabled]);

  const currentStageText = meta.stages[Math.min(stageIdx, meta.stages.length - 1)];

  return (
    <div
      onClick={onComplete}
      className={`kozmo-ritual-overlay ${exiting ? 'is-exiting' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="kozmo-ritual-stage">
        {kind === 'dream' && (
          <svg width="240" height="200" viewBox="0 0 240 200" fill="none" aria-hidden="true">
            <defs>
              <radialGradient id="ritualDreamAura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(214, 180, 108, 0.28)" />
                <stop offset="100%" stopColor="rgba(214, 180, 108, 0)" />
              </radialGradient>
            </defs>
            <circle cx="120" cy="96" r="82" fill="url(#ritualDreamAura)" />
            {/* Dönen dış spiral halka */}
            <g className="kozmo-anim-spiral-cw" style={{ transformOrigin: '120px 96px' }}>
              <path
                d="M120 28 C160 28, 186 60, 184 98 C182 136, 150 162, 114 158 C82 154, 62 126, 66 96 C70 70, 94 54, 118 58 C138 62, 150 80, 146 98 C142 114, 126 122, 112 116"
                stroke="#d6b46c"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray="4 4"
                opacity="0.8"
              />
            </g>
            {/* Ters yönde dönen iç düşünce spirali */}
            <g className="kozmo-anim-spiral-ccw" style={{ transformOrigin: '120px 96px' }}>
              <circle cx="120" cy="96" r="46" stroke="rgba(234, 210, 156, 0.45)" strokeWidth="1" strokeDasharray="10 6" />
              <circle cx="120" cy="50" r="3" fill="#ead29c" />
              <circle cx="166" cy="96" r="2.4" fill="#d6b46c" />
              <circle cx="74" cy="96" r="2.2" fill="#ead29c" />
            </g>
            {/* Merkez Hilal + Rüya Gözü */}
            <path
              d="M126 68 C110 69, 98 82, 98 98 C98 114, 111 127, 127 127 C133 127, 138 125, 143 122 C133 122, 124 115, 122 105 C119 93, 126 81, 137 76 C133 71, 130 68.5, 126 68Z"
              fill="rgba(234, 210, 156, 0.2)"
              stroke="#ead29c"
              strokeWidth="1.7"
            />
            <path d="M107 97 C112 91, 122 91, 127 97 C122 103, 112 103, 107 97Z" stroke="#ead29c" strokeWidth="1.2" />
            <circle cx="117" cy="97" r="2.3" fill="#ead29c" />
            {/* Soldan ve sağdan süzülen rüya bulutları */}
            <g className="kozmo-anim-cloud-left">
              <path
                d="M14 148 C22 138, 36 138, 44 145 C52 135, 70 136, 78 148 Z"
                fill="rgba(24, 21, 35, 0.94)"
                stroke="rgba(214, 180, 108, 0.6)"
                strokeWidth="1.2"
              />
            </g>
            <g className="kozmo-anim-cloud-right">
              <path
                d="M148 158 C156 147, 172 147, 180 154 C188 145, 206 146, 216 158 Z"
                fill="rgba(24, 21, 35, 0.94)"
                stroke="rgba(214, 180, 108, 0.55)"
                strokeWidth="1.2"
              />
            </g>
            {/* Yükselen düşünce noktaları */}
            <circle className="kozmo-anim-float-star" cx="84" cy="52" r="2" fill="#ead29c" />
            <circle className="kozmo-anim-float-star" cx="164" cy="48" r="2.4" fill="#d6b46c" style={{ animationDelay: '0.25s' }} />
            <circle className="kozmo-anim-float-star" cx="176" cy="126" r="1.8" fill="#ead29c" style={{ animationDelay: '0.45s' }} />
          </svg>
        )}

        {kind === 'zodiac' && (
          <svg width="240" height="200" viewBox="0 0 240 200" fill="none" aria-hidden="true">
            <defs>
              <radialGradient id="ritualZodiacAura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(214, 180, 108, 0.28)" />
                <stop offset="100%" stopColor="rgba(214, 180, 108, 0)" />
              </radialGradient>
            </defs>
            <circle cx="120" cy="100" r="82" fill="url(#ritualZodiacAura)" />
            {/* Dönen 12 Evli Zodyak Çarkı */}
            <g className="kozmo-anim-zodiac-wheel" style={{ transformOrigin: '120px 100px' }}>
              <circle cx="120" cy="100" r="70" stroke="#ead29c" strokeWidth="1.5" strokeOpacity="0.85" />
              <circle cx="120" cy="100" r="54" stroke="rgba(214, 180, 108, 0.5)" strokeWidth="1.1" />
              {[0, 30, 60, 90, 120, 150].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                return (
                  <g key={deg} stroke="rgba(214, 180, 108, 0.55)" strokeWidth="1">
                    <line
                      x1={120 + Math.cos(rad) * 54}
                      y1={100 + Math.sin(rad) * 54}
                      x2={120 + Math.cos(rad) * 70}
                      y2={100 + Math.sin(rad) * 70}
                    />
                    <line
                      x1={120 - Math.cos(rad) * 54}
                      y1={100 - Math.sin(rad) * 54}
                      x2={120 - Math.cos(rad) * 70}
                      y2={100 - Math.sin(rad) * 70}
                    />
                  </g>
                );
              })}
              {/* Yörünge gezegen noktaları */}
              <circle cx="120" cy="30" r="3.5" fill="#ead29c" />
              <circle cx="190" cy="100" r="2.8" fill="#c97a63" />
              <circle cx="50" cy="100" r="2.8" fill="#6fa894" />
            </g>
            {/* İç Yükselen Pusula ve Takımyıldız Çizimi */}
            <g className="kozmo-anim-spiral-ccw" style={{ transformOrigin: '120px 100px' }}>
              <polygon
                points="120,58 131,89 162,100 131,111 120,142 109,111 78,100 109,89"
                stroke="rgba(234, 210, 156, 0.65)"
                strokeWidth="1"
                fill="rgba(214, 180, 108, 0.08)"
              />
            </g>
            <polyline
              className="kozmo-anim-constellation"
              points="86,84 108,74 126,92 152,82 142,116 104,120"
              stroke="#ead29c"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {[
              [86, 84],
              [108, 74],
              [126, 92],
              [152, 82],
              [142, 116],
              [104, 120],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="2.6" fill="#fff5d6" />
            ))}
          </svg>
        )}

        {kind === 'coffee' && (
          <svg width="240" height="200" viewBox="0 0 240 200" fill="none" aria-hidden="true">
            <defs>
              <radialGradient id="ritualCoffeeAura" cx="50%" cy="55%" r="50%">
                <stop offset="0%" stopColor="rgba(201, 122, 99, 0.3)" />
                <stop offset="100%" stopColor="rgba(201, 122, 99, 0)" />
              </radialGradient>
            </defs>
            <circle cx="120" cy="110" r="78" fill="url(#ritualCoffeeAura)" />

            {/* Açılış anında tabaktan yükselen altın telve ışıltısı */}
            <g className="kozmo-anim-coffee-reveal">
              <ellipse cx="120" cy="134" rx="46" ry="11" fill="rgba(214, 180, 108, 0.22)" stroke="#ead29c" strokeWidth="1.1" strokeDasharray="3 3" />
              <path d="M104 128 C110 116, 130 116, 136 128" stroke="#ead29c" strokeWidth="1.3" strokeLinecap="round" />
              <circle cx="120" cy="122" r="3" fill="#ead29c" />
            </g>

            {/* Sabit Alt Tabak (fincan açılınca altta kalır) */}
            <ellipse cx="120" cy="144" rx="58" ry="13" fill="#14111e" stroke="rgba(214, 180, 108, 0.72)" strokeWidth="1.5" />
            <ellipse cx="120" cy="143" rx="34" ry="6.5" stroke="rgba(214, 180, 108, 0.3)" strokeWidth="1" />

            {/* Çalkalanan -> Ters Çevrilen -> Yukarı Kalkıp Açılan Türk Kahvesi Fincanı */}
            <g className="kozmo-anim-coffee-ritual" style={{ transformOrigin: '120px 102px' }}>
              {/* Buhar kıvrımları (çalkalama aşamasında görünür) */}
              <g className="kozmo-anim-coffee-steam">
                <path d="M104 66 C99 56, 109 48, 104 38" stroke="rgba(234, 210, 156, 0.65)" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M120 62 C115 50, 126 42, 120 30" stroke="#ead29c" strokeWidth="1.7" strokeLinecap="round" />
                <path d="M136 66 C131 56, 141 48, 136 38" stroke="rgba(234, 210, 156, 0.6)" strokeWidth="1.5" strokeLinecap="round" />
              </g>
              {/* Kulp */}
              <path d="M155 86 C172 86, 173 114, 152 116" stroke="#ead29c" strokeWidth="2.4" strokeLinecap="round" />
              {/* Fincan gövdesi */}
              <path
                d="M84 78 H156 L149 124 C147 132, 135 137, 120 137 C105 137, 93 132, 91 124 L84 78 Z"
                fill="#1b1729"
                stroke="#ead29c"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              {/* Fincan ağız içi ve koyu kahve */}
              <ellipse cx="120" cy="78" rx="36" ry="9.5" fill="#2c1d16" stroke="#ead29c" strokeWidth="1.5" />
              <path d="M100 79 C110 74.5, 130 74.5, 140 79.5" stroke="rgba(214, 180, 108, 0.55)" strokeWidth="1.1" strokeLinecap="round" />
              {/* İnce altın süsleme */}
              <path d="M104 102 L120 110 L136 102" stroke="rgba(214, 180, 108, 0.55)" strokeWidth="1.1" strokeLinecap="round" />
            </g>
          </svg>
        )}

        {kind === 'tarot' && (
          <div className="kozmo-tarot-intro-stage" aria-hidden="true">
            {/* Alt Masa Gölgesi */}
            <div
              style={{
                position: 'absolute',
                bottom: '18px',
                width: '210px',
                height: '32px',
                borderRadius: '50%',
                background: 'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.72) 0%, transparent 72%)',
                filter: 'blur(4px)',
              }}
            />

            {[
              { cls: 'kozmo-tarot-intro-c1', z: 1, sym: 'moon' },
              { cls: 'kozmo-tarot-intro-c2', z: 2, sym: 'star' },
              { cls: 'kozmo-tarot-intro-c3', z: 5, sym: 'sun' },
              { cls: 'kozmo-tarot-intro-c4', z: 3, sym: 'star' },
              { cls: 'kozmo-tarot-intro-c5', z: 4, sym: 'moon' },
            ].map((item, idx) => (
              <div
                key={idx}
                className={`kozmo-tarot-intro-card ${item.cls}`}
                style={{ zIndex: item.z }}
              >
                <svg width="64" height="110" viewBox="0 0 64 110" fill="none">
                  <rect x="2" y="2" width="60" height="106" rx="5" stroke="rgba(214, 180, 108, 0.45)" strokeWidth="1" />
                  <rect x="6" y="6" width="52" height="98" rx="3" stroke="rgba(214, 180, 108, 0.24)" strokeWidth="0.7" strokeDasharray="2 2" />
                  <circle cx="32" cy="55" r="18" stroke="rgba(214, 180, 108, 0.32)" strokeWidth="0.9" />
                  <path d="M32 14 L34 18 L32 22 L30 18 Z" fill="rgba(214, 180, 108, 0.55)" />
                  <path d="M32 88 L34 92 L32 96 L30 92 Z" fill="rgba(214, 180, 108, 0.55)" />
                  {item.sym === 'sun' && (
                    <>
                      <circle cx="32" cy="55" r="8" stroke="#ead29c" strokeWidth="1.2" fill="rgba(214, 180, 108, 0.14)" />
                      <path d="M32 41V45M32 65V69M18 55H22M42 55H46M22 45L25 48M39 62L42 65M42 45L39 48M25 62L22 65" stroke="#d6b46c" strokeWidth="1" />
                    </>
                  )}
                  {item.sym === 'moon' && (
                    <path d="M36 45 A10 10 0 1 0 36 65 A7.6 7.6 0 1 1 36 45 Z" stroke="#ead29c" strokeWidth="1.2" />
                  )}
                  {item.sym === 'star' && (
                    <polygon points="32,43 34.8,52 44,55 34.8,58 32,67 29.2,58 20,55 29.2,52" stroke="#ead29c" strokeWidth="1.1" />
                  )}
                </svg>
              </div>
            ))}
          </div>
        )}

        <div className="kozmo-serif kozmo-ritual-title">{meta.title}</div>
        <div className="kozmo-ritual-caption">{currentStageText}</div>
        <div className="kozmo-ritual-skip">Hemen geçmek için dokun</div>
      </div>
    </div>
  );
};
