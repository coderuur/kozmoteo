'use client';

import React, { useEffect, useRef, useState } from 'react';

/**
 * Kozmos 5-Boyutlu İzometrik Astrolab Prizması
 * Hairline 10 Kuralına (lucasmarkes/hairline) sadık:
 * - Sabit vuruş alanı (Rule 01): imleç her zaman durgun (rest) sütun merkezlerine göre test edilir.
 * - Mesafeye göre dalga gecikmesi (Rule 02): |i - active| * 38ms.
 * - Sınırlı yükselme (Rule 03), yalnızca kontur vurgusu / sıfır glow (Rule 04),
 *   kompoze durgun duruş (Rule 05), arkadan öne opak çizim (Rule 06),
 *   durgunlaşınca 0 CPU uyku (Rule 07), yay fiziği k=100 c=18 (Rule 08),
 *   yuvarlatılmış prizma + tek iç kıvrım (Rule 09), SVG içi sıfır metin (Rule 10).
 */

const AXES = [
  { id: 0, label: 'Tektanrıcılık', restH: 15, cx: 48 },
  { id: 1, label: 'Ritüel & Pratik', restH: 23, cx: 88 },
  { id: 2, label: 'Ölüm Sonrası', restH: 31, cx: 128 },
  { id: 3, label: 'Gelenek & Akıl', restH: 21, cx: 168 },
  { id: 4, label: 'Doğa Bütünlüğü', restH: 16, cx: 208 },
] as const;

const BASE_Y = 66;
const HALF_W = 14;
const HALF_D = 7;

function buildRoundedDiamond(cx: number, cy: number, rx: number, ry: number): string {
  const k = 0.24;
  const top = [cx, cy - ry];
  const right = [cx + rx, cy];
  const bottom = [cx, cy + ry];
  const left = [cx - rx, cy];

  const lerp = (a: number[], b: number[], t: number) => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
  ];

  const p0 = lerp(top, right, k);
  const p1 = lerp(top, right, 1 - k);
  const p2 = lerp(right, bottom, k);
  const p3 = lerp(right, bottom, 1 - k);
  const p4 = lerp(bottom, left, k);
  const p5 = lerp(bottom, left, 1 - k);
  const p6 = lerp(left, top, k);
  const p7 = lerp(left, top, 1 - k);

  return [
    `M ${p0[0].toFixed(1)} ${p0[1].toFixed(1)}`,
    `L ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`,
    `Q ${right[0].toFixed(1)} ${right[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`,
    `L ${p3[0].toFixed(1)} ${p3[1].toFixed(1)}`,
    `Q ${bottom[0].toFixed(1)} ${bottom[1].toFixed(1)} ${p4[0].toFixed(1)} ${p4[1].toFixed(1)}`,
    `L ${p5[0].toFixed(1)} ${p5[1].toFixed(1)}`,
    `Q ${left[0].toFixed(1)} ${left[1].toFixed(1)} ${p6[0].toFixed(1)} ${p6[1].toFixed(1)}`,
    `L ${p7[0].toFixed(1)} ${p7[1].toFixed(1)}`,
    `Q ${top[0].toFixed(1)} ${top[1].toFixed(1)} ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} Z`,
  ].join(' ');
}

function buildPrismSilhouette(cx: number, baseY: number, height: number): { sil: string; crease: string; capDot: [number, number] } {
  const topY = baseY - height;
  const rx = HALF_W;
  const ry = HALF_D;

  // Dış silüet: üst yuvarlatılmış kapak + yan hatlar + alt taban eğrisi (dikey iç köşe çizgisi yok - Rule 09)
  const sil = [
    `M ${(cx - rx).toFixed(1)} ${topY.toFixed(1)}`,
    `Q ${cx.toFixed(1)} ${(topY - ry * 1.15).toFixed(1)} ${(cx + rx).toFixed(1)} ${topY.toFixed(1)}`,
    `L ${(cx + rx).toFixed(1)} ${baseY.toFixed(1)}`,
    `Q ${cx.toFixed(1)} ${(baseY + ry * 1.15).toFixed(1)} ${(cx - rx).toFixed(1)} ${baseY.toFixed(1)}`,
    'Z',
  ].join(' ');

  // Üst kapak içi tek soluk kıvrım çizgisi (Rule 09)
  const crease = buildRoundedDiamond(cx, topY, rx - 2.2, ry - 1.4);
  return { sil, crease, capDot: [cx, topY] };
}

