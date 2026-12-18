'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { getApiUrl, getWebSocketUrl } from '../lib/api';
import { playCosmicChime, playTone } from '../lib/audio';
import { ChatMessageItem } from '../lib/types';
import { PartialPartnerProfile, PartialProfileCard } from './PartialProfileCard';

export interface FriendItem {
  friendship_id: number;
  username: string;
  archetype: string;
  compatibility: number;
  is_ai_friend: boolean;
  dm_session_id: string | null;
  dm_room_secret: string | null;
  last_message?: string | null;
  last_message_time?: string | null;
}

export interface PendingFriendRequest {
  friendship_id: number;
  username: string;
  archetype: string;
  compatibility: number;
  created_at: string;
}

interface FriendsModalProps {
  currentUsername: string;
  soundEnabled: boolean;
  initialFocusDmSessionId?: string | null;
  onClose: () => void;
  onPendingCountChange?: (count: number) => void;
}

export const FriendsModal: React.FC<FriendsModalProps> = ({
  currentUsername,
  soundEnabled,
  initialFocusDmSessionId,
  onClose,
  onPendingCountChange,
}) => {
  const [tab, setTab] = useState<'friends' | 'requests'>('friends');
  const [loading, setLoading] = useState(true);
  const [friends, setFriends] = useState<FriendItem[]>([]);
  const [incoming, setIncoming] = useState<PendingFriendRequest[]>([]);
  const [outgoing, setOutgoing] = useState<PendingFriendRequest[]>([]);
  const [statusMsg, setStatusMsg] = useState('');

  // Seçili arkadaş DM sohbeti
  const [activeFriend, setActiveFriend] = useState<FriendItem | null>(null);
  const [dmMessages, setDmMessages] = useState<ChatMessageItem[]>([]);
  const [dmInput, setDmInput] = useState('');
  const [dmSending, setDmSending] = useState(false);
  const [dmSpamWarning, setDmSpamWarning] = useState('');
  const [dmSpamCooldown, setDmSpamCooldown] = useState(0);

  // Kısmi profil önizleme
  const [viewedProfile, setViewedProfile] = useState<PartialPartnerProfile | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const myClientIdRef = useRef<string>(`dmcid_${Math.random().toString(36).slice(2, 10)}`);

  const loadFriendsData = useCallback(async () => {
    if (!currentUsername) return;
    setLoading(true);
    try {
      const res = await fetch(
        `${getApiUrl()}/api/friends/list?username=${encodeURIComponent(currentUsername)}`,
        { cache: 'no-store' }
      );
      if (res.ok) {
        const data = await res.json();
        const fList: FriendItem[] = Array.isArray(data.friends) ? data.friends : [];
        const incList: PendingFriendRequest[] = Array.isArray(data.incoming_requests) ? data.incoming_requests : [];
        const outList: PendingFriendRequest[] = Array.isArray(data.outgoing_requests) ? data.outgoing_requests : [];
        setFriends(fList);
        setIncoming(incList);
        setOutgoing(outList);
        if (onPendingCountChange) onPendingCountChange(incList.length);

        if (initialFocusDmSessionId) {
          const found = fList.find((f) => f.dm_session_id === initialFocusDmSessionId);
          if (found) setActiveFriend(found);
        } else if (incList.length > 0 && fList.length === 0) {
          setTab('requests');
        }
      }
    } catch {
      setStatusMsg('Arkadaş listesi şu an yüklenemedi. Birkaç saniye sonra tekrar dene.');
    } finally {
      setLoading(false);
    }
  }, [currentUsername, initialFocusDmSessionId, onPendingCountChange]);

  useEffect(() => {
    loadFriendsData();
  }, [loadFriendsData]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (viewedProfile) {
          setViewedProfile(null);
        } else if (activeFriend) {
          setActiveFriend(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, activeFriend, viewedProfile]);

  useEffect(() => {
    if (dmSpamCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setDmSpamCooldown((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setDmSpamWarning('');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [dmSpamCooldown]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [dmMessages]);

  // Seçili arkadaşın DM geçmişini yükle ve canlı WebSocket bağlantısı kur
  useEffect(() => {
    if (!activeFriend?.dm_session_id) return;
    const sid = activeFriend.dm_session_id;
    const secret = activeFriend.dm_room_secret || '';
    let cancelled = false;
    let ws: WebSocket | null = null;
    let pollTimer: NodeJS.Timeout | null = null;

    const normalizeIncoming = (m: ChatMessageItem): ChatMessageItem => {
      if (m.sender === 'system') return m;
      const isMine =
        (m.sender_name || '').trim().toLowerCase() === currentUsername.trim().toLowerCase() ||
        (m.sender === 'user' && m.sender_name === 'Sen');
      return {
        ...m,
        sender: isMine ? 'user' : 'partner',
        sender_name: isMine ? 'Sen' : activeFriend.username,
      };
    };

    const fetchHistory = async () => {
      try {
        const res = await fetch(`${getApiUrl()}/api/chat/messages/${sid}`, {
          headers: secret ? { 'X-Room-Token': secret } : {},
          cache: 'no-store',
        });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (Array.isArray(data.messages)) {
          setDmMessages((data.messages as ChatMessageItem[]).map(normalizeIncoming));
        }
      } catch {}
    };

    fetchHistory();

    try {
      const tokenQuery = secret ? `?room_token=${encodeURIComponent(secret)}` : '';
      ws = new WebSocket(getWebSocketUrl(`/ws/chat/${sid}${tokenQuery}`));
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'message') {
            const isFromOther =
              Boolean(data.sender_client_id) && data.sender_client_id !== myClientIdRef.current;
            const normalized: ChatMessageItem =
              data.sender === 'system'
                ? data
                : isFromOther || data.sender === 'partner'
                ? { ...data, sender: 'partner', sender_name: activeFriend.username }
                : { ...data, sender: 'user', sender_name: 'Sen' };

            setDmMessages((prev) => {
              if (prev.some((x) => String(x.id) === String(normalized.id))) return prev;
              if (normalized.sender === 'user') {
                const optIdx = prev.findIndex(
                  (x) =>
                    x.sender === 'user' &&
                    String(x.id).startsWith('dmopt-') &&
                    x.text.trim() === String(normalized.text || '').trim()
                );
                if (optIdx !== -1) {
                  const next = [...prev];
                  next[optIdx] = { ...next[optIdx], id: normalized.id };
                  return next;
                }
              }
              return [...prev, normalized];
            });
            if (normalized.sender === 'partner') {
              playTone(500, 'sine', 0.25, soundEnabled);
            }
          } else if (data.type === 'spam_warning') {
            const sec = Math.max(2, Number(data.retry_after || 5));
            setDmSpamWarning(String(data.message || `Spam koruması: ${sec} saniye bekle.`));
            setDmSpamCooldown(sec);
            setDmMessages((prev) => {
              const revIdx = [...prev].reverse().findIndex((m) => String(m.id).startsWith('dmopt-'));
              if (revIdx === -1) return prev;
              const actualIdx = prev.length - 1 - revIdx;
              return prev.filter((_, i) => i !== actualIdx);
            });
          }
        } catch {}
      };

      ws.onerror = () => {
        pollTimer = setInterval(fetchHistory, 3500);
      };
    } catch {
      pollTimer = setInterval(fetchHistory, 3500);
    }

    return () => {
      cancelled = true;
      if (ws) ws.close();
      wsRef.current = null;
      if (pollTimer) clearInterval(pollTimer);
    };
  }, [activeFriend, currentUsername, soundEnabled]);

  const handleSendDm = async () => {
    const clean = dmInput.trim();
    if (!clean || dmSending || dmSpamCooldown > 0 || !activeFriend?.dm_session_id) return;

    setDmSending(true);
    setDmInput('');
    setDmSpamWarning('');
    playTone(520, 'triangle', 0.2, soundEnabled);

    const optId = `dmopt-${Date.now()}`;
    setDmMessages((prev) => [
      ...prev,
      {
        id: optId,
        sender: 'user',
        sender_name: 'Sen',
        text: clean,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);

    try {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            action: 'message',
            session_id: activeFriend.dm_session_id,
            sender: 'user',
            sender_name: currentUsername,
            sender_client_id: myClientIdRef.current,
            text: clean,
          })
        );
      } else {
        const res = await fetch(`${getApiUrl()}/api/chat/send`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(activeFriend.dm_room_secret ? { 'X-Room-Token': activeFriend.dm_room_secret } : {}),
          },
          body: JSON.stringify({
            session_id: activeFriend.dm_session_id,
            sender_name: currentUsername,
            sender_client_id: myClientIdRef.current,
            text: clean,
          }),
        });
        const data = await res.json().catch(() => null);
        if (res.status === 429) {
          const sec = Math.max(2, Number(res.headers.get('Retry-After') || 5));
          setDmSpamWarning(String(data?.detail || 'Spam koruması aktif.'));
          setDmSpamCooldown(sec);
          setDmMessages((prev) => prev.filter((m) => m.id !== optId));
        } else if (res.ok && data?.reply) {
          setDmMessages((prev) => {
            if (prev.some((m) => String(m.id) === String(data.reply.id))) return prev;
            return [...prev, { ...data.reply, sender: 'partner', sender_name: activeFriend.username }];
          });
        }
      }
    } catch {
      // sessiz geç
    } finally {
      setDmSending(false);
    }
  };

  const handleRespondRequest = async (friendshipId: number, action: 'accept' | 'decline') => {
    try {
      const res = await fetch(`${getApiUrl()}/api/friends/respond/${friendshipId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: currentUsername, action }),
      });
      if (res.ok) {
        if (action === 'accept') {
          playCosmicChime(soundEnabled);
          setStatusMsg('Arkadaşlık isteği kabul edildi! Artık istediğin zaman sohbet edebilirsiniz.');
        } else {
          playTone(300, 'sine', 0.16, soundEnabled);
          setStatusMsg('İstek reddedildi.');
        }
        await loadFriendsData();
      }
    } catch {
      setStatusMsg('İşlem tamamlanamadı, tekrar dene.');
    }
  };

  const handleRemoveFriend = async (friend: FriendItem) => {
    try {
      const res = await fetch(
        `${getApiUrl()}/api/friends/${friend.friendship_id}?username=${encodeURIComponent(currentUsername)}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        if (activeFriend?.friendship_id === friend.friendship_id) setActiveFriend(null);
        playTone(260, 'sine', 0.16, soundEnabled);
        await loadFriendsData();
      }
    } catch {}
  };

  const handleOpenFriendProfile = async (friend: FriendItem) => {
    try {
      const res = await fetch(
        `${getApiUrl()}/api/friends/profile/${encodeURIComponent(friend.username)}?viewer_username=${encodeURIComponent(currentUsername)}`
      );
      if (res.ok) {
        const prof = await res.json();
        setViewedProfile(prof);
        playTone(540, 'sine', 0.16, soundEnabled);
        return;
      }
    } catch {}
    setViewedProfile({
      username: friend.username,
      archetype: friend.archetype,
      compatibility: friend.compatibility,
      is_ai_companion: friend.is_ai_friend,
    });
  };

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(6, 5, 10, 0.9)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 99999,
          padding: '14px',
          boxSizing: 'border-box',
        }}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          data-lenis-prevent=""
          style={{
            width: '100%',
            maxWidth: '640px',
            maxHeight: '90vh',
            overflowY: 'auto',
            backgroundColor: '#0e0c16',
            border: '1px solid rgba(214, 180, 108, 0.44)',
            borderRadius: '16px',
            padding: '22px 18px',
            boxShadow: '0 26px 68px rgba(0, 0, 0, 0.92)',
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

          {activeFriend ? (
            /* KALICI ARKADAŞ SOHBETİ (DM) EKRANI */
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '8px',
                  borderBottom: '1px solid rgba(255,255,255,0.08)',
                  paddingBottom: '12px',
                  paddingRight: '26px',
                  marginBottom: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFriend(null);
                      loadFriendsData();
                    }}
                    style={{
                      padding: '6px 10px',
                      borderRadius: '8px',
                      border: '1px solid rgba(255,255,255,0.14)',
                      backgroundColor: '#161322',
                      color: '#cbd5e1',
                      fontSize: '12px',
                      cursor: 'pointer',
                    }}
                  >
                    ← Liste
                  </button>
                  <div>
                    <div style={{ fontSize: '10px', color: '#d6b46c', letterSpacing: '1px', textTransform: 'uppercase' }}>
                      Arkadaş Sohbeti · Uyum %{activeFriend.compatibility}
                    </div>
                    <h4 className="kozmo-serif" style={{ margin: '2px 0 0 0', color: '#FFE699', fontSize: '18px' }}>
                      @{activeFriend.username}
                    </h4>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenFriendProfile(activeFriend)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: '1px solid rgba(214, 180, 108, 0.42)',
                    backgroundColor: 'rgba(214, 180, 108, 0.12)',
                    color: '#FFE699',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Profili Gör
                </button>
              </div>

              <div
                ref={scrollRef}
                style={{
                  backgroundColor: '#09080f',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '10px',
                  height: '320px',
                  overflowY: 'auto',
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  marginBottom: '12px',
                }}
              >
                {dmMessages.length === 0 ? (
                  <div style={{ textAlign: 'center', color: '#94a3b8', fontSize: '12.5px', margin: 'auto', fontStyle: 'italic' }}>
                    İlk mesajı göndererek @{activeFriend.username} ile sohbete başla.
                  </div>
                ) : (
                  dmMessages.map((msg) => (
                    <div
                      key={msg.id}
                      style={{
                        alignSelf:
                          msg.sender === 'user' ? 'flex-end' : msg.sender === 'system' ? 'center' : 'flex-start',
                        maxWidth: '82%',
                      }}
                    >
                      {msg.sender === 'system' ? (
                        <span
                          style={{
                            color: '#d6b46c',
                            fontSize: '11.5px',
                            fontStyle: 'italic',
                            display: 'block',
                            textAlign: 'center',
                            padding: '5px 12px',
                            backgroundColor: 'rgba(214, 180, 108, 0.08)',
                            border: '1px dashed rgba(214, 180, 108, 0.3)',
                            borderRadius: '12px',
                          }}
                        >
                          {msg.text}
                        </span>
                      ) : (
                        <div
                          style={{
                            backgroundColor: msg.sender === 'user' ? '#1f1c2b' : '#151320',
                            border: `1px solid ${msg.sender === 'user' ? 'rgba(214, 180, 108, 0.65)' : '#302a46'}`,
                            borderRadius: '10px',
                            padding: '8px 12px',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', fontSize: '10px', color: '#71717a', marginBottom: '3px' }}>
                            <span style={{ color: msg.sender === 'user' ? '#FFE699' : '#cbd5e1', fontWeight: 600 }}>
                              {msg.sender === 'user' ? 'Sen' : `@${activeFriend.username}`}
                            </span>
                            <span>{msg.time}</span>
                          </div>
                          <p style={{ margin: 0, fontSize: '13px', color: '#f1f5f9', lineHeight: 1.45, wordBreak: 'break-word' }}>
                            {msg.text}
                          </p>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {dmSpamWarning && (
                <div
                  style={{
                    marginBottom: '10px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(245, 158, 11, 0.12)',
                    border: '1px solid rgba(245, 158, 11, 0.42)',
                    color: '#fde68a',
                    fontSize: '12px',
                  }}
                >
                  {dmSpamWarning}
                </div>
              )}

              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  maxLength={500}
                  disabled={dmSpamCooldown > 0}
                  value={dmInput}
                  onChange={(e) => setDmInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendDm();
                  }}
                  placeholder={
                    dmSpamCooldown > 0
                      ? `Spam koruması (${dmSpamCooldown} sn bekle)...`
                      : `@${activeFriend.username} kişisine mesaj yaz...`
                  }
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: '10px 13px',
                    backgroundColor: '#09080f',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: '8px',
                    color: '#f2efe9',
                    fontSize: '13px',
                  }}
                />
                <button
                  type="button"
                  disabled={dmSending || dmSpamCooldown > 0}
                  onClick={handleSendDm}
                  style={{
                    padding: '0 16px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: dmSpamCooldown > 0 ? '#5c4e2e' : '#d6b46c',
                    color: '#09080d',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: dmSending || dmSpamCooldown > 0 ? 'not-allowed' : 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {dmSpamCooldown > 0 ? `Bekle (${dmSpamCooldown}s)` : 'Gönder'}
                </button>
              </div>
            </div>
          ) : (
            /* ARKADAŞ LİSTESİ & İSTEKLER EKRANI */
            <div>
              <div style={{ textAlign: 'center', marginBottom: '14px', paddingRight: '20px' }}>
                <span style={{ fontSize: '10.5px', color: '#d6b46c', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 700 }}>
                  KOZMOS ARKADAŞ AĞI · @{currentUsername}
                </span>
                <h3 className="kozmo-serif" style={{ color: '#FFE699', fontSize: '22px', margin: '5px 0 4px 0', fontWeight: 500 }}>
                  Arkadaşlarım & Özel Sohbetler
                </h3>
                <p style={{ color: '#94a3b8', fontSize: '12px', margin: 0, lineHeight: 1.5 }}>
                  Anonimliği bozup arkadaş olduğun yolcularla istediğin zaman gelip buradan konuşabilirsin.
                </p>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '6px',
                  marginBottom: '14px',
                  backgroundColor: '#13101d',
                  padding: '4px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setTab('friends')}
                  style={{
                    padding: '8px 10px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: tab === 'friends' ? '#d6b46c' : 'transparent',
                    color: tab === 'friends' ? '#09080d' : '#cbd5e1',
                    fontWeight: tab === 'friends' ? 700 : 500,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                  }}
                >
                  Arkadaşlarım ({friends.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('requests')}
                  style={{
                    padding: '8px 10px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: tab === 'requests' ? '#d6b46c' : 'transparent',
                    color: tab === 'requests' ? '#09080d' : '#cbd5e1',
                    fontWeight: tab === 'requests' ? 700 : 500,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                  }}
                >
                  İstekler ({incoming.length + outgoing.length})
                </button>
              </div>

              {statusMsg && (
                <div
                  style={{
                    marginBottom: '12px',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(214, 180, 108, 0.1)',
                    border: '1px solid rgba(214, 180, 108, 0.32)',
                    color: '#ead29c',
                    fontSize: '12px',
                  }}
                >
                  {statusMsg}
                </div>
              )}

              {loading ? (
                <div style={{ textAlign: 'center', padding: '32px 12px', color: '#94a3b8', fontSize: '13px' }}>
                  Arkadaş listen yükleniyor...
                </div>
              ) : tab === 'friends' ? (
                friends.length === 0 ? (
                  <div
                    style={{
                      textAlign: 'center',
                      padding: '28px 16px',
                      border: '1px dashed rgba(214, 180, 108, 0.25)',
                      borderRadius: '12px',
                      color: '#94a3b8',
                      fontSize: '12.5px',
                      lineHeight: 1.6,
                    }}
                  >
                    Henüz arkadaş listende kimse yok. Test sonucundan anonim ağa katılıp biriyle anonimliği bozduğunda direkt arkadaşlık isteği atabilirsin.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {friends.map((f) => (
                      <div
                        key={f.friendship_id}
                        style={{
                          backgroundColor: '#14111f',
                          border: '1px solid rgba(214, 180, 108, 0.26)',
                          borderRadius: '12px',
                          padding: '12px 14px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '10px',
                        }}
                      >
                        <div style={{ minWidth: 0, flex: '1 1 200px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <strong className="kozmo-serif" style={{ color: '#FFE699', fontSize: '16px' }}>
                              @{f.username}
                            </strong>
                            <span style={{ fontSize: '10.5px', color: '#d6b46c' }}>
                              {f.archetype} · %{f.compatibility}
                            </span>
                          </div>
                          {f.last_message && (
                            <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {f.last_message} {f.last_message_time ? `· ${f.last_message_time}` : ''}
                            </div>
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveFriend(f);
                              playTone(520, 'sine', 0.16, soundEnabled);
                            }}
                            style={{
                              padding: '7px 13px',
                              borderRadius: '8px',
                              border: 'none',
                              backgroundColor: '#d6b46c',
                              color: '#09080d',
                              fontWeight: 700,
                              fontSize: '12px',
                              cursor: 'pointer',
                            }}
                          >
                            Sohbet Et
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenFriendProfile(f)}
                            style={{
                              padding: '7px 11px',
                              borderRadius: '8px',
                              border: '1px solid rgba(214, 180, 108, 0.35)',
                              backgroundColor: 'transparent',
                              color: '#ead29c',
                              fontSize: '11.5px',
                              cursor: 'pointer',
                            }}
                          >
                            Profil
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveFriend(f)}
                            style={{
                              padding: '7px 9px',
                              borderRadius: '8px',
                              border: '1px solid rgba(244, 63, 94, 0.3)',
                              backgroundColor: 'transparent',
                              color: '#fda4af',
                              fontSize: '11px',
                              cursor: 'pointer',
                            }}
                          >
                            Sil
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <div style={{ fontSize: '11px', color: '#d6b46c', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, marginBottom: '8px' }}>
                      Gelen İstekler ({incoming.length})
                    </div>
                    {incoming.length === 0 ? (
                      <div style={{ fontSize: '12px', color: '#64748b', padding: '12px', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '10px' }}>
                        Bekleyen gelen arkadaşlık isteğin yok.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {incoming.map((req) => (
                          <div
                            key={req.friendship_id}
                            style={{
                              backgroundColor: '#151221',
                              border: '1px solid rgba(214, 180, 108, 0.35)',
                              borderRadius: '10px',
                              padding: '11px 13px',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              gap: '8px',
                            }}
                          >
                            <div>
                              <strong style={{ color: '#FFE699', fontSize: '14px' }}>@{req.username}</strong>
                              <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                                {req.archetype} · Uyum %{req.compatibility}
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button
                                type="button"
                                onClick={() => handleRespondRequest(req.friendship_id, 'accept')}
                                style={{
                                  padding: '7px 13px',
                                  borderRadius: '7px',
                                  border: 'none',
                                  backgroundColor: '#d6b46c',
                                  color: '#09080d',
                                  fontWeight: 700,
                                  fontSize: '11.5px',
                                  cursor: 'pointer',
                                }}
                              >
                                Kabul Et
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRespondRequest(req.friendship_id, 'decline')}
                                style={{
                                  padding: '7px 11px',
                                  borderRadius: '7px',
                                  border: '1px solid rgba(244, 63, 94, 0.35)',
                                  backgroundColor: 'transparent',
                                  color: '#fda4af',
                                  fontSize: '11.5px',
                                  cursor: 'pointer',
                                }}
                              >
                                Reddet
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, marginBottom: '8px' }}>
                      Gönderilen İstekler ({outgoing.length})
                    </div>
                    {outgoing.length === 0 ? (
                      <div style={{ fontSize: '12px', color: '#64748b', padding: '12px', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '10px' }}>
                        Bekleyen gönderilmiş isteğin yok.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {outgoing.map((req) => (
                          <div
                            key={req.friendship_id}
                            style={{
                              backgroundColor: '#12101a',
                              border: '1px solid rgba(255,255,255,0.08)',
                              borderRadius: '10px',
                              padding: '10px 13px',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                          >
                            <div>
                              <strong style={{ color: '#e2e8f0', fontSize: '13.5px' }}>@{req.username}</strong>
                              <span style={{ fontSize: '11px', color: '#94a3b8', marginLeft: '8px' }}>Onay bekleniyor</span>
                            </div>
                            <span style={{ fontSize: '11px', color: '#64748b' }}>{req.created_at}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {viewedProfile && (
        <PartialProfileCard
          profile={viewedProfile}
          onClose={() => setViewedProfile(null)}
        />
      )}
    </>
  );
};
