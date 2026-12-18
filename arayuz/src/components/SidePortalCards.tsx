'use client';

import React from 'react';
import { SpotlightButton } from './ReactBits';

interface PortalCardProps {
  kind: 'dream' | 'zodiac' | 'tarot' | 'coffee';
  title: string;
  subtitle: string;
  onClick: () => void;
}

const DreamIllustration: React.FC = () => (
  <svg width="110" height="76" viewBox="0 0 110 76" fill="none" aria-hidden="true" className="kozmo-portal-svg">
    <defs>
      <radialGradient id="dreamGlow" cx="50%" cy="45%" r="52%">
        <stop offset="0%" stopColor="rgba(214, 180, 108, 0.24)" />
        <stop offset="100%" stopColor="rgba(214, 180, 108, 0)" />
      </radialGradient>
    </defs>
    <circle cx="55" cy="36" r="34" fill="url(#dreamGlow)" />
    {/* Dış rüya halesi */}
    <circle cx="55" cy="35" r="24" stroke="rgba(214, 180, 108, 0.22)" strokeWidth="0.9" strokeDasharray="2 3" />
    {/* Hilal Ay */}
    <path
      d="M61 15C50.5 15.8 43 24.4 43 35C43 46.2 52 55 63.2 55C67.4 55 71.2 53.6 74.3 51.3C67.6 51.4 61.5 46.5 59.8 39.6C57.9 31.8 62.2 23.6 69.6 20.4C67.1 17.2 64.2 15.3 61 15Z"
      fill="rgba(234, 210, 156, 0.16)"
      stroke="#ead29c"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    {/* Rüya bulutu şeritleri */}
    <path
      d="M22 54C26 50.5 32 50.5 36 53.5C39.5 50 47 50 51 54H22Z"
      fill="rgba(18, 16, 26, 0.9)"
      stroke="rgba(214, 180, 108, 0.55)"
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
    <path
      d="M58 59C62 56 69 56 73 59C76 56.5 82 56.5 85 59.5H58Z"
      fill="rgba(18, 16, 26, 0.9)"
      stroke="rgba(214, 180, 108, 0.42)"
      strokeWidth="1"
      strokeLinejoin="round"
    />
    {/* İçgörü yıldızları */}
    <path d="M74 23L75.4 26.6L79 28L75.4 29.4L74 33L72.6 29.4L69 28L72.6 26.6L74 23Z" fill="#ead29c" />
    <circle cx="33" cy="24" r="1.4" fill="#d6b46c" />
    <circle cx="27" cy="36" r="1" fill="rgba(234, 210, 156, 0.7)" />
    <circle cx="83" cy="39" r="1.2" fill="#d6b46c" />
    {/* Rüya gözü simgesi */}
    <path d="M47 35C50 31.5 55.5 31.5 58.5 35C55.5 38.5 50 38.5 47 35Z" stroke="#d6b46c" strokeWidth="1" />
    <circle cx="52.7" cy="35" r="1.6" fill="#ead29c" />
  </svg>
);

