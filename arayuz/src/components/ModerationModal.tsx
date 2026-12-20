'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { getApiUrl } from '../lib/api';
import { playTone } from '../lib/audio';

interface ModerationReport {
  id: number;
  session_id: string;
  reported_partner_name: string;
  reason: string;
  details: string;
  evidence_excerpt: string;
  status: string;
  created_at: string;
}

interface SafetyAlertItem {
  id: number;
  category: string;
  room_type: string;
  room_id: string;
  sender_handle: string;
  offending_message: string;
  context_messages: string;
  status: string;
  created_at: string;
}

interface BannedHandleItem {
  id: number;
  handle: string;
  reason: string;
  banned_by: string;
  created_at: string;
}

interface ModerationModalProps {
  token: string;
  soundEnabled: boolean;
  onClose: () => void;
  onOpenCountChange?: (count: number) => void;
  onRelogin?: () => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  cocuk_istismari: 'KRİTİK: Çocuk İstismarı / Pedofili Şüphesi',
  teror: 'KRİTİK: Terör / Şiddet Eylemi Şüphesi',
  agir_taciz_tehdit: 'KRİTİK: Ağır Taciz / Ölüm Tehdidi / Şantaj',
};

function parseMessagesJson(raw: string): { sender?: string; name?: string; sender_name?: string; text?: string }[] {
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const ModerationModal: React.FC<ModerationModalProps> = ({
  token,
  soundEnabled,
  onClose,
  onOpenCountChange,
  onRelogin,
}) => {
  const [tab, setTab] = useState<'alerts' | 'reports' | 'bans'>('reports');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [needsRelogin, setNeedsRelogin] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [alerts, setAlerts] = useState<SafetyAlertItem[]>([]);
  const [bans, setBans] = useState<BannedHandleItem[]>([]);

  const [manualBanHandle, setManualBanHandle] = useState('');
  const [manualBanReason, setManualBanReason] = useState('');

  const loadInbox = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${getApiUrl()}/api/moderation/inbox`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setNeedsRelogin(res.status === 401 || res.status === 403);
        setErrorMsg(String(data?.detail || 'Moderasyon paneline erişilemedi.'));
        return;
      }
      setNeedsRelogin(false);
      const nextReports: ModerationReport[] = Array.isArray(data?.reports) ? data.reports : [];
      const nextAlerts: SafetyAlertItem[] = Array.isArray(data?.safety_alerts) ? data.safety_alerts : [];
      const nextBans: BannedHandleItem[] = Array.isArray(data?.banned_handles) ? data.banned_handles : [];
      setReports(nextReports);
      setAlerts(nextAlerts);
      setBans(nextBans);
      if (onOpenCountChange) {
        onOpenCountChange(Number(data?.open_count || 0));
      }
      if (nextAlerts.some((a) => a.status === 'open')) {
        setTab('alerts');
      }
    } catch {
      setErrorMsg('Sunucuya bağlanılamadı.');
    } finally {
      setLoading(false);
    }
  }, [token, onOpenCountChange]);

  useEffect(() => {
    loadInbox();
  }, [loadInbox]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleBan = async (handle: string, reason: string) => {
    const clean = handle.trim().replace(/^@/, '');
    if (!clean) return;
    setFeedback('');
    try {
      const res = await fetch(`${getApiUrl()}/api/moderation/ban`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          target_handle: clean,
          reason: reason.trim() || 'Topluluk güvenliği ihlali',
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        playTone(320, 'triangle', 0.2, soundEnabled);
        setFeedback(`@${clean} başarıyla banlandı ve tüm erişimi kapatıldı.`);
        setManualBanHandle('');
        setManualBanReason('');
        await loadInbox();
      } else {
        setFeedback(String(data?.detail || 'Ban işlemi başarısız.'));
      }
    } catch {
      setFeedback('Sunucuya ulaşılamadı.');
    }
  };

  const handleUnban = async (handle: string) => {
    setFeedback('');
    try {
      const res = await fetch(`${getApiUrl()}/api/moderation/unban`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ target_handle: handle }),
      });
      if (res.ok) {
        playTone(540, 'sine', 0.16, soundEnabled);
        setFeedback(`@${handle} hesabı üzerindeki ban kaldırıldı.`);
        await loadInbox();
      }
    } catch {}
  };

  const handleResolve = async (kind: 'report' | 'alert', id: number) => {
    try {
      const res = await fetch(`${getApiUrl()}/api/moderation/resolve/${kind}/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        playTone(520, 'sine', 0.14, soundEnabled);
        await loadInbox();
      }
    } catch {}
  };

  const handleCopyLegalReport = (alert: SafetyAlertItem) => {
    const ctxLines = parseMessagesJson(alert.context_messages)
      .map((m) => `- ${m.name || m.sender_name || m.sender || 'Anonim'}: ${m.text || ''}`)
      .join('\n');
    const summary = [
      '=== KOZMOS ACİL GÜVENLİK KAYDI (YASAL BAŞVURU ÖZETİ) ===',
      `Kayıt No: #${alert.id}`,
      `Tarih: ${alert.created_at}`,
      `Kategori: ${CATEGORY_LABELS[alert.category] || alert.category}`,
      `Oda: ${alert.room_type} (${alert.room_id})`,
      `Şüpheli Mahlas: @${alert.sender_handle}`,
      `Engellenen Mesaj: ${alert.offending_message}`,
      '--- İlgili Sohbet Bağlamı ---',
      ctxLines || '(Önceki mesaj yok)',
    ].join('\n');
    navigator.clipboard?.writeText(summary).then(() => {
      setFeedback(`#${alert.id} güvenlik kaydı yetkili mercilere başvuru formatında kopyalandı.`);
      playTone(600, 'sine', 0.16, soundEnabled);
    });
  };

  const openAlertsCount = alerts.filter((a) => a.status === 'open').length;
  const openReportsCount = reports.filter((r) => r.status === 'open').length;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(6, 5, 10, 0.92)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 100010,
        padding: '14px',
        boxSizing: 'border-box',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent=""
        style={{
          width: '100%',
          maxWidth: '720px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: '#0e0c15',
          border: '1px solid rgba(244, 63, 94, 0.45)',
          borderRadius: '16px',
          padding: '22px 18px',
          boxShadow: '0 28px 70px rgba(0, 0, 0, 0.94)',
          position: 'relative',
          boxSizing: 'border-box',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Kapat"
          style={{
            position: 'absolute',
            top: '12px',
            right: '14px',
            background: 'transparent',
            border: 'none',
            color: '#94a3b8',
            fontSize: '20px',
            cursor: 'pointer',
            padding: '4px 8px',
          }}
        >
          ✕
        </button>

        <div style={{ textAlign: 'center', marginBottom: '14px', paddingRight: '20px' }}>
          <span style={{ fontSize: '10.5px', color: '#fda4af', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 700 }}>
            @UGUR MODERASYON & GÜVENLİK MERKEZİ
          </span>
          <h3 className="kozmo-serif" style={{ color: '#FFE699', fontSize: '22px', margin: '5px 0 4px 0', fontWeight: 500 }}>
            Şikayetler, Güvenlik İhlalleri & Ban Kontrolü
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '12px', margin: 0, lineHeight: 1.5 }}>
            Normal sohbetler gizli ve kayıtsızdır. Buraya yalnızca kullanıcı şikayetleri ile otomatik yakalanan ağır güvenlik ihlalleri düşer.
          </p>
        </div>

        {/* Sekmeler */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '6px',
            marginBottom: '14px',
            backgroundColor: '#14111e',
            padding: '4px',
            borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <button
            type="button"
            onClick={() => setTab('alerts')}
            style={{
              padding: '8px 6px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: tab === 'alerts' ? '#e11d48' : 'transparent',
              color: tab === 'alerts' ? '#fff' : '#fda4af',
              fontWeight: tab === 'alerts' ? 700 : 500,
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            Güvenlik ({openAlertsCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('reports')}
            style={{
              padding: '8px 6px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: tab === 'reports' ? '#d6b46c' : 'transparent',
              color: tab === 'reports' ? '#09080d' : '#cbd5e1',
              fontWeight: tab === 'reports' ? 700 : 500,
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            Şikayetler ({openReportsCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('bans')}
            style={{
              padding: '8px 6px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: tab === 'bans' ? '#d6b46c' : 'transparent',
              color: tab === 'bans' ? '#09080d' : '#cbd5e1',
              fontWeight: tab === 'bans' ? 700 : 500,
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            Banlılar ({bans.length})
          </button>
        </div>

        {feedback && (
          <div
            style={{
              marginBottom: '12px',
              padding: '9px 12px',
              borderRadius: '8px',
              backgroundColor: 'rgba(111, 168, 148, 0.14)',
              border: '1px solid rgba(111, 168, 148, 0.42)',
              color: '#d1fae5',
              fontSize: '12px',
            }}
          >
            {feedback}
          </div>
        )}

        {errorMsg && (
          <div
            style={{
              marginBottom: '12px',
              padding: '10px 12px',
              borderRadius: '8px',
              backgroundColor: 'rgba(244, 63, 94, 0.14)',
              border: '1px solid rgba(244, 63, 94, 0.4)',
              color: '#fda4af',
              fontSize: '12.5px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div>{errorMsg}</div>
            {needsRelogin && onRelogin && (
              <button
                type="button"
                onClick={onRelogin}
                style={{
                  alignSelf: 'flex-start',
                  padding: '7px 12px',
                  borderRadius: '7px',
                  border: 'none',
                  backgroundColor: '#d6b46c',
                  color: '#09080d',
                  fontWeight: 700,
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                Oturumu Yenile · @ugur ile Tekrar Giriş Yap
              </button>
            )}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '32px', color: '#94a3b8', fontSize: '13px' }}>
            Moderasyon kayıtları yükleniyor...
          </div>
        ) : tab === 'alerts' ? (
          alerts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '28px', color: '#94a3b8', fontSize: '13px', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '12px' }}>
              Otomatik güvenlik tarayıcısına takılan herhangi bir kritik tehlike kaydı yok.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {alerts.map((alert) => {
                const ctx = parseMessagesJson(alert.context_messages);
                return (
                  <div
                    key={alert.id}
                    style={{
                      backgroundColor: '#180e14',
                      border: `1px solid ${alert.status === 'open' ? 'rgba(244, 63, 94, 0.65)' : 'rgba(255,255,255,0.1)'}`,
                      borderRadius: '12px',
                      padding: '14px',
                      opacity: alert.status === 'resolved' ? 0.68 : 1,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                      <strong style={{ color: '#fda4af', fontSize: '12.5px' }}>
                        {CATEGORY_LABELS[alert.category] || alert.category}
                      </strong>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                        #{alert.id} · {alert.created_at}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#e2e8f0', marginBottom: '6px' }}>
                      Şüpheli: <strong style={{ color: '#FFE699' }}>@{alert.sender_handle}</strong> · Oda: {alert.room_type} ({alert.room_id})
                    </div>
                    <div
                      style={{
                        backgroundColor: 'rgba(244, 63, 94, 0.14)',
                        borderLeft: '3px solid #f43f5e',
                        padding: '8px 10px',
                        borderRadius: '0 8px 8px 0',
                        fontSize: '12.5px',
                        color: '#ffe4e6',
                        marginBottom: '8px',
                        wordBreak: 'break-word',
                      }}
                    >
                      {alert.offending_message}
                    </div>
                    {ctx.length > 0 && (
                      <div style={{ backgroundColor: '#0c0910', borderRadius: '8px', padding: '8px 10px', marginBottom: '10px', fontSize: '11.5px', color: '#cbd5e1' }}>
                        <div style={{ fontSize: '10px', color: '#94a3b8', marginBottom: '4px', textTransform: 'uppercase' }}>
                          Sohbet Bağlamı ({ctx.length} mesaj):
                        </div>
                        {ctx.map((m, idx) => (
                          <div key={idx} style={{ marginBottom: '2px' }}>
                            <strong style={{ color: '#ead29c' }}>{m.name || m.sender_name || m.sender}:</strong> {m.text}
                          </div>
                        ))}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => handleBan(alert.sender_handle, CATEGORY_LABELS[alert.category] || alert.category)}
                        style={{ padding: '7px 12px', borderRadius: '7px', border: 'none', backgroundColor: '#e11d48', color: '#fff', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        @{alert.sender_handle} Banla
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyLegalReport(alert)}
                        style={{ padding: '7px 12px', borderRadius: '7px', border: '1px solid rgba(214, 180, 108, 0.45)', backgroundColor: '#191422', color: '#FFE699', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer' }}
                      >
                        Yasal Başvuru Raporu Kopyala
                      </button>
                      {alert.status === 'open' && (
                        <button
                          type="button"
                          onClick={() => handleResolve('alert', alert.id)}
                          style={{ padding: '7px 11px', borderRadius: '7px', border: '1px solid rgba(255,255,255,0.14)', backgroundColor: 'transparent', color: '#cbd5e1', fontSize: '11.5px', cursor: 'pointer' }}
                        >
                          İncelendi İşaretle
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : tab === 'reports' ? (
          reports.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '28px', color: '#94a3b8', fontSize: '13px', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '12px' }}>
              Henüz gelen kullanıcı şikayeti yok.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {reports.map((rep) => {
                const ev = parseMessagesJson(rep.evidence_excerpt);
                return (
                  <div
                    key={rep.id}
                    style={{
                      backgroundColor: '#14111e',
                      border: `1px solid ${rep.status === 'open' ? 'rgba(214, 180, 108, 0.42)' : 'rgba(255,255,255,0.08)'}`,
                      borderRadius: '12px',
                      padding: '13px',
                      opacity: rep.status === 'resolved' ? 0.65 : 1,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                      <div>
                        <strong style={{ color: '#FFE699', fontSize: '14px' }}>@{rep.reported_partner_name}</strong>
                        <span style={{ marginLeft: '8px', fontSize: '11px', color: '#fda4af', textTransform: 'uppercase', fontWeight: 700 }}>
                          {rep.reason}
                        </span>
                      </div>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>{rep.created_at}</span>
                    </div>
                    {rep.details && (
                      <p style={{ margin: '0 0 8px 0', fontSize: '12.5px', color: '#e2e8f0' }}>
                        Açıklama: {rep.details}
                      </p>
                    )}
                    {ev.length > 0 && (
                      <div style={{ backgroundColor: '#0b0912', borderRadius: '8px', padding: '8px 10px', marginBottom: '10px', fontSize: '11.5px', color: '#cbd5e1' }}>
                        {ev.map((m, idx) => (
                          <div key={idx} style={{ marginBottom: '2px' }}>
                            <strong style={{ color: '#d6b46c' }}>{m.name || m.sender}:</strong> {m.text}
                          </div>
                        ))}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => handleBan(rep.reported_partner_name, `Şikayet: ${rep.reason}`)}
                        style={{ padding: '7px 13px', borderRadius: '7px', border: 'none', backgroundColor: '#e11d48', color: '#fff', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        Kullanıcıyı Banla
                      </button>
                      {rep.status === 'open' && (
                        <button
                          type="button"
                          onClick={() => handleResolve('report', rep.id)}
                          style={{ padding: '7px 11px', borderRadius: '7px', border: '1px solid rgba(255,255,255,0.14)', backgroundColor: 'transparent', color: '#cbd5e1', fontSize: '11.5px', cursor: 'pointer' }}
                        >
                          Banlamadan Kapat (İncelendi)
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          /* BANLI HESAPLAR & MANUEL BAN */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ backgroundColor: '#14111e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '11px', padding: '12px' }}>
              <div style={{ fontSize: '11.5px', color: '#ead29c', fontWeight: 600, marginBottom: '8px' }}>
                Manuel Kullanıcı Banla
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  value={manualBanHandle}
                  onChange={(e) => setManualBanHandle(e.target.value)}
                  placeholder="Kullanıcı adı (ör. yolcu31)"
                  style={{ flex: '1 1 150px', padding: '8px 10px', backgroundColor: '#09080f', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '7px', color: '#f2efe9', fontSize: '12px' }}
                />
                <input
                  type="text"
                  value={manualBanReason}
                  onChange={(e) => setManualBanReason(e.target.value)}
                  placeholder="Sebep (isteğe bağlı)"
                  style={{ flex: '1 1 180px', padding: '8px 10px', backgroundColor: '#09080f', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '7px', color: '#f2efe9', fontSize: '12px' }}
                />
                <button
                  type="button"
                  onClick={() => handleBan(manualBanHandle, manualBanReason)}
                  style={{ padding: '8px 14px', borderRadius: '7px', border: 'none', backgroundColor: '#e11d48', color: '#fff', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                >
                  Banla
                </button>
              </div>
            </div>

            {bans.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '22px', color: '#94a3b8', fontSize: '12.5px', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '10px' }}>
                Şu an banlı hesap yok.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {bans.map((b) => (
                  <div
                    key={b.id}
                    style={{
                      backgroundColor: '#14111e',
                      border: '1px solid rgba(244, 63, 94, 0.3)',
                      borderRadius: '10px',
                      padding: '10px 13px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '8px',
                    }}
                  >
                    <div>
                      <strong style={{ color: '#fda4af', fontSize: '13.5px' }}>@{b.handle}</strong>
                      <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>
                        {b.reason} · {b.created_at}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUnban(b.handle)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '7px',
                        border: '1px solid rgba(111, 168, 148, 0.45)',
                        backgroundColor: 'transparent',
                        color: '#8ec5b2',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Banı Kaldır
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
