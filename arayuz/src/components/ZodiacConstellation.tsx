'use client';

import React from 'react';

interface ConstellationData {
  latin: string;
  stars: [number, number, number?][]; // [x, y, radius?] in 0..160 x 0..96
  edges: [number, number][];
}

const CONSTELLATIONS: Record<string, ConstellationData> = {
  Koç: {
    latin: 'Aries',
    stars: [
      [26, 42, 2.2],
      [66, 36, 3.0],
      [108, 48, 2.6],
      [130, 62, 2.0],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
    ],
  },
  Boğa: {
    latin: 'Taurus',
    stars: [
      [24, 24, 2.4],
      [58, 42, 2.2],
      [78, 52, 3.1], // Aldebaran
      [102, 46, 2.1],
      [134, 26, 2.4],
      [94, 68, 2.0],
      [126, 78, 2.0],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [2, 5],
      [5, 6],
    ],
  },
  İkizler: {
    latin: 'Gemini',
    stars: [
      [44, 18, 3.0], // Castor
      [88, 22, 3.1], // Pollux
      [48, 44, 2.1],
      [84, 46, 2.2],
      [36, 72, 2.2],
      [60, 78, 2.0],
      [80, 76, 2.1],
      [112, 70, 2.2],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [2, 4],
      [2, 5],
      [3, 6],
      [3, 7],
    ],
  },
  Yengeç: {
    latin: 'Cancer',
    stars: [
      [76, 16, 2.2],
      [80, 44, 2.7],
      [82, 58, 2.4],
      [44, 78, 2.3],
      [118, 76, 2.3],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
    ],
  },
  Aslan: {
    latin: 'Leo',
    stars: [
      [34, 68, 3.2], // Regulus
      [42, 46, 2.3],
      [58, 34, 2.5],
      [50, 20, 2.1],
      [34, 22, 2.0],
      [96, 44, 2.4],
      [92, 66, 2.2],
      [134, 52, 2.9], // Denebola
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [2, 5],
      [0, 6],
      [5, 6],
      [5, 7],
      [6, 7],
    ],
  },
  Başak: {
    latin: 'Virgo',
    stars: [
      [24, 52, 2.2],
      [52, 42, 2.4],
      [76, 28, 2.2],
      [82, 54, 2.6],
      [112, 40, 2.2],
      [118, 74, 3.2], // Spica
      [140, 56, 2.0],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [1, 3],
      [2, 4],
      [3, 4],
      [3, 5],
      [4, 6],
    ],
  },
  Terazi: {
    latin: 'Libra',
    stars: [
      [80, 18, 2.8],
      [44, 44, 2.9],
      [116, 44, 2.7],
      [56, 78, 2.2],
      [104, 78, 2.2],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 2],
      [1, 3],
      [2, 4],
    ],
  },
  Akrep: {
    latin: 'Scorpius',
    stars: [
      [26, 24, 2.3],
      [34, 42, 2.2],
      [28, 58, 2.1],
      [54, 38, 2.4],
      [74, 46, 3.3], // Antares
      [94, 56, 2.2],
      [106, 74, 2.2],
      [126, 76, 2.3],
      [134, 62, 2.6],
    ],
    edges: [
      [0, 3],
      [1, 3],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
    ],
  },
  Yay: {
    latin: 'Sagittarius',
    stars: [
      [42, 64, 2.4],
      [62, 42, 2.7],
      [84, 24, 2.6],
      [102, 46, 2.9],
      [128, 36, 2.4],
      [114, 72, 2.5],
      [68, 74, 2.4],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [3, 5],
      [5, 6],
      [6, 0],
      [1, 3],
      [1, 6],
    ],
  },
  Oğlak: {
    latin: 'Capricornus',
    stars: [
      [26, 32, 2.5],
      [58, 42, 2.2],
      [94, 40, 2.2],
      [134, 28, 2.8],
      [114, 66, 2.4],
      [76, 78, 2.5],
      [46, 62, 2.1],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 0],
    ],
  },
  Kova: {
    latin: 'Aquarius',
    stars: [
      [26, 38, 2.4],
      [54, 26, 2.8],
      [82, 36, 2.7],
      [104, 24, 2.2],
      [124, 42, 2.3],
      [78, 62, 2.2],
      [106, 74, 2.4],
      [136, 68, 2.1],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [2, 5],
      [5, 6],
      [6, 7],
    ],
  },
  Balık: {
    latin: 'Pisces',
    stars: [
      [24, 34, 2.4],
      [42, 22, 2.1],
      [52, 40, 2.1],
      [62, 60, 2.2],
      [80, 76, 2.9], // Alrescha
      [104, 64, 2.2],
      [126, 52, 2.3],
      [138, 36, 2.4],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 0],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
    ],
  },
};

