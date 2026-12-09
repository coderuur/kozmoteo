'use client';
import React, { useState, useEffect, useRef } from 'react';
import { getApiUrl } from '../lib/api';

interface PulseDashboardProps {
  userArchetype: string;
  userVector: number[];
  onClose: () => void;
}

interface PulseData {
  archetype: string;
  count: number;
  percentage: number;
  color: string;
}

interface AgeGroupData {
  group: string;
  archetype: string;
  percentage: number;
}

const BRASS = '#d6b46c';
const BRASS_BRIGHT = '#ead29c';

const ARCHETYPE_COLORS: Record<string, string> = {
  'GELENEK MUHAFIZI': '#6fa894',
  'MERHAMET ELÇİSİ': '#c97a63',
  'KADİM YASA KORUYUCU': '#d6b46c',
  'İÇSEL GEZGİN': '#7b9ab8',
  'DÖNGÜNÜN BİLGESİ': '#9e8bb8',
  'AKIŞIN USTASI': '#5d9b84',
  'KADİM ŞAMAN': '#cca15a',
  'IŞIĞIN SAVAŞÇISI': '#c9885b',
  'AKILCI MİMAR': '#6e96b3',
  'KOZMİK RUH': '#8e88b8',
  'SARSILMAZ İRADE': '#9e99a8',
  'DÜNYEVİ AYDIN': '#7ab09a',
  'GİZEMLİ BİLGE': '#a687b5',
  'HİÇLİK YOLCUSU': '#757180',
  'ABSÜRT İSYANKAR': '#c46c72',
  'TEKNO-MİMAR': '#679ca8',
  'BİREYSEL ASİ': '#bf6b63',
  'DOĞANIN BÜYÜCÜSÜ': '#7da885',
  'ŞÜPHECİ GÖZLEMCİ': '#b5b0be',
  'AŞKIN DERVİŞ': '#b88aa8',
};

const DIMENSION_LABELS = ['Aşkınlık', 'Neden-Sonuç', 'İçsel Farkındalık', 'Etik Pusula', 'Anlam Arayışı'];