const ZodiacIllustration: React.FC = () => (
  <svg width="110" height="76" viewBox="0 0 110 76" fill="none" aria-hidden="true" className="kozmo-portal-svg">
    <defs>
      <radialGradient id="zodiacGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="rgba(214, 180, 108, 0.24)" />
        <stop offset="100%" stopColor="rgba(214, 180, 108, 0)" />
      </radialGradient>
    </defs>
    <circle cx="55" cy="38" r="34" fill="url(#zodiacGlow)" />
    {/* 12 Evli Burç Çarkı */}
    <circle cx="55" cy="38" r="27" stroke="#d6b46c" strokeWidth="1.2" strokeOpacity="0.75" />
    <circle cx="55" cy="38" r="20" stroke="rgba(234, 210, 156, 0.45)" strokeWidth="0.9" />
    <circle cx="55" cy="38" r="8" fill="rgba(214, 180, 108, 0.14)" stroke="#ead29c" strokeWidth="1.1" />
    {/* 12 Zodyak Bölme Çizgisi */}
    {[0, 30, 60, 90, 120, 150].map((deg) => {
      const rad = (deg * Math.PI) / 180;
      const x1 = 55 + Math.cos(rad) * 20;
      const y1 = 38 + Math.sin(rad) * 20;
      const x2 = 55 + Math.cos(rad) * 27;
      const y2 = 38 + Math.sin(rad) * 27;
      const x3 = 55 - Math.cos(rad) * 20;
      const y3 = 38 - Math.sin(rad) * 20;
      const x4 = 55 - Math.cos(rad) * 27;
      const y4 = 38 - Math.sin(rad) * 27;
      return (
        <g key={deg} stroke="rgba(214, 180, 108, 0.55)" strokeWidth="0.9">
          <line x1={x1} y1={y1} x2={x2} y2={y2} />
          <line x1={x3} y1={y3} x2={x4} y2={y4} />
        </g>
      );
    })}
    {/* Takımyıldız bağlantısı */}
    <polyline points="42,30 51,26 59,32 68,28" stroke="#ead29c" strokeWidth="0.9" strokeOpacity="0.85" />
    <circle cx="42" cy="30" r="1.5" fill="#ead29c" />
    <circle cx="51" cy="26" r="1.5" fill="#ead29c" />
    <circle cx="59" cy="32" r="1.5" fill="#ead29c" />
    <circle cx="68" cy="28" r="1.5" fill="#ead29c" />
    {/* Yükselen Ufuk Çizgisi & Güneş Noktası */}
    <line x1="22" y1="38" x2="88" y2="38" stroke="rgba(234, 210, 156, 0.35)" strokeWidth="0.8" strokeDasharray="2 2" />
    <circle cx="55" cy="38" r="2.6" fill="#ead29c" />
  </svg>
);

const TarotIllustration: React.FC = () => (
  <svg width="110" height="76" viewBox="0 0 110 76" fill="none" aria-hidden="true" className="kozmo-portal-svg">
    <defs>
      <radialGradient id="tarotGlow" cx="50%" cy="50%" r="52%">
        <stop offset="0%" stopColor="rgba(214, 180, 108, 0.26)" />
        <stop offset="100%" stopColor="rgba(214, 180, 108, 0)" />
      </radialGradient>
    </defs>
    <circle cx="55" cy="39" r="34" fill="url(#tarotGlow)" />
    {/* Sol Eğik Tarot Kartı */}
    <g transform="rotate(-17 55 48)">
      <rect x="29" y="16" width="26" height="44" rx="4" fill="#151221" stroke="rgba(214, 180, 108, 0.52)" strokeWidth="1.1" />
      <rect x="33" y="20" width="18" height="36" rx="2" stroke="rgba(214, 180, 108, 0.28)" strokeWidth="0.7" />
      <path d="M43 32A5 5 0 1 0 43 43A3.8 3.8 0 1 1 43 32Z" stroke="#d6b46c" strokeWidth="1" />
    </g>
    {/* Sağ Eğik Tarot Kartı */}
    <g transform="rotate(17 55 48)">
      <rect x="55" y="16" width="26" height="44" rx="4" fill="#151221" stroke="rgba(214, 180, 108, 0.52)" strokeWidth="1.1" />
      <rect x="59" y="20" width="18" height="36" rx="2" stroke="rgba(214, 180, 108, 0.28)" strokeWidth="0.7" />
      <polygon points="68,31 70,36 75,38 70,40 68,45 66,40 61,38 66,36" stroke="#d6b46c" strokeWidth="0.9" />
    </g>
    {/* Orta Ana Tarot Kartı */}
    <rect x="40" y="11" width="30" height="50" rx="4.5" fill="#181426" stroke="#ead29c" strokeWidth="1.35" />
    <rect x="44" y="15" width="22" height="42" rx="2.2" stroke="rgba(214, 180, 108, 0.48)" strokeWidth="0.85" />
    {/* Kart İçi Güneş & Yıldız */}
    <circle cx="55" cy="35" r="5.5" fill="rgba(234, 210, 156, 0.16)" stroke="#ead29c" strokeWidth="1.1" />
    <path d="M55 25V28M55 42V45M45 35H48M62 35H65M48 28L50 30M60 40L62 42M62 28L60 30M50 40L48 42" stroke="#d6b46c" strokeWidth="1" />
    <line x1="49" y1="51" x2="61" y2="51" stroke="rgba(234, 210, 156, 0.55)" strokeWidth="0.9" />
  </svg>
);

