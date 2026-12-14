'use client';

import React, { useMemo, useRef } from 'react';

interface MindSigilProps {
  vector5d: number[];
  signature?: string;
  archetype?: string;
  size?: number;
}

const ACCENT_PALETTES = [
  { primary: '#ead29c', secondary: '#d6b46c', fill: 'rgba(214, 180, 108, 0.14)', ring: 'rgba(214, 180, 108, 0.34)' }, // Yaratıcı — Pirinç Altın
  { primary: '#e2d7f0', secondary: '#a795c9', fill: 'rgba(167, 149, 201, 0.15)', ring: 'rgba(167, 149, 201, 0.35)' }, // Ritüel — Ay Gümüşü
  { primary: '#e8b4a2', secondary: '#c97a63', fill: 'rgba(201, 122, 99, 0.15)', ring: 'rgba(201, 122, 99, 0.35)' },  // Ölüm Sonrası — Toprak Bakır
  { primary: '#c9d6e8', secondary: '#8aa4c8', fill: 'rgba(138, 164, 200, 0.14)', ring: 'rgba(138, 164, 200, 0.34)' }, // Otorite/Akıl — Çelik Mavi
  { primary: '#a8d5c2', secondary: '#6fa894', fill: 'rgba(111, 168, 148, 0.15)', ring: 'rgba(111, 168, 148, 0.35)' }, // Doğa — Adaçayı Yeşili
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Kullanıcının 5 boyutlu bilinçaltı vektöründen, arketipinden ve imzasından
 * deterministik olarak görsel açıdan tamamen farklı geometrik Zihin Mührü (SVG) üretir.
 */
export const MindSigil: React.FC<MindSigilProps> = ({
  vector5d,
  signature = '',
  archetype = '',
  size = 156,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const sigil = useMemo(() => {
    const raw = [0, 1, 2, 3, 4].map((i) => {
      const v = vector5d?.[i];
      return typeof v === 'number' && !Number.isNaN(v) ? Math.max(0, Math.min(1, v)) : 0.5;
    });

    // Kontrastı belirginleştir (yakın değerlerde bile bariz geometrik fark oluşsun)
    const minV = Math.min(...raw);
    const maxV = Math.max(...raw);
    const span = Math.max(0.08, maxV - minV);
    const contrasted = raw.map((v) => 0.18 + ((v - minV) / span) * 0.82);

    // Dominant eksen renk tonunu belirler
    let dominantIdx = 0;
    for (let i = 1; i < 5; i++) {
      if (raw[i] > raw[dominantIdx]) dominantIdx = i;
    }

    const vecKey = raw.map((v) => v.toFixed(3)).join(',');
    const seed = hashString(`${vecKey}|${signature}|${archetype}`);
    const rand = mulberry32(seed);

    const palette = ACCENT_PALETTES[(dominantIdx + (seed % 5 === 0 ? 1 : 0)) % ACCENT_PALETTES.length];

    // 6 farklı kutsal geometri ailesi
    const family = seed % 6;
    const sides = [5, 6, 7, 8, 6, 4][family];
    const baseRotation = -Math.PI / 2 + (rand() - 0.5) * 0.6;
    const cx = 70;
    const cy = 70;

    // Ana köşe noktaları (her köşe vektör + seed ile şekillenir)
    const outerNodes = Array.from({ length: sides }, (_, i) => {
      const angle = baseRotation + (Math.PI * 2 * i) / sides;
      const vWeight = contrasted[i % 5];
      const r = 30 + vWeight * 24;
      const innerR = 11 + contrasted[(i + 2) % 5] * 17;
      const midAngle = angle + Math.PI / sides;
      return {
        angle,
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
        rimX: cx + 57 * Math.cos(angle),
        rimY: cy + 57 * Math.sin(angle),
        innerX: cx + innerR * Math.cos(midAngle),
        innerY: cy + innerR * Math.sin(midAngle),
        r,
      };
    });

    // 1. Yıldız / çokgen yolu
    const starPath =
      outerNodes
        .map(
          (p, idx) =>
            `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)} L ${p.innerX.toFixed(1)} ${p.innerY.toFixed(1)}`
        )
        .join(' ') + ' Z';

    const polyPoints = outerNodes.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

    // 2. Kiriş bağlantıları (chord step: 2 veya 3 atlayarak hermetik yıldız çizimi)
    const chordStep = sides >= 7 ? 3 : 2;
    const chords = outerNodes.map((p, idx) => {
      const target = outerNodes[(idx + chordStep) % sides];
      return { x1: p.x, y1: p.y, x2: target.x, y2: target.y };
    });

    // 3. Bezier yaprak / taç kemerleri (Mandala ve Ay aileleri için)
    const petals = outerNodes.map((p, idx) => {
      const next = outerNodes[(idx + 1) % sides];
      const ctrlR = 54 + rand() * 8;
      const midAngle = (p.angle + next.angle) / 2 + (idx === sides - 1 ? Math.PI : 0);
      const ctrlX = cx + ctrlR * Math.cos(midAngle);
      const ctrlY = cy + ctrlR * Math.sin(midAngle);
      return `M ${cx} ${cy} Q ${p.x.toFixed(1)} ${p.y.toFixed(1)} ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} Q ${next.x.toFixed(1)} ${next.y.toFixed(1)} ${cx} ${cy}`;
    });

    // 4. İç döndürülmüş çokgen
    const innerPolyCount = family % 2 === 0 ? 3 : 4;
    const innerRot = baseRotation + Math.PI / innerPolyCount + rand() * 0.4;
    const innerPolyR = 16 + raw[2] * 14;
    const innerPolyPoints = Array.from({ length: innerPolyCount }, (_, i) => {
      const a = innerRot + (Math.PI * 2 * i) / innerPolyCount;
      return `${(cx + innerPolyR * Math.cos(a)).toFixed(1)},${(cy + innerPolyR * Math.sin(a)).toFixed(1)}`;
    }).join(' ');

    // 5. Dış kadran çizgileri (tick marks)
    const tickCount = 12 + (seed % 4) * 6;
    const ticks = Array.from({ length: tickCount }, (_, i) => {
      const a = (Math.PI * 2 * i) / tickCount;
      const isMajor = i % 3 === 0;
      const r1 = isMajor ? 58 : 60.5;
      const r2 = 63.5;
      return {
        x1: cx + r1 * Math.cos(a),
        y1: cy + r1 * Math.sin(a),
        x2: cx + r2 * Math.cos(a),
        y2: cy + r2 * Math.sin(a),
        isMajor,
      };
    });

    // 6. Benzersiz uydu noktaları ve elips açısı
    const ellipseAngle = Math.round(rand() * 180);
    const orbitR1 = 22 + raw[1] * 24;
    const orbitR2 = 34 + raw[3] * 18;
    const coreR = 7 + raw[0] * 11;
    const crescentOffset = (seed % 2 === 0 ? 1 : -1) * (4 + raw[4] * 4);

    return {
      cx,
      cy,
      family,
      palette,
      outerNodes,
      starPath,
      polyPoints,
      chords,
      petals,
      innerPolyPoints,
      ticks,
      ellipseAngle,
      orbitR1,
      orbitR2,
      coreR,
      crescentOffset,
    };
  }, [vector5d, signature, archetype]);

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgRef.current);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kozmos-zihin-muhru-${signature || 'ozel'}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
      <svg
        ref={svgRef}
        width={size}
        height={size}
        viewBox="0 0 140 140"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: 'block', maxWidth: '100%', height: 'auto' }}
      >
        {/* Zemin dairesi ve kadran */}
        <circle cx="70" cy="70" r="65" fill="#09080f" stroke={sigil.palette.ring} strokeWidth="1" />
        <circle cx="70" cy="70" r="57" fill="none" stroke={sigil.palette.ring} strokeWidth="0.6" strokeDasharray={sigil.family % 2 === 0 ? '2 3' : '5 2'} />

        {/* Dış kadran çizgileri */}
        {sigil.ticks.map((t, i) => (
          <line
            key={`tick-${i}`}
            x1={t.x1.toFixed(1)}
            y1={t.y1.toFixed(1)}
            x2={t.x2.toFixed(1)}
            y2={t.y2.toFixed(1)}
            stroke={t.isMajor ? sigil.palette.secondary : sigil.palette.ring}
            strokeWidth={t.isMajor ? '1' : '0.6'}
          />
        ))}

        {/* Eksen ışınları */}
        {sigil.outerNodes.map((pt, i) => (
          <line
            key={`axis-${i}`}
            x1={sigil.cx}
            y1={sigil.cy}
            x2={pt.rimX.toFixed(1)}
            y2={pt.rimY.toFixed(1)}
            stroke={sigil.palette.ring}
            strokeWidth="0.55"
          />
        ))}

        {/* Aile 0: Astrolab Yıldızı + Kirişler */}
        {sigil.family === 0 && (
          <>
            <circle cx="70" cy="70" r={sigil.orbitR2.toFixed(1)} fill="none" stroke={sigil.palette.ring} strokeWidth="0.8" />
            <polygon points={sigil.polyPoints} fill={sigil.palette.fill} stroke={sigil.palette.secondary} strokeWidth="0.9" />
            {sigil.chords.map((c, i) => (
              <line key={`ch-${i}`} x1={c.x1.toFixed(1)} y1={c.y1.toFixed(1)} x2={c.x2.toFixed(1)} y2={c.y2.toFixed(1)} stroke={sigil.palette.primary} strokeWidth="1" opacity="0.85" />
            ))}
            <polygon points={sigil.innerPolyPoints} fill="none" stroke={sigil.palette.primary} strokeWidth="0.9" />
          </>
        )}

        {/* Aile 1: Kutsal Mandala (Taç Yapraklar + İç Çokgen) */}
        {sigil.family === 1 && (
          <>
            {sigil.petals.map((d, i) => (
              <path key={`pet-${i}`} d={d} fill={sigil.palette.fill} stroke={sigil.palette.primary} strokeWidth="0.85" opacity="0.8" />
            ))}
            <circle cx="70" cy="70" r={sigil.orbitR1.toFixed(1)} fill="none" stroke={sigil.palette.secondary} strokeWidth="0.9" />
            <polygon points={sigil.innerPolyPoints} fill="rgba(9,8,15,0.65)" stroke={sigil.palette.primary} strokeWidth="1.1" />
          </>
        )}

        {/* Aile 2: Yedigen Hermetik Kiriş Ağı */}
        {sigil.family === 2 && (
          <>
            <polygon points={sigil.polyPoints} fill="none" stroke={sigil.palette.secondary} strokeWidth="0.8" strokeDasharray="3 2" />
            <path d={sigil.starPath} fill={sigil.palette.fill} stroke={sigil.palette.primary} strokeWidth="1.1" strokeLinejoin="round" />
            {sigil.chords.map((c, i) => (
              <line key={`ch2-${i}`} x1={c.x1.toFixed(1)} y1={c.y1.toFixed(1)} x2={c.x2.toFixed(1)} y2={c.y2.toFixed(1)} stroke={sigil.palette.secondary} strokeWidth="0.7" opacity="0.7" />
            ))}
          </>
        )}

        {/* Aile 3: Sekizgen Pusula + Çift Yörünge Elipsi */}
        {sigil.family === 3 && (
          <>
            <ellipse cx="70" cy="70" rx="50" ry="22" transform={`rotate(${sigil.ellipseAngle} 70 70)`} fill="none" stroke={sigil.palette.secondary} strokeWidth="0.85" />
            <ellipse cx="70" cy="70" rx="50" ry="22" transform={`rotate(${sigil.ellipseAngle + 90} 70 70)`} fill="none" stroke={sigil.palette.ring} strokeWidth="0.75" />
            <path d={sigil.starPath} fill={sigil.palette.fill} stroke={sigil.palette.primary} strokeWidth="1.1" strokeLinejoin="round" />
          </>
        )}

        {/* Aile 4: Ay & Kozmik Yörünge Mührü */}
        {sigil.family === 4 && (
          <>
            <ellipse cx="70" cy="70" rx="52" ry="26" transform={`rotate(${sigil.ellipseAngle} 70 70)`} fill="none" stroke={sigil.palette.secondary} strokeWidth="0.9" />
            <polygon points={sigil.polyPoints} fill={sigil.palette.fill} stroke={sigil.palette.primary} strokeWidth="1" />
            <circle cx="70" cy="70" r={(sigil.coreR + 7).toFixed(1)} fill="none" stroke={sigil.palette.primary} strokeWidth="1.2" />
            <circle cx={(70 + sigil.crescentOffset).toFixed(1)} cy="70" r={(sigil.coreR + 5).toFixed(1)} fill="#09080f" stroke={sigil.palette.ring} strokeWidth="0.6" />
          </>
        )}

        {/* Aile 5: Kristal Prizma Kafesi */}
        {sigil.family === 5 && (
          <>
            <circle cx="70" cy="70" r={sigil.orbitR2.toFixed(1)} fill="none" stroke={sigil.palette.secondary} strokeWidth="0.9" />
            <polygon points={sigil.polyPoints} fill={sigil.palette.fill} stroke={sigil.palette.primary} strokeWidth="1.2" />
            <polygon points={sigil.innerPolyPoints} fill={sigil.palette.fill} stroke={sigil.palette.secondary} strokeWidth="1" />
            <path d={sigil.starPath} fill="none" stroke={sigil.palette.primary} strokeWidth="0.9" opacity="0.85" />
          </>
        )}

        {/* Merkez çekirdek */}
        <circle cx={sigil.cx} cy={sigil.cy} r={sigil.coreR.toFixed(1)} fill="none" stroke={sigil.palette.secondary} strokeWidth="0.9" />
        <circle cx={sigil.cx} cy={sigil.cy} r="2.8" fill={sigil.palette.primary} />

        {/* Köşe düğüm yıldızları */}
        {sigil.outerNodes.map((pt, i) => (
          <circle
            key={`node-${i}`}
            cx={pt.x.toFixed(1)}
            cy={pt.y.toFixed(1)}
            r={i === 0 ? '3' : '2.2'}
            fill={sigil.palette.primary}
          />
        ))}
      </svg>

      {signature && (
        <span style={{ fontSize: '11px', color: sigil.palette.secondary, letterSpacing: '1.5px', fontWeight: 600 }}>
          MÜHÜR {signature}
        </span>
      )}

      <button
        type="button"
        onClick={handleDownloadSvg}
        style={{
          background: 'rgba(214, 180, 108, 0.08)',
          border: `1px solid ${sigil.palette.ring}`,
          color: sigil.palette.primary,
          padding: '6px 14px',
          borderRadius: '8px',
          fontSize: '11px',
          cursor: 'pointer'
        }}
      >
        Mührü İndir · SVG
      </button>
    </div>
  );
};