export const PulseDashboard: React.FC<PulseDashboardProps> = ({ userArchetype, userVector, onClose }) => {
  const [view, setView] = useState<'global' | 'turkey' | 'age'>('global');
  const [pulseData, setPulseData] = useState<PulseData[]>([]);
  const [ageData, setAgeData] = useState<AgeGroupData[]>([]);
  const [turkeyData, setTurkeyData] = useState<PulseData[]>([]);
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [status, setStatus] = useState<'loading' | 'live' | 'empty'>('loading');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let active = true;
    const fetchPulse = async () => {
      try {
        const res = await fetch(`${getApiUrl()}/api/pulse`);
        if (!res.ok) throw new Error('pulse_unavailable');
        const data = await res.json();
        if (!active) return;

        const g: PulseData[] = Array.isArray(data.global) ? data.global : [];
        const t: PulseData[] = Array.isArray(data.turkey) ? data.turkey : [];
        const a: AgeGroupData[] = Array.isArray(data.age) ? data.age : [];
        const count = typeof data.total_users === 'number' ? data.total_users : 0;

        setPulseData(g.map(d => ({ ...d, color: d.color || ARCHETYPE_COLORS[d.archetype] || BRASS })));
        setTurkeyData(t.map(d => ({ ...d, color: d.color || ARCHETYPE_COLORS[d.archetype] || BRASS })));
        setAgeData(a);
        setTotalUsers(count);
        setStatus(count > 0 && g.length > 0 ? 'live' : 'empty');
      } catch {
        if (active) setStatus('empty');
      }
    };
    fetchPulse();
    return () => { active = false; };
  }, []);

  const currentData = view === 'turkey' ? turkeyData : pulseData;
  const userRank = currentData.findIndex(d => d.archetype === userArchetype) + 1;

  useEffect(() => {
    if (status !== 'live' || view === 'age' || !canvasRef.current || currentData.length === 0) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#09080d';
    ctx.fillRect(0, 0, W, H);

    const cx = 100, cy = H / 2, R = 74;
    let startAngle = -Math.PI / 2;
    currentData.slice(0, 7).forEach(d => {
      const slice = (d.percentage / 100) * 2 * Math.PI;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, R, startAngle, startAngle + slice);
      ctx.closePath();
      ctx.fillStyle = d.color;
      ctx.fill();
      ctx.strokeStyle = '#09080d';
      ctx.lineWidth = 2;
      ctx.stroke();
      startAngle += slice;
    });

    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.56, 0, 2 * Math.PI);
    ctx.fillStyle = '#09080d';
    ctx.fill();

    const legendX = 196;
    currentData.slice(0, 7).forEach((d, i) => {
      const y = 20 + i * 26;
      ctx.fillStyle = d.color;
      ctx.fillRect(legendX, y - 5, 10, 10);
      ctx.font = `${userArchetype === d.archetype ? '600 ' : ''}11px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = userArchetype === d.archetype ? BRASS_BRIGHT : '#9e99a8';
      ctx.fillText(`${d.archetype} — %${d.percentage}`, legendX + 16, y + 4);
    });
  }, [status, view, currentData, userArchetype]);

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(5,4,8,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
      <div style={{ backgroundColor: '#12101a', border: '1px solid rgba(214, 180, 108, 0.34)', borderRadius: '14px', maxWidth: '680px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '28px 24px', position: 'relative', boxShadow: '0 24px 56px rgba(0, 0, 0, 0.62)' }}>

        <button onClick={onClose} aria-label="Kapat" style={{ position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', color: '#9e99a8', fontSize: '20px', cursor: 'pointer' }}>×</button>

        {/* Başlık */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ fontSize: '10.5px', color: status === 'live' ? '#6fa894' : BRASS, letterSpacing: '3px', textTransform: 'uppercase', marginBottom: '6px', fontWeight: 600 }}>
            {status === 'loading' ? 'VERİLER YÜKLENİYOR' : status === 'live' ? 'CANLI ANONİM DAĞILIM' : 'TOPLULUK HARİTASI'}
          </div>
          <h2 className="kozmo-serif" style={{ color: '#f2efe9', fontSize: '28px', margin: '0 0 6px 0', fontWeight: 500 }}>Toplumsal Nabız</h2>
          <p style={{ color: '#9e99a8', fontSize: '13px', margin: 0 }}>
            {status === 'live'
              ? <>Şu ana kadar <strong style={{ color: BRASS_BRIGHT }}>{totalUsers.toLocaleString('tr-TR')}</strong> anonim zihin haritası kaydedildi.</>
              : 'Gerçek kullanıcı analizleri biriktikçe anonim dünya görüşü dağılımı burada oluşur.'}
          </p>
        </div>

        {/* Senin konumun */}
        {userArchetype && (
          <div style={{ backgroundColor: 'rgba(214, 180, 108, 0.06)', border: '1px solid rgba(214, 180, 108, 0.34)', borderRadius: '10px', padding: '14px 16px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '10px', color: BRASS, letterSpacing: '2px', marginBottom: '4px', fontWeight: 600 }}>SENİN ARKETİPİN</div>
              <div style={{ fontSize: '15px', color: BRASS_BRIGHT, fontWeight: 600 }}>{userArchetype}</div>
            </div>
            {status === 'live' && userRank > 0 && (
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '10px', color: '#9e99a8', marginBottom: '4px', letterSpacing: '1.5px' }}>SIRALAMADA</div>
                <div style={{ fontSize: '20px', color: BRASS_BRIGHT, fontWeight: 700 }}>#{userRank}</div>
              </div>
            )}
          </div>
        )}

        {status === 'loading' && (
          <div style={{ padding: '40px 20px', textAlign: 'center', color: '#9e99a8', fontSize: '13px' }}>
            Anonim topluluk dağılımı sunucudan okunuyor...
          </div>
        )}

        {status === 'empty' && (
          <div style={{ backgroundColor: '#09080d', border: '1px solid rgba(242, 239, 233, 0.10)', borderRadius: '10px', padding: '22px 20px', marginBottom: '20px' }}>
            <p style={{ color: '#f2efe9', fontSize: '14px', lineHeight: 1.6, margin: '0 0 12px 0' }}>
              Canlı topluluk dağılımı yalnızca gerçek, anonim test kayıtlarıyla oluşturulur; tahmini veya yapay sayılar gösterilmez.
            </p>
            {Array.isArray(userVector) && userVector.length >= 5 && (
              <div style={{ borderTop: '1px solid rgba(242, 239, 233, 0.10)', paddingTop: '14px', marginTop: '14px' }}>
                <div style={{ fontSize: '10.5px', color: BRASS, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '10px', fontWeight: 600 }}>
                  SENİN 5D EKSEN İZİN
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {DIMENSION_LABELS.map((label, idx) => {
                    const pct = Math.max(0, Math.min(100, Math.round((userVector[idx] ?? 0.5) * 100)));
                    return (
                      <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ width: '130px', fontSize: '12px', color: '#9e99a8' }}>{label}</span>
                        <div style={{ flex: 1, height: '5px', backgroundColor: '#181523', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', backgroundColor: BRASS }} />
                        </div>
                        <span style={{ width: '36px', textAlign: 'right', fontSize: '12px', color: BRASS_BRIGHT, fontWeight: 600 }}>%{pct}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {status === 'live' && (
          <>
            {/* Sekme */}
            <div style={{ display: 'flex', gap: '1px', backgroundColor: 'rgba(242, 239, 233, 0.10)', borderRadius: '8px', overflow: 'hidden', marginBottom: '20px' }}>
              {(['global', 'turkey', 'age'] as const).map(tab => (
                <button key={tab} onClick={() => setView(tab)} style={{ flex: 1, padding: '10px', background: view === tab ? '#181523' : '#12101a', border: 'none', color: view === tab ? BRASS_BRIGHT : '#9e99a8', fontSize: '12px', cursor: 'pointer', fontWeight: view === tab ? 600 : 400 }}>
                  {tab === 'global' ? 'Dünya' : tab === 'turkey' ? 'Türkiye' : 'Yaş Grupları'}
                </button>
              ))}
            </div>

            {view !== 'age' && currentData.length > 0 && (
              <>
                <div style={{ backgroundColor: '#09080d', borderRadius: '10px', border: '1px solid rgba(242, 239, 233, 0.10)', marginBottom: '20px', overflow: 'hidden' }}>
                  <canvas ref={canvasRef} width={620} height={200} style={{ width: '100%', height: 'auto', display: 'block' }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
                  {currentData.map((d, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: d.archetype === userArchetype ? 'rgba(214, 180, 108, 0.08)' : '#09080d', borderRadius: '8px', padding: '10px 12px', border: d.archetype === userArchetype ? '1px solid rgba(214, 180, 108, 0.34)' : '1px solid rgba(242, 239, 233, 0.08)' }}>
                      <span style={{ width: '24px', fontSize: '12px', color: '#9e99a8', textAlign: 'center' }}>#{i + 1}</span>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: d.color, flexShrink: 0 }} />
                      <span style={{ flex: 1, fontSize: '12.5px', color: d.archetype === userArchetype ? BRASS_BRIGHT : '#f2efe9', fontWeight: d.archetype === userArchetype ? 600 : 400 }}>{d.archetype}</span>
                      <div style={{ width: '100px', height: '5px', backgroundColor: '#181523', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ width: `${d.percentage}%`, height: '100%', backgroundColor: d.color, transition: 'width 0.4s ease' }} />
                      </div>
                      <span style={{ fontSize: '12px', color: d.color, fontWeight: 600, width: '36px', textAlign: 'right' }}>%{d.percentage}</span>
                      {d.archetype === userArchetype && <span style={{ fontSize: '10px', color: BRASS, fontWeight: 600 }}>Sen</span>}
                    </div>
                  ))}
                </div>
              </>
            )}

            {view === 'age' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                {ageData.map((a, i) => (
                  <div key={i} style={{ backgroundColor: '#09080d', borderRadius: '10px', border: '1px solid rgba(242, 239, 233, 0.08)', padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#9e99a8', marginBottom: '4px' }}>{a.group} Yaş Grubu</div>
                      <div style={{ fontSize: '15px', color: ARCHETYPE_COLORS[a.archetype] || '#f2efe9', fontWeight: 600 }}>{a.archetype}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '11px', color: '#9e99a8', marginBottom: '4px' }}>Baskın</div>
                      <div style={{ fontSize: '20px', color: BRASS_BRIGHT, fontWeight: 700 }}>%{a.percentage}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        <div style={{ borderTop: '1px solid rgba(242, 239, 233, 0.08)', paddingTop: '12px', textAlign: 'center' }}>
          <p style={{ color: '#9e99a8', fontSize: '11.5px', margin: 0 }}>
            Tüm istatistikler anonim olarak toplanır ve kimlik bilgisi içermez.
          </p>
        </div>
      </div>
    </div>
  );
};