const CoffeeIllustration: React.FC = () => (
  <svg width="110" height="76" viewBox="0 0 110 76" fill="none" aria-hidden="true" className="kozmo-portal-svg">
    <defs>
      <radialGradient id="coffeeGlow" cx="50%" cy="55%" r="50%">
        <stop offset="0%" stopColor="rgba(201, 122, 99, 0.24)" />
        <stop offset="100%" stopColor="rgba(201, 122, 99, 0)" />
      </radialGradient>
    </defs>
    <circle cx="55" cy="42" r="32" fill="url(#coffeeGlow)" />
    {/* Yükselen Sıcak Kahve Buharı */}
    <path d="M44 25C41 20 46 16 44 10" stroke="rgba(234, 210, 156, 0.6)" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M54 23C51 17 57 13 54 7" stroke="#ead29c" strokeWidth="1.35" strokeLinecap="round" />
    <path d="M64 25C61 20 66 16 64 11" stroke="rgba(234, 210, 156, 0.55)" strokeWidth="1.2" strokeLinecap="round" />
    {/* Türk Kahvesi Tabağı */}
    <ellipse cx="53" cy="60" rx="28" ry="6.5" fill="#14111e" stroke="rgba(214, 180, 108, 0.6)" strokeWidth="1.2" />
    <ellipse cx="53" cy="59.5" rx="17" ry="3.2" stroke="rgba(214, 180, 108, 0.25)" strokeWidth="0.8" />
    {/* Fincan Kulpu */}
    <path d="M71 36C79 36 80 49 70 50" stroke="#ead29c" strokeWidth="1.6" strokeLinecap="round" />
    {/* Fincan Gövdesi */}
    <path
      d="M34 32H72L68.5 52.5C67.5 56.5 61 59 53 59C45 59 38.5 56.5 37.5 52.5L34 32Z"
      fill="#1b1729"
      stroke="#ead29c"
      strokeWidth="1.35"
      strokeLinejoin="round"
    />
    {/* Fincan Ağız İçi ve Koyu Telve */}
    <ellipse cx="53" cy="32" rx="19" ry="5" fill="#2c1d16" stroke="#ead29c" strokeWidth="1.2" />
    <path d="M43 32.5C47 30.2 57 30.2 62 32.8" stroke="rgba(214, 180, 108, 0.55)" strokeWidth="0.9" strokeLinecap="round" />
    {/* Fincan Üzeri İnce Altın Desen */}
    <path d="M44 43L53 47L62 43" stroke="rgba(214, 180, 108, 0.45)" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="53" cy="41.5" r="1.4" fill="#d6b46c" />
  </svg>
);

export const SidePortalCard: React.FC<PortalCardProps> = ({
  kind,
  title,
  subtitle,
  onClick,
}) => {
  return (
    <SpotlightButton
      type="button"
      onClick={onClick}
      className="kozmo-side-portal-card"
    >
      <div className="kozmo-portal-visual">
        {kind === 'dream' && <DreamIllustration />}
        {kind === 'zodiac' && <ZodiacIllustration />}
        {kind === 'tarot' && <TarotIllustration />}
        {kind === 'coffee' && <CoffeeIllustration />}
      </div>
      <div className="kozmo-portal-copy">
        <div className="kozmo-serif kozmo-portal-title">{title}</div>
        <div className="kozmo-portal-sub">{subtitle}</div>
      </div>
    </SpotlightButton>
  );
};
