'use client';

import React, { useState, useEffect } from 'react';
import { playTone, playCosmicChime } from '../lib/audio';

interface DailyOracleProps {
  onClose: () => void;
  soundEnabled: boolean;
}

interface OracleQuestion {
  id: number;
  question: string;
  leftPole: string;
  rightPole: string;
  leftConcept: string;
  rightConcept: string;
  insight: string;
}

const ORACLES: OracleQuestion[] = [
  {
    id: 1,
    question: "Zamanı en başa sarsaydık, hayatında yaşadığın her şey yine birebir aynı mı olurdu yoksa seçimlerinle her şeyi değiştirebilir miydin?",
    leftPole: "Her Şey Yazılıdır (Kader)",
    rightPole: "Özgür İrade & Kendi Seçimim",
    leftConcept: "Kaderci Bakış",
    rightConcept: "Özgür İrade",
    insight: "Spinoza evrendeki her şeyin birbirine bağlı zorunlu bir zincirle aktığını savunurken, varoluşçular insanın kendi yolunu kendi seçimleriyle çizdiğini söyler."
  },
  {
    id: 2,
    question: "Ölümle birlikte bilincimiz tamamen biter mi, yoksa bir damlanın okyanusa karışması gibi başka bir biçimde devam mı eder?",
    leftPole: "Ölümle Her Şey Biter",
    rightPole: "Ruh Bir Şekilde Devam Eder",
    leftConcept: "Biyolojik Son",
    rightConcept: "Ruhsal Devamlılık",
    insight: "Epikuros 'Ölüm varken biz yokuz, biz varken ölüm yok' derken; Doğu bilgeliği ölümün sadece bedenden ayrılıp bütüne karışmak olduğunu söyler."
  },
  {
    id: 3,
    question: "İyi ve kötü duygusu doğuştan gelen evrensel bir gerçek midir, yoksa insanların bir arada yaşamak için uydurduğu kurallar mı?",
    leftPole: "İnsanların Uydurduğu Kurallar",
    rightPole: "Doğuştan Gelen Evrensel Vicdan",
    leftConcept: "Toplumsal Kural",
    rightConcept: "Evrensel Vicdan",
    insight: "Nietzsche ahlak kurallarının zamanla insanlar tarafından kurulduğunu savunurken, Kant içimizdeki vicdan duygusunun herkes için ortak ve evrensel olduğunu söyler."
  },
  {
    id: 4,
    question: "Hayattaki acılar anlamsız bir talihsizlik midir, yoksa insanı olgunlaştıran zorunlu bir deneyim mi?",
    leftPole: "Anlamsız Bir Talihsizlik",
    rightPole: "İnsanı Olgunlaştıran Deneyim",
    leftConcept: "Anlamsız Acı",
    rightConcept: "Olgunlaştıran Sınav",
    insight: "Budizm acının insanın bitmeyen arzularından doğduğunu söylerken, Dostoyevski insanın ancak zorluklarla yüzleşerek gerçek bir derinliğe ulaşabileceğini savunur."
  }
];

