'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { getApiUrl } from '../lib/api';
import { playTone, playCosmicChime } from '../lib/audio';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: Record<string, string | number | boolean>
          ) => void;
          prompt: () => void;
        };
      };
    };
  }
}

interface AuthModalProps {
  onClose: () => void;
  onSuccess: (user: any, token: string) => void;
  soundEnabled: boolean;
}

const GSI_SCRIPT_ID = 'kozmos-google-gsi-script';

export const AuthModal: React.FC<AuthModalProps> = ({ onClose, onSuccess, soundEnabled }) => {
  const [tab, setTab] = useState<'google' | 'anonymous'>('google');
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [googleClientId, setGoogleClientId] = useState<string>(
    (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '').trim()
  );
  const [googleStatus, setGoogleStatus] = useState<'checking' | 'ready' | 'unconfigured' | 'error'>(
    (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '').trim() ? 'checking' : 'checking'
  );
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  const handleGoogleCredential = useCallback(async (response: { credential?: string }) => {
    const idToken = response?.credential;
    if (!idToken) {
      setError('Google kimlik doğrulama belirteci alınamadı. Lütfen tekrar deneyin.');
      return;
    }

    setError(null);
    setIsLoading(true);
    playTone(520, 'sine', 0.2, soundEnabled);

    try {
      const res = await fetch(`${getApiUrl()}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_token: idToken }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || 'Google ile giriş tamamlanamadı.');
      }

      playCosmicChime(soundEnabled);
      localStorage.setItem('kozmo_auth_token', data.token);
      localStorage.setItem('kozmo_user', JSON.stringify(data.user));
      onSuccess(data.user, data.token);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Google oturumu sunucuda doğrulanamadı.');
      playTone(280, 'sawtooth', 0.3, soundEnabled);
    } finally {
      setIsLoading(false);
    }
  }, [onClose, onSuccess, soundEnabled]);

  // 1. Client ID'yi NEXT_PUBLIC_GOOGLE_CLIENT_ID veya backend /api/auth/google-config üzerinden çöz
  useEffect(() => {
    let active = true;
    const envClientId = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '').trim();
    if (envClientId) {
      setGoogleClientId(envClientId);
      return;
    }

    const fetchConfig = async () => {
      try {
        const res = await fetch(`${getApiUrl()}/api/auth/google-config`, { cache: 'no-store' });
        if (!res.ok) throw new Error('config_unavailable');
        const data = await res.json();
        if (!active) return;
        const cid = typeof data.client_id === 'string' ? data.client_id.trim() : '';
        if (cid) {
          setGoogleClientId(cid);
        } else {
          setGoogleStatus('unconfigured');
        }
      } catch {
        if (active) setGoogleStatus('unconfigured');
      }
    };

    fetchConfig();
    return () => { active = false; };
  }, []);

  // 2. Google Identity Services (GIS) betiğini yükle ve resmi Google butonunu oluştur
  useEffect(() => {
    if (tab !== 'google' || !googleClientId) return;

    let cancelled = false;

    const initGoogleButton = () => {
      if (cancelled || !googleBtnRef.current) return;
      const gsi = window.google?.accounts?.id;
      if (!gsi) {
        setGoogleStatus('error');
        return;
      }

      try {
        gsi.initialize({
          client_id: googleClientId,
          callback: handleGoogleCredential,
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        googleBtnRef.current.innerHTML = '';
        gsi.renderButton(googleBtnRef.current, {
          theme: 'filled_black',
          size: 'large',
          shape: 'rectangular',
          width: Math.min(340, Math.max(240, googleBtnRef.current.offsetWidth || 320)),
          text: 'continue_with',
          locale: 'tr',
        });
        setGoogleStatus('ready');
      } catch {
        setGoogleStatus('error');
      }
    };

    if (window.google?.accounts?.id) {
      initGoogleButton();
      return () => { cancelled = true; };
    }

    let script = document.getElementById(GSI_SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = GSI_SCRIPT_ID;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    const onLoad = () => initGoogleButton();
    const onError = () => { if (!cancelled) setGoogleStatus('error'); };

    script.addEventListener('load', onLoad);
    script.addEventListener('error', onError);

    return () => {
      cancelled = true;
      script?.removeEventListener('load', onLoad);
      script?.removeEventListener('error', onError);
    };
  }, [tab, googleClientId, handleGoogleCredential]);

  // Anonim Kayıt / Giriş
  const handleAnonymousAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    playTone(480, 'sine', 0.2, soundEnabled);

    const endpoint = isRegister ? '/api/auth/register-anonymous' : '/api/auth/login-anonymous';

    try {
      const res = await fetch(`${getApiUrl()}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || 'İşlem başarısız oldu.');
      }

      playCosmicChime(soundEnabled);
      localStorage.setItem('kozmo_auth_token', data.token);
      localStorage.setItem('kozmo_user', JSON.stringify(data.user));
      onSuccess(data.user, data.token);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Bir hata oluştu.');
      playTone(280, 'sawtooth', 0.3, soundEnabled);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div onClick={onClose} style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(7, 6, 11, 0.92)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 99999,
      padding: '20px'
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        width: '100%',
        maxWidth: '420px',
        backgroundColor: '#12101a',
        border: '1px solid rgba(214, 180, 108, 0.34)',
        borderRadius: '16px',
        padding: '35px 25px',
        boxShadow: '0 24px 56px rgba(0, 0, 0, 0.62)',
        position: 'relative'
      }}>
        {/* Kapat Butonu */}
        <button
          onClick={onClose}
          aria-label="Kapat"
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

        <h3 style={{
          textAlign: 'center',
          color: '#FFE699',
          fontSize: '22px',
          margin: '0 0 6px 0',
          letterSpacing: '1px'
        }}>
          ✦ KOZMİK PASAPORT ✦
        </h3>
        <p style={{
          textAlign: 'center',
          color: '#94a3b8',
          fontSize: '13px',
          margin: '0 0 25px 0'
        }}>
          Ruhsal yolculuğunu mühürle, inanç evrimini takip et.
        </p>

        {/* Sekmeler (Google vs Anonim) */}
        <div style={{
          display: 'flex',
          backgroundColor: '#0a0912',
          border: '1px solid #2d2645',
          borderRadius: '8px',
          padding: '4px',
          marginBottom: '25px'
        }}>
          <button
            type="button"
            onClick={() => { setTab('google'); setError(null); }}
            style={{
              flex: 1,
              padding: '10px 6px',
              backgroundColor: tab === 'google' ? '#1f1a33' : 'transparent',
              border: tab === 'google' ? '1px solid #D4AF37' : 'none',
              borderRadius: '6px',
              color: tab === 'google' ? '#FFE699' : '#9ca3af',
              fontSize: '12px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            Google ile Giriş
          </button>
          <button
            type="button"
            onClick={() => { setTab('anonymous'); setError(null); }}
            style={{
              flex: 1,
              padding: '10px 6px',
              backgroundColor: tab === 'anonymous' ? '#1f1a33' : 'transparent',
              border: tab === 'anonymous' ? '1px solid #D4AF37' : 'none',
              borderRadius: '6px',
              color: tab === 'anonymous' ? '#FFE699' : '#9ca3af',
              fontSize: '12px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            Anonim Mahlas
          </button>
        </div>

        {error && (
          <div style={{
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid #ef4444',
            borderRadius: '6px',
            padding: '10px',
            color: '#fca5a5',
            fontSize: '12px',
            marginBottom: '18px',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        {/* 1. GOOGLE ILE GIRIS SEKMESI */}
        {tab === 'google' ? (
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: '1.6', marginBottom: '20px' }}>
              Şifre hatırlama derdi olmadan tek tıkla Kozmos hesabını bağla ve tüm test sonuçlarını güvenceye al.
            </p>

            {/* Resmi Google Identity Services Butonu */}
            <div
              ref={googleBtnRef}
              style={{
                display: googleClientId ? 'flex' : 'none',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '44px',
                opacity: isLoading ? 0.6 : 1,
                pointerEvents: isLoading ? 'none' : 'auto'
              }}
            />

            {isLoading && (
              <p style={{ fontSize: '12px', color: '#ead29c', marginTop: '12px' }}>
                Google oturumu doğrulanıyor...
              </p>
            )}

            {googleStatus === 'checking' && !googleClientId && (
              <p style={{ fontSize: '12px', color: '#94a3b8', margin: '12px 0 0 0' }}>
                Google bağlantısı hazırlanıyor...
              </p>
            )}

            {googleStatus === 'error' && (
              <p style={{ fontSize: '12px', color: '#fca5a5', marginTop: '12px', lineHeight: 1.5 }}>
                Google giriş servisi yüklenemedi. Reklam engelleyici açıksa kapatıp tekrar deneyebilir veya Anonim Mahlas ile devam edebilirsin.
              </p>
            )}

            {googleStatus === 'unconfigured' && !googleClientId && (
              <div style={{
                backgroundColor: 'rgba(214, 180, 108, 0.08)',
                border: '1px solid rgba(214, 180, 108, 0.3)',
                borderRadius: '8px',
                padding: '12px',
                fontSize: '12px',
                color: '#cbd5e1',
                lineHeight: 1.55
              }}>
                Google OAuth istemci kimliği (`GOOGLE_CLIENT_ID`) henüz sunucu ortam değişkenlerine eklenmemiş. Eklenir eklenmez Google ile giriş butonu burada otomatik aktifleşir.
              </div>
            )}
          </div>
        ) : (
          /* 2. ANONIM MAHLAS SEKMESI */
          <form onSubmit={handleAnonymousAuth}>
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#9ca3af', marginBottom: '6px' }}>
                Kozmik Mahlas (Kullanıcı Adı)
              </label>
              <input
                type="text"
                placeholder="örn: yolcu482"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#0a0912',
                  border: '1px solid #3d3558',
                  borderRadius: '6px',
                  color: '#f8fafc',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
            </div>

            <div style={{ marginBottom: '22px' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#9ca3af', marginBottom: '6px' }}>
                Şifre (en az 4 karakter)
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  minLength={4}
                  style={{
                    width: '100%',
                    padding: '12px 66px 12px 12px',
                    backgroundColor: '#0a0912',
                    border: '1px solid #3d3558',
                    borderRadius: '6px',
                    color: '#f8fafc',
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: '#9ca3af',
                    fontSize: '11.5px',
                    cursor: 'pointer'
                  }}
                >
                  {showPassword ? 'Gizle' : 'Göster'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '14px',
                backgroundColor: '#d6b46c',
                color: '#09080d',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 'bold',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                marginBottom: '14px'
              }}
            >
              {isLoading ? 'İşleniyor...' : (isRegister ? 'Anonim Pasaport Oluştur' : 'Giriş Yap')}
            </button>

            <div style={{ textAlign: 'center', fontSize: '12px', color: '#9ca3af' }}>
              {isRegister ? 'Zaten pasaportun var mı? ' : 'Henüz pasaportun yok mu? '}
              <button
                type="button"
                onClick={() => { setIsRegister(!isRegister); setError(null); }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#FFE699',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}
              >
                {isRegister ? 'Giriş Yap' : 'Kayıt Ol'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
