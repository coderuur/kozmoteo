'use client';
import React, { useState, useRef } from 'react';
import { computeShadowSelf, ShadowSelf } from '../lib/shadow';
import { playTone } from '../lib/audio';

interface ShadowSelfModalProps {
  vector5d: number[];
  primaryBelief: string;
  primaryArchetype: string;
  soundEnabled: boolean;
  onClose: () => void;
}

const GOLD = '#d6b46c';
const GOLD_LIGHT = '#ead29c';
const OCHRE = '#c97a63';
const SURFACE_DARK = '#12101a';
const BORDER_OCHRE = 'rgba(201, 122, 99, 0.36)';

export const ShadowSelfModal: React.FC<ShadowSelfModalProps> = ({
  vector5d, primaryBelief, primaryArchetype, soundEnabled, onClose
}) => {
  const shadow: ShadowSelf = computeShadowSelf(vector5d, primaryBelief);
  const [revealed, setRevealed] = useState(false);
  const [phase, setPhase] = useState<'intro' | 'reveal' | 'integrate'> ('intro');

  const handleReveal = () => {
    playTone(180, 'sine', 1.2, soundEnabled);
    setTimeout(() => playTone(216, 'sine', 0.8, soundEnabled), 400);
    setRevealed(true);
    setPhase('reveal');
  };

  const suppressionPct = Math.round(shadow.suppressionScore * 100);

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(5,4,8,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ backgroundColor: SURFACE_DARK, border: `1px solid ${BORDER_OCHRE}`, borderRadius: '14px', maxWidth: '620px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '28px 24px', position: 'relative', boxShadow: '0 24px 56px rgba(0, 0, 0, 0.62)' }}>

        <button onClick={onClose} style={{ position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', color: '#9e99a8', fontSize: '20px', cursor: 'pointer' }}>×</button>

        {/* Başlık */}
        <div style={{ textAlign: 'center', marginBottom: '26px' }}>
          <div style={{ fontSize: '11px', color: OCHRE, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '6px', fontWeight: 600 }}>Gölge Benlik Analizi</div>
          <h2 style={{ color: GOLD_LIGHT, fontSize: '24px', margin: '0 0 8px 0' }}>Bilinçaltındaki Bastırılmış Kimlik</h2>
          <p style={{ color: '#9e99a8', fontSize: '13px', margin: 0 }}>C.G. Jung'un deyimiyle: "Gölgeyi görmezden gelmek onu güçlendirir."</p>
        </div>

        {phase === 'intro' && (
          <div style={{ textAlign: 'center' }}>
            {/* Birincil arketip */}
            <div style={{ backgroundColor: 'rgba(214, 180, 108, 0.08)', border: `1px solid rgba(214, 180, 108, 0.34)`, borderRadius: '10px', padding: '16px', marginBottom: '18px' }}>
              <div style={{ fontSize: '11px', color: GOLD, letterSpacing: '1.5px', marginBottom: '6px' }}>Bilinçli Kimliğin</div>
              <div style={{ fontSize: '20px', color: GOLD_LIGHT, fontWeight: 'bold' }}>{primaryArchetype}</div>
            </div>

            <div style={{ color: OCHRE, fontSize: '20px', margin: '10px 0' }}>·</div>

            {/* Gizli gölge */}
            <div style={{ backgroundColor: 'rgba(201, 122, 99, 0.08)', border: `1px solid ${BORDER_OCHRE}`, borderRadius: '10px', padding: '20px', marginBottom: '24px', filter: revealed ? 'none' : 'blur(6px)', transition: 'filter 0.5s ease', userSelect: revealed ? 'auto' : 'none' }}>
              <div style={{ fontSize: '11px', color: OCHRE, letterSpacing: '1.5px', marginBottom: '6px' }}>Bastırılmış Gölge Arketipin</div>
              <div style={{ fontSize: '20px', color: '#f2efe9', fontWeight: 'bold' }}>{shadow.suppressedArchetype}</div>
              <div style={{ fontSize: '12px', color: '#9e99a8', marginTop: '4px' }}>{shadow.suppressedBelief}</div>
            </div>

            {!revealed ? (
              <button
                onClick={handleReveal}
                style={{ padding: '13px 28px', backgroundColor: OCHRE, border: 'none', color: '#09080d', borderRadius: '10px', fontWeight: 700, fontSize: '14px', cursor: 'pointer' }}
              >
                Gölgeni Görmek İstiyor musun?
              </button>
            ) : (
              <button
                onClick={() => setPhase('reveal')}
                style={{ padding: '12px 28px', backgroundColor: GOLD, border: 'none', color: '#09080d', borderRadius: '10px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
              >
                Derinleşmeye Devam Et
              </button>
            )}
          </div>
        )}

        {phase === 'reveal' && (
          <>
            {/* Baskı skoru */}
            <div style={{ backgroundColor: '#181523', borderRadius: '10px', border: '1px solid rgba(242, 239, 233, 0.10)', padding: '16px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '12px', color: '#9e99a8' }}>Baskı Yoğunluğu</span>
                <span style={{ fontSize: '14px', color: OCHRE, fontWeight: 'bold' }}>%{suppressionPct}</span>
              </div>
              <div style={{ height: '8px', backgroundColor: '#09080d', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${suppressionPct}%`, height: '100%', backgroundColor: OCHRE, borderRadius: '4px', transition: 'width 1s ease' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
                <span style={{ fontSize: '10px', color: '#9e99a8' }}>Hafif Eğilim</span>
                <span style={{ fontSize: '10px', color: '#9e99a8' }}>Derin Baskı</span>
              </div>
            </div>

            {/* Jungian etiket + çatışma ekseni */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
              <div style={{ flex: 1, backgroundColor: '#181523', borderRadius: '8px', border: '1px solid rgba(242, 239, 233, 0.10)', padding: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: '#9e99a8', marginBottom: '4px' }}>Jungian Kategori</div>
                <div style={{ fontSize: '12px', color: GOLD_LIGHT, fontWeight: 'bold' }}>{shadow.jungianLabel}</div>
              </div>
              <div style={{ flex: 1, backgroundColor: '#181523', borderRadius: '8px', border: '1px solid rgba(242, 239, 233, 0.10)', padding: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: '#9e99a8', marginBottom: '4px' }}>En Büyük Çatışma Ekseni</div>
                <div style={{ fontSize: '12px', color: OCHRE, fontWeight: 'bold' }}>{shadow.conflictAxis}</div>
              </div>
            </div>

            {/* Gölge arketipin sesi */}
            <div style={{ backgroundColor: 'rgba(201, 122, 99, 0.08)', border: `1px solid ${BORDER_OCHRE}`, borderRadius: '10px', padding: '18px', marginBottom: '16px' }}>
              <div style={{ fontSize: '11px', color: OCHRE, letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '10px' }}>Gölgenin Sesi · {shadow.suppressedArchetype}</div>
              <p className="kozmo-serif" style={{ color: '#f2efe9', fontSize: '16px', fontStyle: 'italic', lineHeight: '1.7', margin: 0 }}>
                {shadow.shadowQuote}
              </p>
            </div>

            {/* Entegrasyon tavsiyesi */}
            <div style={{ backgroundColor: 'rgba(214, 180, 108, 0.06)', border: `1px solid rgba(214, 180, 108, 0.28)`, borderRadius: '10px', padding: '16px', marginBottom: '20px' }}>
              <div style={{ fontSize: '11px', color: GOLD, letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '8px' }}>Jungian Entegrasyon Tavsiyesi</div>
              <p style={{ color: '#f2efe9', fontSize: '14px', lineHeight: '1.7', margin: 0 }}>{shadow.integrationAdvice}</p>
            </div>

            <button
              onClick={() => setPhase('integrate')}
              style={{ width: '100%', padding: '12px', backgroundColor: OCHRE, border: 'none', color: '#09080d', borderRadius: '10px', fontWeight: 700, fontSize: '13px', cursor: 'pointer', marginBottom: '10px' }}
            >
              Gölgeyi Entegre Et · Tamamlanmış Arketip
            </button>
            <button onClick={() => setPhase('intro')} style={{ width: '100%', padding: '10px', background: 'transparent', border: '1px solid rgba(242, 239, 233, 0.14)', color: '#9e99a8', borderRadius: '8px', cursor: 'pointer', fontSize: '12px' }}>Geri</button>
          </>
        )}

        {phase === 'integrate' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <h3 style={{ color: GOLD_LIGHT, fontSize: '22px', margin: '0 0 8px 0' }}>Tamamlanmış Ruh Portresi</h3>
              <p style={{ color: '#9e99a8', fontSize: '13px' }}>Işık ve gölgenin birliği — Jung'un bireyleşme süreci</p>
            </div>

            <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
              <div style={{ flex: 1, backgroundColor: 'rgba(214, 180, 108, 0.08)', border: `1px solid rgba(214, 180, 108, 0.34)`, borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: GOLD, letterSpacing: '1.5px', marginBottom: '8px' }}>IŞIK BENLİK</div>
                <div style={{ fontSize: '16px', color: GOLD_LIGHT, fontWeight: 'bold' }}>{primaryArchetype}</div>
                <div style={{ fontSize: '11px', color: '#9e99a8', marginTop: '4px' }}>Bilinçli kimliğin</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', fontSize: '20px', color: OCHRE }}>+</div>
              <div style={{ flex: 1, backgroundColor: 'rgba(201, 122, 99, 0.08)', border: `1px solid ${BORDER_OCHRE}`, borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: OCHRE, letterSpacing: '1.5px', marginBottom: '8px' }}>GÖLGE BENLİK</div>
                <div style={{ fontSize: '16px', color: '#f2efe9', fontWeight: 'bold' }}>{shadow.suppressedArchetype}</div>
                <div style={{ fontSize: '11px', color: '#9e99a8', marginTop: '4px' }}>Bastırılmış potansiyelin</div>
              </div>
            </div>

            <div style={{ backgroundColor: '#181523', border: '1px solid rgba(242, 239, 233, 0.10)', borderRadius: '12px', padding: '20px', marginBottom: '20px' }}>
              <div style={{ fontSize: '11px', color: OCHRE, letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '12px' }}>Entegrasyon Pratiği</div>
              <p style={{ color: '#f2efe9', fontSize: '14px', lineHeight: '1.8', margin: '0 0 12px 0' }}>
                Bu hafta <strong style={{ color: GOLD_LIGHT }}>{shadow.suppressedArchetype}</strong> arketipine ait bir perspektifi bilinçli olarak dene. Reddettiğin o düşüncenin taşıdığı bilgeliği, kendi inancınla çatıştırmak yerine onu bir ayna olarak kullan.
              </p>
              <div style={{ backgroundColor: 'rgba(214, 180, 108, 0.07)', borderLeft: `2px solid ${OCHRE}`, padding: '10px 14px', borderRadius: '4px', fontSize: '13px', color: '#e2e8f0', fontStyle: 'italic' }}>
                "{shadow.integrationAdvice}"
              </div>
            </div>

            <button onClick={onClose} style={{ width: '100%', padding: '12px', backgroundColor: GOLD, border: 'none', color: '#09080d', borderRadius: '10px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>
              Kapat
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
