'use client';

import React, { useMemo, useRef } from 'react';

interface MindSigilProps {
  vector5d: number[];
  signature?: string;
  size?: number;
}

/**
 * Kullanıcının 5 boyutlu bilinçaltı vektöründen deterministik olarak
 * kişiye özel geometrik Zihin Mührü (SVG) üretir.
 */
export const MindSigil: React.FC<MindSigilProps> = ({
  vector5d,
  signature,
  size = 148
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const geometry = useMemo(() => {
    const safe = [0, 1, 2, 3, 4].map((i) => {
      const v = vector5d?.[i];
      return typeof v === 'number' && !Number.isNaN(v) ? Math.max(0.05, Math.min(1, v)) : 0.5;
    });

    const cx = 70;
    const cy = 70;
    const vertices = safe.map((v, i) => {
      const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
      const r = 18 + v * 36;
      return {
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
        outerX: cx + 56 * Math.cos(angle),
        outerY: cy + 56 * Math.sin(angle),
        innerX: cx + (10 + v * 14) * Math.cos(angle + Math.PI / 5),
        innerY: cy + (10 + v * 14) * Math.sin(angle + Math.PI / 5),
      };
    });

    const outerPoly = vertices.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const starPath = vertices
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)} L ${p.innerX.toFixed(1)} ${p.innerY.toFixed(1)}`)
      .join(' ') + ' Z';

    const coreRadius = (8 + ((safe[0] + safe[4]) / 2) * 14).toFixed(1);
    const orbitRadius = (32 + ((safe[1] + safe[2]) / 2) * 18).toFixed(1);

    return { cx, cy, vertices, outerPoly, starPath, coreRadius, orbitRadius };
  }, [vector5d]);

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgRef.current);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kozmo-zihin-muhru-${signature || 'ozel'}.svg`;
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
        <circle cx="70" cy="70" r="64" fill="#09080f" stroke="rgba(212, 175, 55, 0.25)" strokeWidth="1" />
        <circle cx="70" cy="70" r="56" fill="none" stroke="rgba(212, 175, 55, 0.2)" strokeWidth="0.7" strokeDasharray="2 3" />
        <circle cx="70" cy="70" r={geometry.orbitRadius} fill="none" stroke="rgba(255, 230, 153, 0.28)" strokeWidth="0.8" />

        {geometry.vertices.map((pt, i) => (
          <line
            key={`axis-${i}`}
            x1={geometry.cx}
            y1={geometry.cy}
            x2={pt.outerX.toFixed(1)}
            y2={pt.outerY.toFixed(1)}
            stroke="rgba(212, 175, 55, 0.16)"
            strokeWidth="0.7"
          />
        ))}

        <polygon
          points={geometry.outerPoly}
          fill="rgba(212, 175, 55, 0.08)"
          stroke="rgba(212, 175, 55, 0.55)"
          strokeWidth="1"
        />

        <path
          d={geometry.starPath}
          fill="rgba(255, 230, 153, 0.14)"
          stroke="#FFE699"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        <circle
          cx={geometry.cx}
          cy={geometry.cy}
          r={geometry.coreRadius}
          fill="none"
          stroke="#D4AF37"
          strokeWidth="1"
        />
        <circle cx={geometry.cx} cy={geometry.cy} r="2.6" fill="#FFE699" />

        {geometry.vertices.map((pt, i) => (
          <circle
            key={`node-${i}`}
            cx={pt.x.toFixed(1)}
            cy={pt.y.toFixed(1)}
            r="2.4"
            fill="#FFE699"
          />
        ))}
      </svg>

      {signature && (
        <span style={{ fontSize: '11px', color: '#D4AF37', letterSpacing: '1.5px', fontWeight: 600 }}>
          MÜHÜR {signature}
        </span>
      )}

      <button
        type="button"
        onClick={handleDownloadSvg}
        style={{
          background: 'rgba(255, 230, 153, 0.08)',
          border: '1px solid rgba(255, 230, 153, 0.3)',
          color: '#FFE699',
          padding: '6px 14px',
          borderRadius: '999px',
          fontSize: '11px',
          cursor: 'pointer'
        }}
      >
        Mührü İndir · SVG
      </button>
    </div>
  );
};
