'use client';

import React, { useMemo, useState } from 'react';
import { getOppositePhilosopherDuel, evaluateDuelBadge, DuelOption } from '../lib/creativeFeatures';
import { playTone, playCosmicChime } from '../lib/audio';

interface OppositeDuelModalProps {
  vector5d: number[];
  beliefName: string;
  soundEnabled: boolean;
  onClose: () => void;
}

export const OppositeDuelModal: React.FC<OppositeDuelModalProps> = ({
  vector5d,
  beliefName,
  soundEnabled,
  onClose
}) => {
  const duelData = useMemo(
    () => getOppositePhilosopherDuel(vector5d, beliefName),
    [vector5d, beliefName]
  );

  const [roundIdx, setRoundIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<DuelOption | null>(null);
  const [stances, setStances] = useState<('rigid' | 'synthesis' | 'open')[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  const currentRound = duelData.rounds[roundIdx];
  const finalVerdict = useMemo(() => evaluateDuelBadge(stances), [stances]);

  const handleSelectOption = (opt: DuelOption) => {
    if (selectedOpt) return;
    playTone(540, 'sine', 0.25, soundEnabled);
    setSelectedOpt(opt);
    setStances((prev) => [...prev, opt.stance]);
  };

  const handleNext = () => {
    if (roundIdx + 1 < duelData.rounds.length) {
      setRoundIdx((prev) => prev + 1);
      setSelectedOpt(null);
      playTone(480, 'triangle', 0.2, soundEnabled);
    } else {
      setIsFinished(true);
      playCosmicChime(soundEnabled);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(5, 5, 8, 0.88)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 99999,
      padding: '16px',
      boxSizing: 'border-box'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '600px',
        maxHeight: '90vh',
        overflowY: 'auto',
        backgroundColor: '#0d0d12',
        border: '1px solid rgba(212, 175, 55, 0.45)',
        borderRadius: '16px',
        padding: '26px 22px',
        boxShadow: '0 25px 60px rgba(0, 0, 0, 0.85)',
        position: 'relative',
        boxSizing: 'border-box'
      }}>
        <button
          type="button"
          onClick={onClose}
          aria-label="Kapat"
          style={{
            position: 'absolute',
            top: '16px',
            right: '18px',
            background: 'transparent',
            border: 'none',
            color: '#94a3b8',
            fontSize: '20px',
            cursor: 'pointer',
            padding: '4px 8px',
            lineHeight: 1
          }}
        >
          ✕
        </button>

        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <span style={{ fontSize: '11px', color: '#D4AF37', letterSpacing: '2.5px', textTransform: 'uppercase', fontWeight: 600 }}>
            ✦ ZIT FİLOZOFLA SOKRATİK DÜELLO
          </span>
          <h3 className="kozmo-serif" style={{ color: '#FFE699', fontSize: '24px', margin: '6px 0 4px 0', fontWeight: 500 }}>
            {duelData.philosopher}
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '12px', margin: 0 }}>
            {duelData.era}
          </p>
        </div>

        {!isFinished ? (
          <>
            {roundIdx === 0 && !selectedOpt && (
              <div style={{
                backgroundColor: 'rgba(255, 255, 255, 0.025)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '10px',
                padding: '12px 14px',
                marginBottom: '16px',
                fontSize: '12.5px',
                color: '#cbd5e1',
                fontStyle: 'italic',
                lineHeight: 1.5
              }}>
                &ldquo;{duelData.opening}&rdquo;
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '11px', color: '#D4AF37', letterSpacing: '1.5px', fontWeight: 600 }}>
                TUR {roundIdx + 1} / {duelData.rounds.length}
              </span>
              <span style={{ fontSize: '11px', color: '#64748b' }}>
                Zihinsel Esneklik Sınaması
              </span>
            </div>

            <div style={{
              backgroundColor: 'rgba(212, 175, 55, 0.06)',
              borderLeft: '3px solid #D4AF37',
              padding: '16px',
              borderRadius: '0 10px 10px 0',
              marginBottom: '18px'
            }}>
              <p className="kozmo-serif" style={{ color: '#f8fafc', fontSize: '17px', lineHeight: 1.55, margin: 0 }}>
                &ldquo;{currentRound.prompt}&rdquo;
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '18px' }}>
              {currentRound.options.map((opt, idx) => {
                const isChosen = selectedOpt?.label === opt.label;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(selectedOpt)}
                    onClick={() => handleSelectOption(opt)}
                    style={{
                      padding: '14px 16px',
                      textAlign: 'left',
                      borderRadius: '10px',
                      border: isChosen ? '1.5px solid #D4AF37' : '1px solid rgba(255, 255, 255, 0.1)',
                      backgroundColor: isChosen ? 'rgba(212, 175, 55, 0.14)' : 'rgba(255, 255, 255, 0.025)',
                      color: isChosen ? '#FFE699' : '#e2e8f0',
                      fontSize: '13.5px',
                      lineHeight: 1.5,
                      cursor: selectedOpt ? 'default' : 'pointer',
                      opacity: selectedOpt && !isChosen ? 0.55 : 1
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {selectedOpt && (
              <div style={{
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 230, 153, 0.25)',
                borderRadius: '12px',
                padding: '16px',
                marginBottom: '16px'
              }}>
                <div style={{ fontSize: '11px', color: '#D4AF37', letterSpacing: '1.2px', textTransform: 'uppercase', marginBottom: '6px', fontWeight: 600 }}>
                  {duelData.philosopher} Yanıtlıyor
                </div>
                <p style={{ color: '#e2e8f0', fontSize: '13.5px', lineHeight: 1.6, margin: '0 0 14px 0', fontStyle: 'italic' }}>
                  &ldquo;{selectedOpt.reply}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  style={{
                    width: '100%',
                    padding: '12px',
                    background: 'linear-gradient(135deg, #FFE699 0%, #D4AF37 100%)',
                    border: 'none',
                    borderRadius: '999px',
                    color: '#07060c',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer'
                  }}
                >
                  {roundIdx + 1 < duelData.rounds.length ? 'Sonraki Tur →' : 'Düello Rozetini Gör'}
                </button>
              </div>
            )}
          </>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '22px 16px',
            backgroundColor: 'rgba(212, 175, 55, 0.07)',
            border: '1px solid rgba(212, 175, 55, 0.35)',
            borderRadius: '14px'
          }}>
            <span style={{ fontSize: '11px', color: '#D4AF37', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 600 }}>
              KAZANILAN ZİHİNSEL ESNEKLİK ROZETİ
            </span>
            <h4 className="kozmo-serif" style={{ color: '#FFE699', fontSize: '26px', margin: '10px 0' }}>
              {finalVerdict.badge}
            </h4>
            <p style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: 1.65, margin: '0 0 20px 0' }}>
              {finalVerdict.summary}
            </p>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '11px 26px',
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 230, 153, 0.4)',
                borderRadius: '999px',
                color: '#FFE699',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Sonuçlara Dön
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