interface ZodiacConstellationProps {
  signName: string;
  variant?: 'mini' | 'stage';
}

export const ZodiacConstellation: React.FC<ZodiacConstellationProps> = ({
  signName,
  variant = 'mini',
}) => {
  const data = CONSTELLATIONS[signName] || CONSTELLATIONS['Koç'];

  if (variant === 'mini') {
    return (
      <svg
        width="46"
        height="28"
        viewBox="0 0 160 96"
        fill="none"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        {data.edges.map(([a, b], idx) => (
          <line
            key={idx}
            x1={data.stars[a][0]}
            y1={data.stars[a][1]}
            x2={data.stars[b][0]}
            y2={data.stars[b][1]}
            stroke="rgba(214, 180, 108, 0.55)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        ))}
        {data.stars.map(([x, y, r = 2.4], idx) => (
          <circle
            key={idx}
            cx={x}
            cy={y}
            r={r * 1.45}
            fill="#ead29c"
            className="kozmo-constellation-star"
            style={{ animationDelay: `${idx * 0.22}s` }}
          />
        ))}
      </svg>
    );
  }

  return (
    <div
      key={signName}
      style={{
        position: 'relative',
        width: '100%',
        height: '132px',
        borderRadius: '12px',
        background: 'radial-gradient(ellipse at 50% 50%, rgba(214, 180, 108, 0.14) 0%, rgba(10, 9, 16, 0.92) 72%)',
        border: '1px solid rgba(214, 180, 108, 0.28)',
        overflow: 'hidden',
        marginBottom: '14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Arka Plan Yavaş Dönen Gökyüzü Çarkı */}
      <svg
        width="180"
        height="180"
        viewBox="0 0 180 180"
        fill="none"
        aria-hidden="true"
        className="kozmo-astrolabe-ring"
        style={{ position: 'absolute', opacity: 0.22 }}
      >
        <circle cx="90" cy="90" r="78" stroke="#d6b46c" strokeWidth="0.9" strokeDasharray="3 5" />
        <circle cx="90" cy="90" r="54" stroke="#ead29c" strokeWidth="0.6" />
        <line x1="90" y1="8" x2="90" y2="172" stroke="#d6b46c" strokeWidth="0.5" />
        <line x1="8" y1="90" x2="172" y2="90" stroke="#d6b46c" strokeWidth="0.5" />
      </svg>

      {/* Takımyıldız Çizim & Parlayan Yıldızlar */}
      <svg width="240" height="122" viewBox="0 0 160 96" fill="none" aria-label={`${signName} takımyıldızı`} style={{ position: 'relative', zIndex: 2 }}>
        {data.edges.map(([a, b], idx) => (
          <line
            key={idx}
            x1={data.stars[a][0]}
            y1={data.stars[a][1]}
            x2={data.stars[b][0]}
            y2={data.stars[b][1]}
            stroke="#ead29c"
            strokeWidth="1.25"
            strokeLinecap="round"
            className="kozmo-constellation-line"
            style={{ animationDelay: `${idx * 90}ms` }}
          />
        ))}
        {data.stars.map(([x, y, r = 2.4], idx) => (
          <g key={idx}>
            <circle
              cx={x}
              cy={y}
              r={r * 2.5}
              fill="rgba(234, 210, 156, 0.2)"
              className="kozmo-constellation-star"
              style={{ animationDelay: `${idx * 0.25}s` }}
            />
            <circle
              cx={x}
              cy={y}
              r={r}
              fill="#fff7de"
              className="kozmo-constellation-star"
              style={{ animationDelay: `${idx * 0.25}s` }}
            />
          </g>
        ))}
      </svg>

      <span
        style={{
          position: 'absolute',
          bottom: '8px',
          right: '12px',
          fontSize: '10px',
          color: 'rgba(234, 210, 156, 0.72)',
          letterSpacing: '1.8px',
          textTransform: 'uppercase',
        }}
      >
        {data.latin} · Takımyıldızı
      </span>
    </div>
  );
};
