'use client';
import React, { useState } from 'react';
import { computeBlindSpot, BlindSpotResult } from '../lib/shadow';
import { playTone } from '../lib/audio';

interface BlindSpotModalProps {
  vector5d: number[];
  archetype: string;
  soundEnabled: boolean;
  onRefinedVector?: (newVec: number[]) => void;
  onClose: () => void;
}

const GOLD = '#d6b46c';
const GOLD_LIGHT = '#ead29c';
const SAGE = '#6fa894';

export const BlindSpotModal: React.FC<BlindSpotModalProps> = ({
  vector5d, archetype, soundEnabled, onRefinedVector, onClose
}) => {
  const blindSpot: BlindSpotResult = computeBlindSpot(vector5d);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [phase, setPhase] = useState<'intro' | 'questions' | 'result'>('intro');
  const [refinedVec, setRefinedVec] = useState<number[] | null>(null);

  const handleAnswer = (qIdx: number, val: number) => {
    playTone(432, 'triangle', 0.3, soundEnabled);
    setAnswers(prev => ({ ...prev, [qIdx]: val }));
  };

  const handleSubmit = () => {
    const vals = Object.values(answers);
    if (vals.length < blindSpot.deepeningQuestions.length) {
      alert('Lütfen tüm soruları yanıtla.');
      return;
    }
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    const newVec = [...vector5d];
    newVec[blindSpot.weakestIndex] = avg;
    setRefinedVec(newVec);
    if (onRefinedVector) onRefinedVector(newVec);
    playTone(528, 'sine', 1.5, soundEnabled);
    setPhase('result');
  };

  const weakPct = Math.round(blindSpot.weakScore * 100);
  const refinedPct = refinedVec ? Math.round(refinedVec[blindSpot.weakestIndex] * 100) : null;

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(5,4,8,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ backgroundColor: '#12101a', border: '1px solid rgba(111, 168, 148, 0.36)', borderRadius: '14px', maxWidth: '620px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '28px 24px', position: 'relative', boxShadow: '0 24px 56px rgba(0, 0, 0, 0.62)' }}>

        <button onClick={onClose} style={{ position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', color: '#9e99a8', fontSize: '20px', cursor: 'pointer' }}>×</button>

        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ fontSize: '11px', color: SAGE, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '6px', fontWeight: 600 }}>Kör Nokta Analizi</div>
          <h2 style={{ color: GOLD_LIGHT, fontSize: '24px', margin: '0 0 8px 0' }}>Bilinçaltı Kör Noktası</h2>
          <p style={{ color: '#9e99a8', fontSize: '13px', margin: 0 }}>Düşünce haritandaki en az netleşmiş yönünü birkaç soruyla derinleştir.</p>
        </div>

        {phase === 'intro' && (
          <>
            {/* Zayıf boyut kartı */}
            <div style={{ backgroundColor: 'rgba(111, 168, 148, 0.08)', border: '1px solid rgba(111, 168, 148, 0.34)', borderRadius: '12px', padding: '20px', marginBottom: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: SAGE, letterSpacing: '1.5px', marginBottom: '8px' }}>Tespit Edilen Kör Noktan</div>
              <div style={{ fontSize: '24px', color: GOLD_LIGHT, fontWeight: 'bold', marginBottom: '6px' }}>{blindSpot.weakestDimension}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center' }}>
                <div style={{ flex: 1, maxWidth: '200px', height: '8px', backgroundColor: '#181523', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${weakPct}%`, height: '100%', backgroundColor: SAGE, borderRadius: '4px' }} />
                </div>
                <span style={{ fontSize: '14px', color: SAGE, fontWeight: 'bold' }}>%{weakPct}</span>
              </div>
              <p style={{ color: '#9e99a8', fontSize: '12px', marginTop: '10px' }}>Bu alanda düşüncelerin henüz tam olarak netleşmemiş.</p>
            </div>

            {/* Insight */}
            <div style={{ backgroundColor: 'rgba(214, 180, 108, 0.06)', border: '1px solid rgba(214, 180, 108, 0.28)', borderRadius: '10px', padding: '16px', marginBottom: '20px' }}>
              <p style={{ color: '#f2efe9', fontSize: '14px', lineHeight: '1.7', fontStyle: 'italic', margin: 0 }}>"{blindSpot.insight}"</p>
            </div>

            {/* 5D bar chart */}
            <div style={{ backgroundColor: '#181523', borderRadius: '10px', border: '1px solid rgba(242, 239, 233, 0.10)', padding: '16px', marginBottom: '20px' }}>
              <div style={{ fontSize: '11px', color: GOLD, letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '12px', fontFamily: 'var(--font-ui), sans-serif' }}>Mevcut 5 Boyutlu Profil</div>
              {['Tektanrıcılık','Ritüelizm','Ölüm Sonrası','Dogmatizm','Doğa/Panteizm'].map((dim, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <span style={{ width: '100px', fontSize: '12px', color: i === blindSpot.weakestIndex ? SAGE : '#9e99a8', flexShrink: 0 }}>
                    {dim}
                  </span>
                  <div style={{ flex: 1, height: '6px', backgroundColor: '#09080d', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${vector5d[i] * 100}%`, height: '100%', backgroundColor: i === blindSpot.weakestIndex ? SAGE : GOLD, borderRadius: '3px' }} />
                  </div>
                  <span style={{ fontSize: '11px', color: i === blindSpot.weakestIndex ? SAGE : '#9e99a8', width: '32px', textAlign: 'right' }}>%{Math.round(vector5d[i] * 100)}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => setPhase('questions')}
              style={{ width: '100%', padding: '13px', backgroundColor: SAGE, border: 'none', color: '#09080d', borderRadius: '10px', fontWeight: 700, fontSize: '14px', cursor: 'pointer' }}
            >
              Derinleştirici Soruları Başlat
            </button>
          </>
        )}

        {phase === 'questions' && (
          <>
            <div style={{ fontSize: '11px', color: SAGE, letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '16px', textAlign: 'center', fontWeight: 600 }}>
              {blindSpot.weakestDimension} · Derinleştirici Sorular
            </div>

            {blindSpot.deepeningQuestions.map((q, i) => (
              <div key={i} style={{ backgroundColor: '#181523', borderRadius: '10px', border: `1px solid ${answers[i] !== undefined ? SAGE : 'rgba(242, 239, 233, 0.10)'}`, padding: '16px', marginBottom: '14px', transition: 'border-color 0.25s' }}>
                <p style={{ color: '#f2efe9', fontSize: '14px', lineHeight: '1.6', marginBottom: '14px', fontStyle: 'italic' }}>
                  {i + 1}. {q.question}
                </p>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', color: '#9e99a8' }}>Katılmıyorum</span>
                  <div style={{ flex: 1, display: 'flex', gap: '4px' }}>
                    {[0, 0.2, 0.4, 0.6, 0.8, 1.0].map(val => (
                      <button
                        key={val}
                        onClick={() => handleAnswer(i, val)}
                        style={{ flex: 1, height: '28px', borderRadius: '4px', border: answers[i] === val ? `1.5px solid ${SAGE}` : '1px solid rgba(242, 239, 233, 0.10)', backgroundColor: answers[i] === val ? 'rgba(111, 168, 148, 0.25)' : '#09080d', cursor: 'pointer' }}
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: '11px', color: '#9e99a8' }}>Katılıyorum</span>
                </div>
                {answers[i] !== undefined && (
                  <div style={{ textAlign: 'right', marginTop: '4px', fontSize: '11px', color: SAGE }}>
                    %{Math.round(answers[i] * 100)}
                  </div>
                )}
              </div>
            ))}

            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <button onClick={() => setPhase('intro')} style={{ flex: 1, padding: '11px', background: 'transparent', border: '1px solid rgba(242, 239, 233, 0.14)', color: '#9e99a8', borderRadius: '8px', cursor: 'pointer', fontSize: '12px' }}>Geri</button>
              <button
                onClick={handleSubmit}
                disabled={Object.keys(answers).length < blindSpot.deepeningQuestions.length}
                style={{ flex: 2, padding: '11px', backgroundColor: Object.keys(answers).length >= blindSpot.deepeningQuestions.length ? SAGE : '#181523', border: 'none', color: Object.keys(answers).length >= blindSpot.deepeningQuestions.length ? '#09080d' : '#64748b', borderRadius: '8px', cursor: Object.keys(answers).length >= blindSpot.deepeningQuestions.length ? 'pointer' : 'not-allowed', fontWeight: 700, fontSize: '13px' }}
              >
                Sonucumu Güncelle ({Object.keys(answers).length}/{blindSpot.deepeningQuestions.length})
              </button>
            </div>
          </>
        )}

        {phase === 'result' && refinedVec && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <h3 style={{ color: GOLD_LIGHT, fontSize: '22px', margin: '0 0 8px 0' }}>Bilinç Pusulan Güncellendi</h3>
              <p style={{ color: '#9e99a8', fontSize: '13px' }}>Kör noktan artık çok daha net.</p>
            </div>

            <div style={{ backgroundColor: '#181523', borderRadius: '10px', border: '1px solid rgba(242, 239, 233, 0.10)', padding: '20px', marginBottom: '20px' }}>
              <div style={{ fontSize: '11px', color: GOLD, letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '14px' }}>
                {blindSpot.weakestDimension} · Önce / Sonra
              </div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: '#9e99a8', marginBottom: '6px' }}>Önceki</div>
                  <div style={{ fontSize: '28px', color: '#9e99a8', fontWeight: 'bold' }}>%{weakPct}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', fontSize: '20px', color: SAGE }}>·</div>
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: SAGE, marginBottom: '6px' }}>Yeni Değer</div>
                  <div style={{ fontSize: '28px', color: GOLD_LIGHT, fontWeight: 'bold' }}>%{refinedPct}</div>
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: 'rgba(214, 180, 108, 0.06)', border: '1px solid rgba(214, 180, 108, 0.28)', borderRadius: '10px', padding: '16px', marginBottom: '20px' }}>
              <p style={{ color: '#f2efe9', fontSize: '14px', lineHeight: '1.7', margin: 0 }}>
                <strong style={{ color: GOLD_LIGHT }}>Netlik Artışı:</strong> {blindSpot.weakestDimension} boyutundaki bilinç seviyeni {weakPct === refinedPct ? 'teyit ettin' : refinedPct! > weakPct ? `%${weakPct}'den %${refinedPct}'e yükselttin` : `%${weakPct}'den %${refinedPct}'e güncelledin`}. Bu boyuttaki arketip eşleşmen şimdi daha doğru.
              </p>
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
