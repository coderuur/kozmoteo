'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getApiUrl, getAuthHeaders } from '../../../lib/api';
import { PartialPartnerProfile } from '../../../components/PartialProfileCard';

const DIM_LABELS = [
  { label: 'Tektanrı / Aşkınlık', color: '#d6b46c' },
  { label: 'Ritüel & Tefekkür', color: '#c97a63' },
  { label: 'Ölümsüzlük & Devamlılık', color: '#8ec5b2' },
  { label: 'Gelenek & İlke', color: '#b497d6' },
  { label: 'Doğa & Kozmik Bağ', color: '#6fa894' },
];

export default function PublicProfileInvitePage() {
  const params = useParams();
  const rawUsername = Array.isArray(params?.username) ? params.username[0] : (params?.username || '');
  const targetUsername = decodeURIComponent(String(rawUsername || '')).replace(/^@/, '').trim();

  const [profile, setProfile] = useState<(PartialPartnerProfile & { exists?: boolean }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [myHandle, setMyHandle] = useState('');
  const [customHandleInput, setCustomHandleInput] = useState('');
  const [friendStatus, setFriendStatus] = useState<'idle' | 'sending' | 'pending' | 'accepted' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    try {
      const rawUser = localStorage.getItem('kozmo_user');
      if (rawUser) {
        const parsed = JSON.parse(rawUser);
        if (parsed?.username) {
          setMyHandle(parsed.username);
          return;
        }
      }
      const savedGuest = localStorage.getItem('kozmo_social_handle');
      if (savedGuest && savedGuest.trim()) {
        setMyHandle(savedGuest.trim());
      } else {
        const gen = `Yolcu_${Math.random().toString(36).slice(2, 6)}`;
        localStorage.setItem('kozmo_social_handle', gen);
        setMyHandle(gen);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!targetUsername) {
      setLoading(false);
      return;
    }
    let active = true;
    fetch(`${getApiUrl()}/api/public/profile/${encodeURIComponent(targetUsername)}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data) {
          setProfile(data);
        } else {
          setProfile({
            username: targetUsername,
            archetype: 'KOZMİK YOLCU',
            compatibility: 90,
            exists: false,
          });
        }
      })
      .catch(() => {
        if (!active) return;
        setProfile({
          username: targetUsername,
          archetype: 'KOZMİK YOLCU',
          compatibility: 90,
          exists: false,
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [targetUsername]);

  const handleAddFriend = async () => {
    const sender = (customHandleInput.trim() || myHandle || '').replace(/^@/, '').trim();
    if (!sender || !targetUsername || friendStatus === 'sending') return;

    if (sender.toLowerCase() === targetUsername.toLowerCase()) {
      setFeedback('Kendi profil bağlantına bakıyorsun — bu linki arkadaşlarına göndererek seni eklemelerini sağlayabilirsin.');
      return;
    }

    if (customHandleInput.trim()) {
      try {
        localStorage.setItem('kozmo_social_handle', sender);
        setMyHandle(sender);
      } catch {}
    }

    setFriendStatus('sending');
    setFeedback('');
    try {
      const res = await fetch(`${getApiUrl()}/api/friends/request`, {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          requester_username: sender,
          target_username: profile?.username || targetUsername,
          archetype: profile?.archetype || 'KOZMİK YOLCU',
          compatibility: profile?.compatibility || 90,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data) {
        setFriendStatus(data.status === 'accepted' ? 'accepted' : 'pending');
        setFeedback(
          String(
            data.message ||
              `@${targetUsername} kişisine arkadaşlık isteği gönderildi! Kabul ettiğinde Kozmos'taki Arkadaşlar bölümünden konuşabilirsiniz.`
          )
        );
      } else {
        setFriendStatus('error');
        setFeedback(String(data?.detail || 'Arkadaşlık isteği gönderilemedi.'));
      }
    } catch {
      setFriendStatus('error');
      setFeedback('Sunucuya şu an ulaşılamadı, birkaç saniye sonra tekrar dene.');
    }
  };

  const initials = (profile?.username || targetUsername || 'K').slice(0, 2).toUpperCase();

  return (
    <main
      style={{
        minHeight: '100dvh',
        backgroundColor: '#07060b',
        color: '#f2efe9',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '480px',
          backgroundColor: '#110f1a',
          border: '1px solid rgba(214, 180, 108, 0.42)',
          borderRadius: '18px',
          padding: '28px 22px',
          boxShadow: '0 26px 68px rgba(0, 0, 0, 0.85)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '18px' }}>
          <Link
            href="/"
            className="kozmo-serif"
            style={{
              color: '#ead29c',
              fontSize: '18px',
              letterSpacing: '5px',
              textDecoration: 'none',
              fontWeight: 600,
              textTransform: 'uppercase',
            }}
          >
            KOZMOS
          </Link>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '42px 0', color: '#ead29c', fontSize: '14px' }}>
            ✦ Kozmik Profil Yükleniyor...
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: '20px' }}>
              <div
                className="kozmo-serif"
                style={{
                  width: '68px',
                  height: '68px',
                  borderRadius: '50%',
                  background: 'linear-gradient(145deg, #251e34 0%, #141020 100%)',
                  border: '1.5px solid #d6b46c',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFE699',
                  fontSize: '24px',
                  fontWeight: 700,
                  marginBottom: '12px',
                }}
              >
                {initials}
              </div>
              <span style={{ fontSize: '10.5px', color: '#d6b46c', letterSpacing: '1.8px', textTransform: 'uppercase', fontWeight: 700 }}>
                KOZMOS DAVET PROFİLİ
              </span>
              <h1 className="kozmo-serif" style={{ margin: '6px 0 6px 0', color: '#FFE699', fontSize: '26px', fontWeight: 500 }}>
                @{profile?.username || targetUsername}
              </h1>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <span
                  style={{
                    fontSize: '11.5px',
                    padding: '4px 12px',
                    borderRadius: '999px',
                    backgroundColor: 'rgba(214, 180, 108, 0.14)',
                    border: '1px solid rgba(214, 180, 108, 0.35)',
                    color: '#ead29c',
                    fontWeight: 600,
                  }}
                >
                  {profile?.archetype || 'KOZMİK YOLCU'}
                </span>
                {profile?.belief_name && (
                  <span
                    style={{
                      fontSize: '11.5px',
                      padding: '4px 12px',
                      borderRadius: '999px',
                      backgroundColor: '#171424',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: '#cbd5e1',
                    }}
                  >
                    {profile.belief_name.replace(/\s*\([^)]*\)/g, '').trim()}
                  </span>
                )}
              </div>
            </div>

            {Array.isArray(profile?.vector_5d) && profile.vector_5d.length >= 5 && (
              <div
                style={{
                  backgroundColor: '#151220',
                  border: '1px solid rgba(214, 180, 108, 0.2)',
                  borderRadius: '12px',
                  padding: '13px 15px',
                  marginBottom: '18px',
                }}
              >
                <div style={{ fontSize: '10.5px', color: '#d6b46c', textTransform: 'uppercase', letterSpacing: '1.1px', fontWeight: 700, marginBottom: '10px' }}>
                  Zihin Haritası Özeti
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {DIM_LABELS.map((dim, idx) => {
                    const pct = Math.min(100, Math.max(4, Math.round(Number(profile.vector_5d?.[idx] ?? 0.5) * 100)));
                    return (
                      <div key={dim.label}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#cbd5e1', marginBottom: '3px' }}>
                          <span>{dim.label}</span>
                          <span style={{ color: '#ead29c', fontWeight: 600 }}>%{pct}</span>
                        </div>
                        <div style={{ width: '100%', height: '5px', borderRadius: '999px', backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', backgroundColor: dim.color, borderRadius: '999px' }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Gönderen Mahlası (Giriş yapmamışsa dilerse anonim adını düzenleyebilir) */}
            {friendStatus !== 'pending' && friendStatus !== 'accepted' && (
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '5px' }}>
                  Senin Kozmos Mahlasın ({myHandle ? `@${myHandle}` : 'Anonim'}):
                </label>
                <input
                  type="text"
                  maxLength={32}
                  value={customHandleInput}
                  onChange={(e) => setCustomHandleInput(e.target.value)}
                  placeholder={myHandle || 'Mahlasını yaz (isteğe bağlı)'}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    backgroundColor: '#09080f',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: '9px',
                    color: '#f2efe9',
                    fontSize: '13px',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            )}

            {feedback && (
              <div
                style={{
                  marginBottom: '14px',
                  padding: '10px 12px',
                  borderRadius: '9px',
                  backgroundColor: friendStatus === 'error' ? 'rgba(244, 63, 94, 0.12)' : 'rgba(111, 168, 148, 0.14)',
                  border: `1px solid ${friendStatus === 'error' ? 'rgba(244, 63, 94, 0.4)' : 'rgba(111, 168, 148, 0.45)'}`,
                  color: friendStatus === 'error' ? '#fda4af' : '#d1fae5',
                  fontSize: '12.5px',
                  lineHeight: 1.5,
                  textAlign: 'center',
                }}
              >
                {feedback}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
              {friendStatus !== 'pending' && friendStatus !== 'accepted' && (
                <button
                  type="button"
                  disabled={friendStatus === 'sending'}
                  onClick={handleAddFriend}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: '999px',
                    border: 'none',
                    backgroundColor: '#d6b46c',
                    color: '#09080d',
                    fontWeight: 700,
                    fontSize: '13.5px',
                    cursor: friendStatus === 'sending' ? 'wait' : 'pointer',
                  }}
                >
                  {friendStatus === 'sending'
                    ? 'İstek Gönderiliyor...'
                    : `@${profile?.username || targetUsername} Kişisini Arkadaş Olarak Ekle`}
                </button>
              )}

              <Link
                href="/"
                style={{
                  width: '100%',
                  padding: '11px 16px',
                  borderRadius: '999px',
                  border: '1px solid rgba(214, 180, 108, 0.35)',
                  backgroundColor: 'transparent',
                  color: '#ead29c',
                  fontWeight: 600,
                  fontSize: '13px',
                  textDecoration: 'none',
                  textAlign: 'center',
                  boxSizing: 'border-box',
                }}
              >
                Kozmos Ana Sayfasına Git & Testini Çöz
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