export const DailyOracle: React.FC<DailyOracleProps> = ({ onClose, soundEnabled }) => {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
  const oracle = ORACLES[dayOfYear % ORACLES.length];
  const storageKey = `kozmo_oracle_${new Date().toISOString().slice(0, 10)}`;

  const [value, setValue] = useState(0.5);
  const [hasVoted, setHasVoted] = useState(false);
  const [stats, setStats] = useState({ left: 58, right: 42 });

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      setValue(parseFloat(saved));
      setHasVoted(true);
    }
  }, [storageKey]);

  const handleVote = () => {
    localStorage.setItem(storageKey, value.toString());
    setHasVoted(true);
    playCosmicChime(soundEnabled);

    // Rastgele hafif dağılım simülasyonu
    const leftPct = Math.round(52 + (1 - value) * 16);
    setStats({ left: leftPct, right: 100 - leftPct });
  };

  return (
    <div onClick={onClose} style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: '#07060b',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 99999,
      padding: '20px',
      overflowY: 'auto'
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        width: '100%',
        maxWidth: '520px',
        backgroundColor: '#12101a',
        border: '1px solid rgba(214, 180, 108, 0.34)',
        borderRadius: '16px',
        padding: '32px 24px',
        boxShadow: '0 24px 56px rgba(0, 0, 0, 0.62)',
        position: 'relative'
      }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '18px',
            right: '20px',
            background: 'transparent',
            border: 'none',
            color: '#9ca3af',
            fontSize: '18px',
            cursor: 'pointer'
          }}
        >
          ✕
        </button>

        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <span style={{ fontSize: '11px', color: '#D4AF37', letterSpacing: '4px', textTransform: 'uppercase', fontWeight: 'bold' }}>
            ✦ GÜNÜN SORUSU ✦
          </span>
          <h3 style={{ color: '#FFE699', fontSize: '20px', margin: '8px 0 0 0' }}>
            Ortak Zihin İkilemi
          </h3>
        </div>

        {/* SORU METNİ */}
        <p style={{
          fontSize: '17px',
          color: '#f8fafc',
          lineHeight: '1.6',
          fontStyle: 'italic',
          textAlign: 'center',
          backgroundColor: '#0a0912',
          padding: '20px',
          borderRadius: '10px',
          border: '1px solid #2d2645',
          margin: '0 0 25px 0'
        }}>
          "{oracle.question}"
        </p>

        {/* KUTUPLAR VE SLIDER */}
        <div style={{ marginBottom: '25px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#94a3b8', marginBottom: '10px' }}>
            <span style={{ maxWidth: '45%', color: value < 0.5 ? '#FFE699' : '#94a3b8', fontWeight: value < 0.5 ? 'bold' : 'normal' }}>
              ← {oracle.leftPole}
            </span>
            <span style={{ maxWidth: '45%', textAlign: 'right', color: value > 0.5 ? '#FFE699' : '#94a3b8', fontWeight: value > 0.5 ? 'bold' : 'normal' }}>
              {oracle.rightPole} →
            </span>
          </div>

          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            disabled={hasVoted}
            value={value}
            onChange={(e) => {
              setValue(parseFloat(e.target.value));
              playTone(380 + parseFloat(e.target.value) * 300, 'sine', 0.15, soundEnabled);
            }}
            style={{ width: '100%', cursor: hasVoted ? 'default' : 'pointer', accentColor: '#D4AF37' }}
          />

          <div style={{ textAlign: 'center', marginTop: '8px', fontSize: '13px', color: '#FFE699', fontWeight: 'bold' }}>
            {value === 0.5 ? 'Tam Denge / Agnostik' : (value < 0.5 ? `%${Math.round((1 - value) * 100)} ${oracle.leftConcept}` : `%${Math.round(value * 100)} ${oracle.rightConcept}`)}
          </div>
        </div>

        {/* OY VER BUTONU VEYA CANLI NABIZ GÖSTERGESİ */}
        {!hasVoted ? (
          <button
            onClick={handleVote}
            style={{
              width: '100%',
              padding: '14px',
              backgroundColor: '#d6b46c',
              color: '#07060c',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '14px',
              marginBottom: '20px'
            }}
          >
            ✦ Oyumla Katıl
          </button>
        ) : (
          <div style={{ backgroundColor: '#0a0912', padding: '18px', borderRadius: '10px', border: '1px solid #D4AF37', marginBottom: '20px', textAlign: 'center' }}>
            <span style={{ fontSize: '11px', color: '#10b981', fontWeight: 'bold', letterSpacing: '1px', textTransform: 'uppercase' }}>
              ✓ Oyun Kaydedildi • Bugünün Sonuçları
            </span>

            {/* İkili Dağılım Çubuğu */}
            <div style={{ margin: '14px 0 8px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 'bold', marginBottom: '6px' }}>
                <span style={{ color: '#ead29c' }}>%{stats.left} {oracle.leftConcept}</span>
                <span style={{ color: '#c97a63' }}>%{stats.right} {oracle.rightConcept}</span>
              </div>
              <div style={{ width: '100%', height: '10px', backgroundColor: '#c97a63', borderRadius: '5px', overflow: 'hidden', display: 'flex' }}>
                <div style={{ width: `${stats.left}%`, height: '100%', backgroundColor: '#d6b46c', transition: 'width 0.6s' }}></div>
              </div>
            </div>
          </div>
        )}

        {/* FELSEFİ İÇGÖRÜ / AÇIKLAMA */}
        <div style={{ borderTop: '1px solid #2d2645', paddingTop: '15px', fontSize: '12px', color: '#94a3b8', lineHeight: '1.6' }}>
          <strong style={{ color: '#FFE699', display: 'block', marginBottom: '4px' }}>Felsefi Derinlik:</strong>
          {oracle.insight}
        </div>
      </div>
    </div>
  );
};
