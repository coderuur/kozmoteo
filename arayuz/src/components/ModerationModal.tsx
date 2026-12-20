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

interface AuditUserSummary {
  id: number;
  username: string;
  archetype: string;
  auth_provider: string;
  has_password: boolean;
  is_banned: boolean;
  ban_reason: string;
  created_at: string;
  total_tests: number;
  reports_count: number;
  alerts_count: number;
}

interface AuditUserDetail {
  user: AuditUserSummary & { friends_count: number };
  recent_tests: {
    id: number;
    test_type: string;
    archetype: string;
    belief_name: string;
    similarity_percentage: number;
    created_at: string;
  }[];
  reports: {
    id: number;
    reason: string;
    details: string;
    status: string;
    created_at: string;
  }[];
  safety_alerts: {
    id: number;
    category: string;
    room_type: string;
    offending_message: string;
    status: string;
    created_at: string;
  }[];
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

function localizeModerationError(status: number, rawDetail?: unknown, context: 'inbox' | 'users' | 'detail' = 'inbox'): string {
  const detail = typeof rawDetail === 'string' ? rawDetail.trim() : '';
  const lower = detail.toLowerCase();

  if (status === 404 || lower === 'not found') {
    if (context === 'users') {
      return 'Hesap listesi servisi sunucuda yeni güncelleniyor olabilir. Birkaç saniye bekleyip sağ üstten Yenile butonuna bas.';
    }
    if (context === 'detail') {
      return 'Aradığın kullanıcı hesabı sistemde bulunamadı.';
    }
    return 'İstenen moderasyon kaydı veya servisi bulunamadı. Birkaç saniye sonra yeniden dene.';
  }
  if (status === 401) {
    return detail || 'Oturum süren dolmuş. Lütfen çıkış yapıp yetkili hesapla tekrar giriş yap.';
  }
  if (status === 403) {
    return detail || 'Bu moderasyon alanına erişim yetkin bulunmuyor.';
  }
  if (status === 429) {
    return 'Çok fazla istek gönderildi. Lütfen birkaç saniye bekleyip tekrar dene.';
  }
  if (status >= 500) {
    return 'Sunucuda geçici bir hata oluştu. Birkaç saniye sonra Yenile butonunu dene.';
  }
  if (!detail || lower === 'internal server error' || lower === 'bad gateway' || lower === 'service unavailable') {
    return 'İşlem tamamlanamadı. Lütfen birkaç saniye sonra tekrar dene.';
  }
  return detail;
}

export const ModerationModal: React.FC<ModerationModalProps> = ({
  token,
  soundEnabled,
  onClose,
  onOpenCountChange,
  onRelogin,
}) => {
  const [tab, setTab] = useState<'alerts' | 'reports' | 'users' | 'bans'>('reports');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [needsRelogin, setNeedsRelogin] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [alerts, setAlerts] = useState<SafetyAlertItem[]>([]);
  const [bans, setBans] = useState<BannedHandleItem[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const [manualBanHandle, setManualBanHandle] = useState('');
  const [manualBanReason, setManualBanReason] = useState('');

  // Hesap Yönetimi / Kontrolü durumları
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState<'all' | 'active' | 'banned' | 'flagged'>('all');
  const [usersList, setUsersList] = useState<AuditUserSummary[]>([]);
  const [totalUsersCount, setTotalUsersCount] = useState(0);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selectedUserDetail, setSelectedUserDetail] = useState<AuditUserDetail | null>(null);
  const [loadingUserDetail, setLoadingUserDetail] = useState(false);
  const [customDetailBanReason, setCustomDetailBanReason] = useState('');

  const stampNow = () => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  };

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
        setErrorMsg(localizeModerationError(res.status, data?.detail, 'inbox'));
        return;
      }
      setNeedsRelogin(false);
      const nextReports: ModerationReport[] = Array.isArray(data?.reports) ? data.reports : [];
      const nextAlerts: SafetyAlertItem[] = Array.isArray(data?.safety_alerts) ? data.safety_alerts : [];
      const nextBans: BannedHandleItem[] = Array.isArray(data?.banned_handles) ? data.banned_handles : [];
      setReports(nextReports);
      setAlerts(nextAlerts);
      setBans(nextBans);
      if (typeof data?.total_users === 'number') {
        setTotalUsersCount(data.total_users);
      }
      setLastUpdated(stampNow());
      if (onOpenCountChange) {
        onOpenCountChange(Number(data?.open_count || 0));
      }
      if (nextAlerts.some((a) => a.status === 'open')) {
        setTab('alerts');
      }
    } catch {
      setErrorMsg('Sunucuya bağlanılamadı. İnternet bağlantını kontrol edip Yenile butonuna bas.');
    } finally {
      setLoading(false);
    }
  }, [token, onOpenCountChange]);

  const loadUsers = useCallback(async (queryText = '') => {
    setLoadingUsers(true);
    setErrorMsg('');
    try {
      const qs = queryText.trim() ? `?q=${encodeURIComponent(queryText.trim())}` : '';
      const res = await fetch(`${getApiUrl()}/api/moderation/users${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setNeedsRelogin(res.status === 401 || res.status === 403);
        setErrorMsg(localizeModerationError(res.status, data?.detail, 'users'));
        return;
      }
      setNeedsRelogin(false);
      setUsersList(Array.isArray(data?.users) ? data.users : []);
      if (typeof data?.total_users === 'number') {
        setTotalUsersCount(data.total_users);
      }
      setLastUpdated(stampNow());
    } catch {
      setErrorMsg('Hesap listesi alınırken sunucuya bağlanılamadı.');
    } finally {
      setLoadingUsers(false);
    }
  }, [token]);

  const inspectUser = async (username: string) => {
    const clean = username.trim().replace(/^@+/, '').toLowerCase();
    if (!clean) return;
    setLoadingUserDetail(true);
    setErrorMsg('');
    setCustomDetailBanReason('');
    try {
      const res = await fetch(`${getApiUrl()}/api/moderation/users/${encodeURIComponent(clean)}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setErrorMsg(localizeModerationError(res.status, data?.detail, 'detail'));
        return;
      }
      setSelectedUserDetail(data as AuditUserDetail);
      playTone(520, 'sine', 0.14, soundEnabled);
    } catch {
      setErrorMsg('Hesap detayı alınırken sunucuya bağlanılamadı.');
    } finally {
      setLoadingUserDetail(false);
    }
  };

  useEffect(() => {
    loadInbox();
  }, [loadInbox]);

  useEffect(() => {
    if (tab === 'users') {
      loadUsers(userSearch);
    }
  }, [tab, loadUsers]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleRefreshAll = async () => {
    setFeedback('');
    playTone(480, 'sine', 0.1, soundEnabled);
    await loadInbox();
    if (tab === 'users') {
      await loadUsers(userSearch);
    }
  };

  const handleBan = async (handle: string, reason: string) => {
    const clean = handle.trim().replace(/^@/, '');
    if (!clean) return;
    setFeedback('');
    setErrorMsg('');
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
        setFeedback(`@${clean} hesabı yasaklandı ve tüm erişimi kapatıldı.`);
        setManualBanHandle('');
        setManualBanReason('');
        setCustomDetailBanReason('');
        await loadInbox();
      } else {
        setErrorMsg(localizeModerationError(res.status, data?.detail, 'inbox'));
      }
    } catch {
      setErrorMsg('Yasaklama işlemi sırasında sunucuya ulaşılamadı.');
    }
  };

  const handleUnban = async (handle: string) => {
    setFeedback('');
    setErrorMsg('');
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
        setFeedback(`@${handle} hesabı üzerindeki yasak kaldırıldı.`);
        await loadInbox();
      } else {
        const data = await res.json().catch(() => null);
        setErrorMsg(localizeModerationError(res.status, data?.detail, 'inbox'));
      }
    } catch {
      setErrorMsg('Yasak kaldırma sırasında sunucuya ulaşılamadı.');
    }
  };

  const handleResolve = async (kind: 'report' | 'alert', id: number) => {
    setErrorMsg('');
    try {
      const res = await fetch(`${getApiUrl()}/api/moderation/resolve/${kind}/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        playTone(520, 'sine', 0.14, soundEnabled);
        setFeedback(kind === 'alert' ? `#${id} güvenlik kaydı incelendi olarak kapatıldı.` : `#${id} şikayet kaydı kapatıldı.`);
        await loadInbox();
      }
    } catch {
      setErrorMsg('Kayıt güncellenirken sunucuya ulaşılamadı.');
    }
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
      setFeedback(`#${alert.id} güvenlik kaydı yetkili mercilere başvuru formatında panoya kopyalandı.`);
      playTone(600, 'sine', 0.16, soundEnabled);
    });
  };

  const openAlertsCount = alerts.filter((a) => a.status === 'open').length;
  const openReportsCount = reports.filter((r) => r.status === 'open').length;

  const filteredUsers = usersList.filter((u) => {
    if (userFilter === 'active') return !u.is_banned;
    if (userFilter === 'banned') return u.is_banned;
    if (userFilter === 'flagged') return u.reports_count > 0 || u.alerts_count > 0;
    return true;
  });

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(5, 5, 9, 0.92)',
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
        style={{
          width: '100%',
          maxWidth: '820px',
          maxHeight: '92dvh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          backgroundColor: '#0c0b12',
          border: '1px solid rgba(214, 180, 108, 0.34)',
          borderRadius: '16px',
          boxShadow: '0 32px 80px rgba(0, 0, 0, 0.96)',
          position: 'relative',
          boxSizing: 'border-box',
        }}
      >
        {/* ÜST YÖNETİM KONSOLU BAŞLIK ŞERİDİ */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            background: 'linear-gradient(180deg, #14121f 0%, #0e0c16 100%)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              aria-hidden="true"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: 'rgba(214, 180, 108, 0.12)',
                border: '1px solid rgba(214, 180, 108, 0.38)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 3L4 6.5V11.8C4 16.7 7.4 20.9 12 22C16.6 20.9 20 16.7 20 11.8V6.5L12 3Z"
                  stroke="#ead29c"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path d="M9 12L11 14L15.5 9.5" stroke="#d6b46c" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h3 className="kozmo-serif" style={{ color: '#f8f5ee', fontSize: '19px', margin: 0, fontWeight: 600 }}>
                  Moderasyon & Güvenlik Konsolu
                </h3>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '999px',
                    backgroundColor: 'rgba(34, 197, 94, 0.14)',
                    border: '1px solid rgba(34, 197, 94, 0.32)',
                    color: '#86efac',
                    letterSpacing: '0.4px',
                  }}
                >
                  ● Canlı
                </span>
              </div>
              <p style={{ color: '#94a3b8', fontSize: '11.5px', margin: '2px 0 0 0' }}>
                Normal sohbetler gizli ve kayıtsızdır · Yalnızca şikayetler, kritik ihlaller ve hesap durumu yönetilir
                {lastUpdated ? ` · Son yenileme ${lastUpdated}` : ''}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={handleRefreshAll}
              disabled={loading || loadingUsers}
              style={{
                padding: '6px 11px',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                backgroundColor: 'rgba(255, 255, 255, 0.04)',
                color: '#e2e8f0',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: loading || loadingUsers ? 'wait' : 'pointer',
              }}
            >
              ↻ Yenile
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                color: '#cbd5e1',
                fontSize: '16px',
                cursor: 'pointer',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* KAYDIRILABİLİR KONSOL GÖVDESİ */}
        <div
          data-lenis-prevent=""
          style={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            padding: '16px 20px 20px',
            boxSizing: 'border-box',
          }}
        >
          {/* CANLI ÖZET KARTLARI (KPI) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: '8px',
              marginBottom: '14px',
            }}
          >
            <div
              onClick={() => {
                setErrorMsg('');
                setTab('users');
              }}
              style={{
                backgroundColor: '#13111d',
                border: tab === 'users' ? '1px solid rgba(214, 180, 108, 0.5)' : '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '10px',
                padding: '10px 12px',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: '10.5px', color: '#94a3b8' }}>Kayıtlı Hesap</div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#f8f5ee', marginTop: '2px' }}>{totalUsersCount}</div>
            </div>
            <div
              onClick={() => {
                setErrorMsg('');
                setTab('alerts');
              }}
              style={{
                backgroundColor: openAlertsCount > 0 ? 'rgba(225, 29, 72, 0.12)' : '#13111d',
                border:
                  tab === 'alerts'
                    ? '1px solid rgba(244, 63, 94, 0.6)'
                    : openAlertsCount > 0
                    ? '1px solid rgba(244, 63, 94, 0.35)'
                    : '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '10px',
                padding: '10px 12px',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: '10.5px', color: openAlertsCount > 0 ? '#fda4af' : '#94a3b8' }}>Kritik İhlal</div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: openAlertsCount > 0 ? '#fb7185' : '#86efac', marginTop: '2px' }}>
                {openAlertsCount}
              </div>
            </div>
            <div
              onClick={() => {
                setErrorMsg('');
                setTab('reports');
              }}
              style={{
                backgroundColor: '#13111d',
                border: tab === 'reports' ? '1px solid rgba(214, 180, 108, 0.5)' : '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '10px',
                padding: '10px 12px',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: '10.5px', color: '#94a3b8' }}>Açık Şikayet</div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: openReportsCount > 0 ? '#FFE699' : '#e2e8f0', marginTop: '2px' }}>
                {openReportsCount}
              </div>
            </div>
            <div
              onClick={() => {
                setErrorMsg('');
                setTab('bans');
              }}
              style={{
                backgroundColor: '#13111d',
                border: tab === 'bans' ? '1px solid rgba(214, 180, 108, 0.5)' : '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '10px',
                padding: '10px 12px',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: '10.5px', color: '#94a3b8' }}>Yasaklı Hesap</div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: bans.length > 0 ? '#fda4af' : '#e2e8f0', marginTop: '2px' }}>
                {bans.length}
              </div>
            </div>
          </div>

          {/* SEKMELER */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: '6px',
              marginBottom: '14px',
              backgroundColor: '#13111d',
              padding: '4px',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
                setTab('alerts');
              }}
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
              onClick={() => {
                setErrorMsg('');
                setTab('reports');
              }}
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
              onClick={() => {
                setErrorMsg('');
                setTab('users');
              }}
              style={{
                padding: '8px 6px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: tab === 'users' ? '#d6b46c' : 'transparent',
                color: tab === 'users' ? '#09080d' : '#cbd5e1',
                fontWeight: tab === 'users' ? 700 : 500,
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              Hesap Yönetimi
            </button>
            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
                setTab('bans');
              }}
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
              Yasaklılar ({bans.length})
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
                backgroundColor: 'rgba(244, 63, 94, 0.12)',
                border: '1px solid rgba(244, 63, 94, 0.36)',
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
                  Oturumu Yenile · Tekrar Giriş Yap
                </button>
              )}
            </div>
          )}

          {loading ? (
            <div style={{ textAlign: 'center', padding: '36px 0', color: '#ead29c', fontSize: '13px' }}>
              Moderasyon verileri yükleniyor...
            </div>
          ) : tab === 'alerts' ? (
            /* OTOMATİK KRİTİK GÜVENLİK İHLALLERİ */
            alerts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 16px', color: '#94a3b8', fontSize: '13px', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '12px' }}>
                Otomatik güvenlik taramasına takılan herhangi bir kritik tehlike kaydı yok.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {alerts.map((a) => {
                  const ctx = parseMessagesJson(a.context_messages);
                  return (
                    <div
                      key={a.id}
                      style={{
                        backgroundColor: '#14111e',
                        border: a.status === 'open' ? '1px solid rgba(244, 63, 94, 0.52)' : '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '11px',
                        padding: '13px',
                        opacity: a.status === 'resolved' ? 0.65 : 1,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: '#fda4af' }}>
                          {CATEGORY_LABELS[a.category] || a.category}
                        </span>
                        <span style={{ fontSize: '10.5px', color: '#94a3b8' }}>
                          #{a.id} · {a.room_type} · {a.created_at}
                        </span>
                      </div>
                      <div style={{ fontSize: '12.5px', color: '#f2efe9', marginBottom: '6px' }}>
                        Şüpheli: <strong style={{ color: '#FFE699' }}>@{a.sender_handle}</strong>
                      </div>
                      <div
                        style={{
                          padding: '8px 10px',
                          borderRadius: '8px',
                          backgroundColor: 'rgba(225, 29, 72, 0.14)',
                          border: '1px solid rgba(244, 63, 94, 0.3)',
                          color: '#ffe4e6',
                          fontSize: '12.5px',
                          marginBottom: '8px',
                        }}
                      >
                        &ldquo;{a.offending_message}&rdquo;
                      </div>
                      {ctx.length > 0 && (
                        <div style={{ fontSize: '11.5px', color: '#cbd5e1', backgroundColor: '#0b0a12', borderRadius: '8px', padding: '8px 10px', marginBottom: '10px' }}>
                          <div style={{ fontSize: '10px', color: '#94a3b8', marginBottom: '4px', textTransform: 'uppercase' }}>
                            Yakalanan Sohbet Bağlamı
                          </div>
                          {ctx.map((m, idx) => (
                            <div key={idx} style={{ marginBottom: '2px' }}>
                              <strong style={{ color: '#d6b46c' }}>{m.name || m.sender_name || m.sender || 'Anonim'}:</strong> {m.text}
                            </div>
                          ))}
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => handleBan(a.sender_handle, CATEGORY_LABELS[a.category] || 'Kritik güvenlik ihlali')}
                          style={{ padding: '7px 12px', borderRadius: '7px', border: 'none', backgroundColor: '#e11d48', color: '#fff', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer' }}
                        >
                          Hesabı Yasakla
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyLegalReport(a)}
                          style={{ padding: '7px 12px', borderRadius: '7px', border: '1px solid rgba(214, 180, 108, 0.45)', backgroundColor: 'rgba(214, 180, 108, 0.12)', color: '#FFE699', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer' }}
                        >
                          Yasal Başvuru Özeti Kopyala
                        </button>
                        {a.status === 'open' && (
                          <button
                            type="button"
                            onClick={() => handleResolve('alert', a.id)}
                            style={{ padding: '7px 11px', borderRadius: '7px', border: '1px solid rgba(255,255,255,0.14)', backgroundColor: 'transparent', color: '#cbd5e1', fontSize: '11.5px', cursor: 'pointer' }}
                          >
                            İncelendi Olarak Kapat
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : tab === 'reports' ? (
            /* KULLANICI ŞİKAYETLERİ */
            reports.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 16px', color: '#94a3b8', fontSize: '13px', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '12px' }}>
                Henüz gelen kullanıcı şikayeti bulunmuyor.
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
                        border: rep.status === 'open' ? '1px solid rgba(214, 180, 108, 0.35)' : '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '11px',
                        padding: '13px',
                        opacity: rep.status === 'resolved' ? 0.65 : 1,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                        <strong style={{ color: '#FFE699', fontSize: '13.5px' }}>
                          Şikayet Edilen: {rep.reported_partner_name}
                        </strong>
                        <span style={{ fontSize: '10.5px', color: '#94a3b8' }}>
                          #{rep.id} · {rep.reason} · {rep.created_at}
                        </span>
                      </div>
                      {rep.details && (
                        <p style={{ margin: '0 0 8px 0', fontSize: '12.5px', color: '#cbd5e1', lineHeight: 1.5 }}>
                          Not: &ldquo;{rep.details}&rdquo;
                        </p>
                      )}
                      {ev.length > 0 && (
                        <div style={{ fontSize: '11.5px', color: '#cbd5e1', backgroundColor: '#0b0a12', borderRadius: '8px', padding: '8px 10px', marginBottom: '10px' }}>
                          <div style={{ fontSize: '10px', color: '#94a3b8', marginBottom: '4px', textTransform: 'uppercase' }}>
                            Şikayet Anı Son Mesajlar
                          </div>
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
                          Kullanıcıyı Yasakla
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTab('users');
                            inspectUser(rep.reported_partner_name);
                          }}
                          style={{ padding: '7px 11px', borderRadius: '7px', border: '1px solid rgba(214, 180, 108, 0.38)', backgroundColor: 'rgba(214, 180, 108, 0.1)', color: '#FFE699', fontSize: '11.5px', cursor: 'pointer' }}
                        >
                          Hesabı İncele
                        </button>
                        {rep.status === 'open' && (
                          <button
                            type="button"
                            onClick={() => handleResolve('report', rep.id)}
                            style={{ padding: '7px 11px', borderRadius: '7px', border: '1px solid rgba(255,255,255,0.14)', backgroundColor: 'transparent', color: '#cbd5e1', fontSize: '11.5px', cursor: 'pointer' }}
                          >
                            Yasaklamadan Kapat
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : tab === 'users' ? (
            /* HESAP YÖNETİMİ & DENETİM */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSelectedUserDetail(null);
                    loadUsers(userSearch);
                  }}
                  style={{ display: 'flex', gap: '6px', flex: '1 1 280px' }}
                >
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Kullanıcı adı ara (ör. yolcu31)..."
                    style={{
                      flex: 1,
                      minWidth: 0,
                      padding: '8px 12px',
                      backgroundColor: '#09080f',
                      border: '1px solid rgba(255,255,255,0.14)',
                      borderRadius: '8px',
                      color: '#f2efe9',
                      fontSize: '12.5px',
                    }}
                  />
                  <button
                    type="submit"
                    style={{
                      padding: '8px 15px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: '#d6b46c',
                      color: '#09080d',
                      fontWeight: 700,
                      fontSize: '12px',
                      cursor: 'pointer',
                    }}
                  >
                    Ara
                  </button>
                  {userSearch && (
                    <button
                      type="button"
                      onClick={() => {
                        setUserSearch('');
                        setSelectedUserDetail(null);
                        loadUsers('');
                      }}
                      style={{
                        padding: '8px 11px',
                        borderRadius: '8px',
                        border: '1px solid rgba(255,255,255,0.14)',
                        backgroundColor: 'transparent',
                        color: '#cbd5e1',
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      Temizle
                    </button>
                  )}
                </form>

                {/* Hızlı Filtre Hapları */}
                <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                  {(
                    [
                      { id: 'all', label: 'Tümü' },
                      { id: 'active', label: 'Aktif' },
                      { id: 'banned', label: 'Yasaklı' },
                      { id: 'flagged', label: 'Uyarı Alan' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setUserFilter(f.id)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '999px',
                        border: userFilter === f.id ? '1px solid #d6b46c' : '1px solid rgba(255,255,255,0.12)',
                        backgroundColor: userFilter === f.id ? 'rgba(214,180,108,0.18)' : 'transparent',
                        color: userFilter === f.id ? '#FFE699' : '#94a3b8',
                        fontSize: '11px',
                        fontWeight: userFilter === f.id ? 700 : 500,
                        cursor: 'pointer',
                      }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {loadingUserDetail ? (
                <div style={{ textAlign: 'center', padding: '26px', color: '#ead29c', fontSize: '13px' }}>
                  Hesap kayıtları inceleniyor...
                </div>
              ) : selectedUserDetail ? (
                <div
                  style={{
                    backgroundColor: '#13111d',
                    border: selectedUserDetail.user.is_banned
                      ? '1px solid rgba(244, 63, 94, 0.5)'
                      : '1px solid rgba(214, 180, 108, 0.36)',
                    borderRadius: '12px',
                    padding: '15px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '10px',
                          backgroundColor: 'rgba(214, 180, 108, 0.14)',
                          border: '1px solid rgba(214, 180, 108, 0.35)',
                          color: '#FFE699',
                          fontWeight: 700,
                          fontSize: '15px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          textTransform: 'uppercase',
                        }}
                      >
                        {selectedUserDetail.user.username.slice(0, 2)}
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <strong style={{ color: '#f8f5ee', fontSize: '15.5px' }}>
                            @{selectedUserDetail.user.username}
                          </strong>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: '999px',
                              backgroundColor: selectedUserDetail.user.is_banned
                                ? 'rgba(244, 63, 94, 0.2)'
                                : 'rgba(34, 197, 94, 0.16)',
                              color: selectedUserDetail.user.is_banned ? '#fda4af' : '#86efac',
                            }}
                          >
                            {selectedUserDetail.user.is_banned ? 'YASAKLI' : 'AKTİF'}
                          </span>
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '2px' }}>
                          {selectedUserDetail.user.archetype} ·{' '}
                          {selectedUserDetail.user.auth_provider === 'google' ? 'Google Hesabı' : 'Anonim Mahlas'} · Kayıt:{' '}
                          {selectedUserDetail.user.created_at}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedUserDetail(null)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '8px',
                        border: '1px solid rgba(255,255,255,0.16)',
                        backgroundColor: 'transparent',
                        color: '#cbd5e1',
                        fontSize: '11.5px',
                        cursor: 'pointer',
                      }}
                    >
                      ← Hesap Listesine Dön
                    </button>
                  </div>

                  {/* Özet Metrikler */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '7px' }}>
                    <div style={{ backgroundColor: '#0b0a12', borderRadius: '8px', padding: '8px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ fontSize: '10px', color: '#94a3b8' }}>Test</div>
                      <strong style={{ color: '#FFE699', fontSize: '14px' }}>{selectedUserDetail.user.total_tests}</strong>
                    </div>
                    <div style={{ backgroundColor: '#0b0a12', borderRadius: '8px', padding: '8px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ fontSize: '10px', color: '#94a3b8' }}>Arkadaş</div>
                      <strong style={{ color: '#e2e8f0', fontSize: '14px' }}>{selectedUserDetail.user.friends_count}</strong>
                    </div>
                    <div style={{ backgroundColor: '#0b0a12', borderRadius: '8px', padding: '8px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ fontSize: '10px', color: '#94a3b8' }}>Şikayet</div>
                      <strong style={{ color: selectedUserDetail.reports.length > 0 ? '#fda4af' : '#e2e8f0', fontSize: '14px' }}>
                        {selectedUserDetail.reports.length}
                      </strong>
                    </div>
                    <div style={{ backgroundColor: '#0b0a12', borderRadius: '8px', padding: '8px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ fontSize: '10px', color: '#94a3b8' }}>İhlal</div>
                      <strong style={{ color: selectedUserDetail.safety_alerts.length > 0 ? '#fb7185' : '#86efac', fontSize: '14px' }}>
                        {selectedUserDetail.safety_alerts.length}
                      </strong>
                    </div>
                  </div>

                  {selectedUserDetail.user.is_banned && selectedUserDetail.user.ban_reason && (
                    <div style={{ fontSize: '12px', color: '#fda4af', backgroundColor: 'rgba(244,63,94,0.1)', padding: '8px 10px', borderRadius: '7px' }}>
                      Yasaklama Sebebi: {selectedUserDetail.user.ban_reason}
                    </div>
                  )}

                  {selectedUserDetail.recent_tests.length > 0 && (
                    <div>
                      <div style={{ fontSize: '11px', color: '#d6b46c', fontWeight: 700, marginBottom: '5px' }}>
                        Son Test Kayıtları
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {selectedUserDetail.recent_tests.map((t) => (
                          <div
                            key={t.id}
                            style={{
                              fontSize: '11.5px',
                              color: '#cbd5e1',
                              backgroundColor: '#0b0a12',
                              padding: '6px 9px',
                              borderRadius: '6px',
                              display: 'flex',
                              justifyContent: 'space-between',
                              gap: '8px',
                            }}
                          >
                            <span>
                              <strong style={{ color: '#FFE699' }}>{t.archetype}</strong> · {t.belief_name} (%{t.similarity_percentage})
                            </span>
                            <span style={{ color: '#64748b', flexShrink: 0 }}>{t.created_at}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedUserDetail.safety_alerts.length > 0 && (
                    <div>
                      <div style={{ fontSize: '11px', color: '#fb7185', fontWeight: 700, marginBottom: '5px' }}>
                        Kritik Güvenlik İhlalleri
                      </div>
                      {selectedUserDetail.safety_alerts.map((a) => (
                        <div key={a.id} style={{ fontSize: '11.5px', color: '#ffe4e6', backgroundColor: 'rgba(225,29,72,0.14)', padding: '7px 9px', borderRadius: '6px', marginBottom: '4px' }}>
                          <strong>{CATEGORY_LABELS[a.category] || a.category}</strong> ({a.created_at}): &ldquo;{a.offending_message}&rdquo;
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedUserDetail.reports.length > 0 && (
                    <div>
                      <div style={{ fontSize: '11px', color: '#ead29c', fontWeight: 700, marginBottom: '5px' }}>
                        Hakkındaki Şikayetler
                      </div>
                      {selectedUserDetail.reports.map((r) => (
                        <div key={r.id} style={{ fontSize: '11.5px', color: '#cbd5e1', backgroundColor: '#0b0a12', padding: '7px 9px', borderRadius: '6px', marginBottom: '4px' }}>
                          <strong>{r.reason}</strong> ({r.status === 'open' ? 'Açık' : 'İncelendi'} · {r.created_at})
                          {r.details ? ` — ${r.details}` : ''}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Moderatör Aksiyon Çubuğu */}
                  {selectedUserDetail.user.username.toLowerCase() !== 'ugur' && (
                    <div
                      style={{
                        display: 'flex',
                        gap: '8px',
                        flexWrap: 'wrap',
                        paddingTop: '8px',
                        borderTop: '1px solid rgba(255,255,255,0.08)',
                      }}
                    >
                      {selectedUserDetail.user.is_banned ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await handleUnban(selectedUserDetail.user.username);
                            await inspectUser(selectedUserDetail.user.username);
                            loadUsers(userSearch);
                          }}
                          style={{
                            padding: '8px 14px',
                            borderRadius: '8px',
                            border: '1px solid rgba(111, 168, 148, 0.5)',
                            backgroundColor: 'rgba(111, 168, 148, 0.14)',
                            color: '#8ec5b2',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          Yasağı Kaldır
                        </button>
                      ) : (
                        <>
                          <input
                            type="text"
                            value={customDetailBanReason}
                            onChange={(e) => setCustomDetailBanReason(e.target.value)}
                            placeholder="Yasaklama sebebi (isteğe bağlı)..."
                            style={{
                              flex: '1 1 200px',
                              padding: '8px 10px',
                              backgroundColor: '#09080f',
                              border: '1px solid rgba(255,255,255,0.14)',
                              borderRadius: '8px',
                              color: '#f2efe9',
                              fontSize: '12px',
                            }}
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              await handleBan(
                                selectedUserDetail.user.username,
                                customDetailBanReason.trim() || 'Moderasyon hesap inceleme kararı'
                              );
                              await inspectUser(selectedUserDetail.user.username);
                              loadUsers(userSearch);
                            }}
                            style={{
                              padding: '8px 14px',
                              borderRadius: '8px',
                              border: 'none',
                              backgroundColor: '#e11d48',
                              color: '#fff',
                              fontSize: '12px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            Bu Hesabı Yasakla
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ) : loadingUsers ? (
                <div style={{ textAlign: 'center', padding: '26px', color: '#ead29c', fontSize: '13px' }}>
                  Kayıtlı hesaplar yükleniyor...
                </div>
              ) : filteredUsers.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px', color: '#94a3b8', fontSize: '12.5px', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '10px' }}>
                  Bu filtreye uyan kayıtlı kullanıcı bulunamadı.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {filteredUsers.map((u) => (
                    <div
                      key={u.id}
                      style={{
                        backgroundColor: '#13111d',
                        border: u.is_banned
                          ? '1px solid rgba(244, 63, 94, 0.35)'
                          : '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '10px',
                        padding: '10px 13px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '10px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '8px',
                            backgroundColor: u.is_banned ? 'rgba(244,63,94,0.14)' : 'rgba(214,180,108,0.12)',
                            border: u.is_banned ? '1px solid rgba(244,63,94,0.35)' : '1px solid rgba(214,180,108,0.28)',
                            color: u.is_banned ? '#fda4af' : '#FFE699',
                            fontSize: '12px',
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            textTransform: 'uppercase',
                            flexShrink: 0,
                          }}
                        >
                          {u.username.slice(0, 2)}
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
                            <strong style={{ color: '#f8f5ee', fontSize: '13.5px' }}>@{u.username}</strong>
                            <span
                              style={{
                                fontSize: '10px',
                                fontWeight: 700,
                                padding: '1px 7px',
                                borderRadius: '999px',
                                backgroundColor: u.is_banned ? 'rgba(244,63,94,0.2)' : 'rgba(34,197,94,0.14)',
                                color: u.is_banned ? '#fda4af' : '#86efac',
                              }}
                            >
                              {u.is_banned ? 'Yasaklı' : 'Aktif'}
                            </span>
                            {(u.reports_count > 0 || u.alerts_count > 0) && (
                              <span style={{ fontSize: '10px', color: '#fda4af', fontWeight: 600 }}>
                                ⚠ {u.reports_count} şikayet · {u.alerts_count} ihlal
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '2px' }}>
                            {u.archetype} · {u.total_tests} test · {u.created_at}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => inspectUser(u.username)}
                        style={{
                          padding: '7px 13px',
                          borderRadius: '8px',
                          border: '1px solid rgba(214, 180, 108, 0.42)',
                          backgroundColor: 'rgba(214, 180, 108, 0.12)',
                          color: '#FFE699',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Hesabı İncele
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* YASAKLI HESAPLAR & MANUEL YASAKLAMA */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ backgroundColor: '#13111d', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '11px', padding: '13px' }}>
                <div style={{ fontSize: '12px', color: '#ead29c', fontWeight: 700, marginBottom: '8px' }}>
                  Manuel Hesap Yasakla
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    value={manualBanHandle}
                    onChange={(e) => setManualBanHandle(e.target.value)}
                    placeholder="Kullanıcı adı (ör. yolcu31)"
                    style={{ flex: '1 1 150px', padding: '8px 10px', backgroundColor: '#09080f', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '8px', color: '#f2efe9', fontSize: '12px' }}
                  />
                  <input
                    type="text"
                    value={manualBanReason}
                    onChange={(e) => setManualBanReason(e.target.value)}
                    placeholder="Yasaklama sebebi (isteğe bağlı)"
                    style={{ flex: '1 1 180px', padding: '8px 10px', backgroundColor: '#09080f', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '8px', color: '#f2efe9', fontSize: '12px' }}
                  />
                  <button
                    type="button"
                    onClick={() => handleBan(manualBanHandle, manualBanReason)}
                    style={{ padding: '8px 15px', borderRadius: '8px', border: 'none', backgroundColor: '#e11d48', color: '#fff', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    Yasakla
                  </button>
                </div>
              </div>

              {bans.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px', color: '#94a3b8', fontSize: '12.5px', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '10px' }}>
                  Şu an yasaklı hesap bulunmuyor.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {bans.map((b) => (
                    <div
                      key={b.id}
                      style={{
                        backgroundColor: '#13111d',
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
                        <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '2px' }}>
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
                        Yasağı Kaldır
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