export const HairlineCompassFigure: React.FC = () => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [heights, setHeights] = useState<number[]>(() => AXES.map((a) => a.restH));

  const stateRef = useRef({
    active: null as number | null,
    pos: AXES.map((a) => Number(a.restH)) as number[],
    vel: AXES.map(() => 0) as number[],
    targets: AXES.map((a) => Number(a.restH)) as number[],
    delayUntil: AXES.map(() => 0) as number[],
    rafId: 0 as number,
    lastTime: 0,
  });

  const startLoop = () => {
    const st = stateRef.current;
    if (st.rafId) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      st.pos = [...st.targets];
      st.vel = AXES.map(() => 0);
      setHeights([...st.pos]);
      return;
    }

    st.lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - st.lastTime) / 1000);
      st.lastTime = now;
      let moving = false;

      // Hairline Rule 08: yay sabitleri k = 100, c = 18, m = 1
      const k = 100;
      const c = 18;

      for (let i = 0; i < AXES.length; i++) {
        if (now < st.delayUntil[i]) {
          moving = true;
          continue;
        }
        const disp = st.targets[i] - st.pos[i];
        const acc = k * disp - c * st.vel[i];
        st.vel[i] += acc * dt;
        st.pos[i] += st.vel[i] * dt;

        if (Math.abs(disp) > 0.08 || Math.abs(st.vel[i]) > 0.08) {
          moving = true;
        } else {
          st.pos[i] = st.targets[i];
          st.vel[i] = 0;
        }
      }

      setHeights([...st.pos]);

      if (moving) {
        st.rafId = window.requestAnimationFrame(tick);
      } else {
        st.rafId = 0;
      }
    };

    st.rafId = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (stateRef.current.rafId) {
        window.cancelAnimationFrame(stateRef.current.rafId);
        stateRef.current.rafId = 0;
      }
    };
  }, []);

  const updatePointerTarget = (nextActive: number | null) => {
    const st = stateRef.current;
    if (st.active === nextActive) return;
    st.active = nextActive;
    setActiveIdx(nextActive);

    const now = performance.now();
    for (let i = 0; i < AXES.length; i++) {
      if (nextActive === null) {
        st.targets[i] = AXES[i].restH;
        st.delayUntil[i] = now + Math.abs(i - 2) * 28;
      } else {
        const dist = Math.abs(i - nextActive);
        // Rule 03: sınırlı yükselme & doğal düşüş eğrisi
        const boost = dist === 0 ? 15 : dist === 1 ? 6 : dist === 2 ? 1.5 : -2;
        st.targets[i] = Math.max(10, Math.min(48, AXES[i].restH + boost));
        // Rule 02: mesafeye göre kademeli yayılım
        st.delayUntil[i] = now + dist * 38;
      }
    }
    startLoop();
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0) return;
    // Rule 01: sabit rest sütun x koordinatına göre eşleştir (asla hareketli şekle göre değil)
    const localX = ((e.clientX - rect.left) / rect.width) * 256;
    let nearest = 0;
    let minDist = Infinity;
    for (let i = 0; i < AXES.length; i++) {
      const d = Math.abs(localX - AXES[i].cx);
      if (d < minDist) {
        minDist = d;
        nearest = i;
      }
    }
    updatePointerTarget(minDist <= 28 ? nearest : null);
  };

  const handlePointerLeave = () => {
    updatePointerTarget(null);
  };

  // Rule 04 & 05: durgun halde orta sütun (2) tek parlak pirinç vurgusunu taşır; imleç gelince seçilene devreder
  const highlightedIdx = activeIdx !== null ? activeIdx : 2;
  const readoutText = activeIdx !== null ? AXES[activeIdx].label : '5 Boyutlu Harita';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        marginBottom: '6px',
      }}
    >
      <svg
        ref={svgRef}
        width="256"
        height="78"
        viewBox="0 0 256 78"
        fill="none"
        role="img"
        aria-label="Kozmos 5 boyutlu izometrik çizgi haritası"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          display: 'block',
          maxWidth: '100%',
          height: 'auto',
          cursor: 'crosshair',
          touchAction: 'none',
        }}
      >
        {/* Rule 06: Kesikli zemin kılavuz çizgisi prizmaların arkasında çizilir */}
        <line
          x1="22"
          y1={BASE_Y}
          x2="234"
          y2={BASE_Y}
          stroke="rgba(242, 239, 233, 0.14)"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
        <ellipse
          cx="128"
          cy={BASE_Y}
          rx="98"
          ry="9"
          stroke="rgba(214, 180, 108, 0.14)"
          strokeWidth="0.9"
          strokeDasharray="3 5"
        />

        {/* 5 İzometrik Yuvarlatılmış Prizma (Rule 04, 06, 09) */}
        {AXES.map((axis, idx) => {
          const isHi = idx === highlightedIdx;
          const geom = buildPrismSilhouette(axis.cx, BASE_Y, heights[idx]);
          return (
            <g key={axis.id}>
              {/* Opak zemin rengi dolgu (arkadaki çizgileri dürüstçe gizler - Rule 06) */}
              <path
                d={geom.sil}
                fill="#09080d"
                stroke={isHi ? '#ead29c' : 'rgba(242, 239, 233, 0.32)'}
                strokeWidth={isHi ? '1.35' : '1'}
                strokeLinejoin="round"
              />
              {/* Üst yüzeyde tek soluk kıvrım (Rule 09) */}
              <path
                d={geom.crease}
                fill="none"
                stroke={isHi ? 'rgba(234, 210, 156, 0.42)' : 'rgba(242, 239, 233, 0.12)'}
                strokeWidth="0.85"
              />
              {/* Durum noktası */}
              <circle
                cx={geom.capDot[0]}
                cy={geom.capDot[1]}
                r={isHi ? '1.8' : '1.1'}
                fill={isHi ? '#ead29c' : 'rgba(242, 239, 233, 0.25)'}
              />
            </g>
          );
        })}
      </svg>

      {/* Rule 10: Çizim içi metin yok; yalnızca dış köşe okuması */}
      <span
        style={{
          fontSize: '10.5px',
          color: activeIdx !== null ? '#ead29c' : 'rgba(158, 153, 168, 0.78)',
          letterSpacing: '0.3px',
          fontVariantNumeric: 'tabular-nums',
          lineHeight: 1.2,
          marginTop: '1px',
          transition: 'color 0.18s ease',
        }}
      >
        {readoutText}
      </span>
    </div>
  );
};
