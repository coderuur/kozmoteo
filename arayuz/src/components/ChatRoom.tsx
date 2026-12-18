import React, { useState, useEffect, useRef } from 'react';
import { MatchSessionData, ChatMessageItem } from '../lib/types';
import { getApiUrl, getWebSocketUrl } from '../lib/api';
import { playTone, playCosmicChime } from '../lib/audio';
import { PartialPartnerProfile, PartialProfileCard } from './PartialProfileCard';

interface ChatRoomProps {
  session: MatchSessionData;
  initialMessages: ChatMessageItem[];
  soundEnabled: boolean;
  currentUsername: string;
  onRevealSuccess?: () => void;
  onFindNewMatch?: (excludePartnerName?: string) => void;
  onLeaveChat?: () => void;
  onOpenFriendsModal?: (focusDmSessionId?: string | null) => void;
  onFriendsUpdated?: () => void;
}

type ReportReasonId = 'hakaret' | 'taciz' | 'spam' | 'uygunsuz' | 'diger';

const REPORT_REASONS: { id: ReportReasonId; label: string }[] = [
  { id: 'hakaret', label: 'Hakaret / Küfür' },
  { id: 'taciz', label: 'Taciz / Rahatsız Edici' },
  { id: 'spam', label: 'Spam / Reklam' },
  { id: 'uygunsuz', label: 'Uygunsuz İçerik' },
  { id: 'diger', label: 'Diğer' },
];

const ICEBREAKERS = [
  'Evren sence bir simülasyon mu, yoksa aşkın bir bilinç mi?',
  'Kader mi yoksa kendi seçimlerimiz mi hayatı yönlendirir?',
  'Ölüm son mu, yoksa kozmik bir dönüşüm mü?',
  'Ahlak evrensel bir gerçeklik midir, yoksa toplumsal icat mı?',
];

export const ChatRoom: React.FC<ChatRoomProps> = ({
  session,
  initialMessages,
  soundEnabled,
  currentUsername,
  onRevealSuccess,
  onFindNewMatch,
  onLeaveChat,
  onOpenFriendsModal,
  onFriendsUpdated,
}) => {
  const [messages, setMessages] = useState<ChatMessageItem[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isPartnerTyping, setIsPartnerTyping] = useState(false);
  const [revealRequested, setRevealRequested] = useState(false);
  const [incomingRevealRequest, setIncomingRevealRequest] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);

  // Anonimlik bozulduktan sonra kısmi profil & arkadaşlık isteği
  const [partnerProfile, setPartnerProfile] = useState<PartialPartnerProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [friendStatus, setFriendStatus] = useState<'none' | 'pending' | 'accepted'>('none');
  const [friendFeedback, setFriendFeedback] = useState('');
  const [friendDmSessionId, setFriendDmSessionId] = useState<string | null>(null);
  const [incomingFriendReq, setIncomingFriendReq] = useState<{ from: string; friendshipId: number } | null>(null);
  const [sendingFriendReq, setSendingFriendReq] = useState(false);

  // Sohbeti sonlandırma & yeni eşleşme
  const [isClosed, setIsClosed] = useState(false);
  const [closedBySelf, setClosedBySelf] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);

  // Şikayet et paneli
  const [showReportPanel, setShowReportPanel] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReasonId>('hakaret');
  const [reportDetails, setReportDetails] = useState('');
  const [isReporting, setIsReporting] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [reportFeedback, setReportFeedback] = useState('');

  // Spam koruması (istemci + sunucu senkron)
  const [spamWarning, setSpamWarning] = useState('');
  const [spamCooldown, setSpamCooldown] = useState(0);

  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const myClientIdRef = useRef<string>(`cid_${Math.random().toString(36).slice(2, 10)}`);
  const sentTimestampsRef = useRef<number[]>([]);
  const recentTextsRef = useRef<{ ts: number; text: string }[]>([]);

  // Yeni bir oturuma geçildiğinde chat durumunu sıfırla
  useEffect(() => {
    setMessages(initialMessages);
    setInput('');
    setIsSending(false);
    setIsPartnerTyping(false);
    setRevealRequested(false);
    setIncomingRevealRequest(false);
    setIsRevealed(false);
    setPartnerProfile(null);
    setFriendStatus('none');
    setFriendFeedback('');
    setFriendDmSessionId(null);
    setIncomingFriendReq(null);
    setIsClosed(false);
    setClosedBySelf(false);
    setIsClosing(false);
    setShowCloseConfirm(false);
    setShowReportPanel(false);
    setReportDetails('');
    setReportSubmitted(false);
    setReportFeedback('');
    setSpamWarning('');
    setSpamCooldown(0);
    sentTimestampsRef.current = [];
    recentTextsRef.current = [];
  }, [session.session_id, initialMessages]);

  // Spam geri sayım sayacı
  useEffect(() => {
    if (spamCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setSpamCooldown((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setSpamWarning('');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [spamCooldown]);

  const scrollToBottom = () => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isPartnerTyping]);

  useEffect(() => {
    const tokenQuery = session.room_token ? `?room_token=${encodeURIComponent(session.room_token)}` : '';
    const wsUrl = getWebSocketUrl(`/ws/chat/${session.session_id}${tokenQuery}`);
    let ws: WebSocket | null = null;
    let pollInterval: NodeJS.Timeout | null = null;

    try {
      ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'message') {
            const isFromOtherRealUser =
              data.sender === 'user' &&
              Boolean(data.sender_client_id) &&
              data.sender_client_id !== myClientIdRef.current;

            const normalizedMsg: ChatMessageItem = isFromOtherRealUser
              ? {
                  ...data,
                  sender: 'partner',
                  sender_name: session.partner_name || data.sender_name || 'Anonim Yolcu',
                }
              : data;

            if (normalizedMsg.sender === 'partner') {
              setIsPartnerTyping(false);
            }
            setMessages((prev) => {
              if (prev.some((m) => String(m.id) === String(normalizedMsg.id))) return prev;
              if (normalizedMsg.sender === 'user') {
                const optIdx = prev.findIndex(
                  (m) =>
                    m.sender === 'user' &&
                    String(m.id).startsWith('u-') &&
                    m.text.trim() === String(normalizedMsg.text || '').trim()
                );
                if (optIdx !== -1) {
                  const next = [...prev];
                  next[optIdx] = { ...next[optIdx], id: normalizedMsg.id };
                  return next;
                }
              }
              return [...prev, normalizedMsg];
            });
            if (normalizedMsg.sender === 'partner') {
              playTone(480, 'sine', 0.5, soundEnabled);
            }
          } else if (data.type === 'reveal_request') {
            if (data.requested_by && data.requested_by !== myClientIdRef.current) {
              setIncomingRevealRequest(true);
              playTone(620, 'sine', 0.35, soundEnabled);
            }
          } else if (data.type === 'reveal') {
            setIncomingRevealRequest(false);
            setIsRevealed(true);
            playCosmicChime(soundEnabled);
            if (onRevealSuccess) onRevealSuccess();
          } else if (data.type === 'friend_request') {
            if (
              data.from_username &&
              String(data.from_username).trim().toLowerCase() !== currentUsername.trim().toLowerCase()
            ) {
              setIncomingFriendReq({
                from: String(data.from_username),
                friendshipId: Number(data.friendship_id || 0),
              });
              playTone(640, 'sine', 0.3, soundEnabled);
              if (onFriendsUpdated) onFriendsUpdated();
            }
          } else if (data.type === 'closed') {
            setIsClosed(true);
            setIsPartnerTyping(false);
            setIncomingRevealRequest(false);
            setShowCloseConfirm(false);
            setClosedBySelf(data.closed_by === myClientIdRef.current);
            playTone(300, 'sine', 0.25, soundEnabled);
          } else if (data.type === 'spam_warning') {
            const sec = Math.max(2, Number(data.retry_after || 5));
            setSpamWarning(String(data.message || `Spam koruması: ${sec} saniye bekle.`));
            setSpamCooldown(sec);
            setIsPartnerTyping(false);
            // Sunucu tarafından reddedilen son iyimser (optimistic) mesajı geri al
            setMessages((prev) => {
              const lastOptIdx = [...prev].reverse().findIndex((m) => m.sender === 'user' && String(m.id).startsWith('u-'));
              if (lastOptIdx === -1) return prev;
              const actualIdx = prev.length - 1 - lastOptIdx;
              return prev.filter((_, i) => i !== actualIdx);
            });
            playTone(220, 'sawtooth', 0.16, soundEnabled);
          } else if (data.type === 'typing') {
            setIsPartnerTyping(true);
          }
        } catch (e) {
          console.error('Mesaj parse hatası:', e);
        }
      };

      ws.onerror = () => {
        pollInterval = setInterval(async () => {
          try {
            const res = await fetch(`${getApiUrl()}/api/chat/messages/${session.session_id}`, {
              headers: session.room_token ? { 'X-Room-Token': session.room_token } : {},
            });
            if (res.ok) {
              const data = await res.json();
              if (data.messages && data.messages.length > 0) {
                setMessages((prev) => {
                  const updated = [...prev];
                  for (const incoming of data.messages as ChatMessageItem[]) {
                    if (updated.some((m) => String(m.id) === String(incoming.id))) continue;
                    if (incoming.sender === 'user') {
                      const optIdx = updated.findIndex(
                        (m) =>
                          m.sender === 'user' &&
                          String(m.id).startsWith('u-') &&
                          m.text.trim() === String(incoming.text || '').trim()
                      );
                      if (optIdx !== -1) {
                        updated[optIdx] = { ...updated[optIdx], id: incoming.id };
                        continue;
                      }
                    }
                    updated.push(incoming);
                  }
                  return updated;
                });
              }
              if (data.is_closed) {
                setIsClosed(true);
                setIsPartnerTyping(false);
                setClosedBySelf(data.closed_by === myClientIdRef.current);
              }
              if (data.is_revealed) {
                setIncomingRevealRequest(false);
                setIsRevealed(true);
              } else if (data.reveal_requested_by && data.reveal_requested_by !== myClientIdRef.current) {
                setIncomingRevealRequest(true);
              }
            }
          } catch {
            // sessiz geç
          }
        }, 3000);
      };
    } catch (err) {
      console.error('WebSocket bağlantı hatası:', err);
    }

    return () => {
      if (ws) ws.close();
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [session.session_id, session.room_token, session.partner_name, soundEnabled, onRevealSuccess]);

  const checkClientSpamGuard = (cleanText: string): { ok: boolean; msg?: string; sec?: number } => {
    const now = Date.now();
    if (spamCooldown > 0) {
      return { ok: false, msg: `Spam koruması aktif. ${spamCooldown} saniye bekle.`, sec: spamCooldown };
    }
    if (/(.)\1{11,}/.test(cleanText)) {
      return { ok: false, msg: 'Aşırı tekrarlı karakter içeren spam mesaj gönderilemez.', sec: 2 };
    }

    const recentTs = sentTimestampsRef.current.filter((t) => now - t < 60000);
    sentTimestampsRef.current = recentTs;

    if (recentTs.length > 0 && now - recentTs[recentTs.length - 1] < 1100) {
      return { ok: false, msg: 'Çok hızlı mesaj gönderiyorsun. Lütfen 2 saniye bekle.', sec: 2 };
    }

    const last10s = recentTs.filter((t) => now - t < 10000);
    if (last10s.length >= 5) {
      return { ok: false, msg: 'Kısa sürede çok fazla mesaj gönderdin. 10 saniye bekle.', sec: 10 };
    }

    if (recentTs.length >= 18) {
      return { ok: false, msg: 'Sohbet akışını korumak için 12 saniye bekle.', sec: 12 };
    }

    const norm = cleanText.toLowerCase().replace(/\s+/g, ' ').trim();
    const recentTexts = recentTextsRef.current.filter((item) => now - item.ts < 20000);
    recentTextsRef.current = recentTexts;
    const sameCount = recentTexts.filter((item) => item.text === norm).length;
    if (norm && sameCount >= 2) {
      return { ok: false, msg: 'Aynı mesajı art arda tekrar gönderemezsin. 6 saniye bekle.', sec: 6 };
    }

    sentTimestampsRef.current = [...recentTs, now];
    recentTextsRef.current = [...recentTexts, { ts: now, text: norm }];
    return { ok: true };
  };

  const handleSendText = async (textToSend: string) => {
    const cleanText = textToSend.trim();
    if (!cleanText || isSending || isClosed) return;

    const guard = checkClientSpamGuard(cleanText);
    if (!guard.ok) {
      setSpamWarning(guard.msg || 'Spam koruması aktif.');
      if (guard.sec) setSpamCooldown(guard.sec);
      playTone(220, 'sawtooth', 0.14, soundEnabled);
      return;
    }

    setSpamWarning('');
    setIsSending(true);
    setInput('');
    playTone(520, 'triangle', 0.3, soundEnabled);

    const optId = `u-${Date.now()}`;
    const userMsg: ChatMessageItem = {
      id: optId,
      sender: 'user',
      sender_name: 'Sen',
      text: cleanText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!session.is_real_user) {
      setIsPartnerTyping(true);
    }

    try {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            action: 'message',
            session_id: session.session_id,
            sender: 'user',
            sender_name: 'Sen',
            sender_client_id: myClientIdRef.current,
            text: cleanText,
          })
        );
      } else {
        const res = await fetch(`${getApiUrl()}/api/chat/send`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(session.room_token ? { 'X-Room-Token': session.room_token } : {}),
          },
          body: JSON.stringify({
            session_id: session.session_id,
            sender_name: 'Sen',
            sender_client_id: myClientIdRef.current,
            text: cleanText,
          }),
        });
        const data = await res.json().catch(() => null);
        if (res.status === 429) {
          const retryHeader = Number(res.headers.get('Retry-After') || 6);
          setSpamWarning(String(data?.detail || 'Spam koruması: lütfen birkaç saniye bekle.'));
          setSpamCooldown(Math.max(2, retryHeader));
          setMessages((prev) => prev.filter((m) => m.id !== optId));
          setIsPartnerTyping(false);
          playTone(220, 'sawtooth', 0.16, soundEnabled);
          return;
        }
        if (res.status === 400 && String(data?.detail || '').toLowerCase().includes('sonlandır')) {
          setIsClosed(true);
          setMessages((prev) => prev.filter((m) => m.id !== optId));
          setIsPartnerTyping(false);
          return;
        }
        if (res.ok && data) {
          if (data.reply && typeof data.reply === 'object') {
            setIsPartnerTyping(false);
            setMessages((prev) => {
              if (prev.some((m) => String(m.id) === String(data.reply.id))) return prev;
              return [...prev, data.reply];
            });
          } else if (typeof data.reply === 'string' && data.reply.trim()) {
            setIsPartnerTyping(false);
            setMessages((prev) => [
              ...prev,
              {
                id: `p-${Date.now()}`,
                sender: 'partner',
                sender_name: session.partner_name || 'Anonim Yolcu',
                text: data.reply,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              },
            ]);
          }
        }
      }
    } catch (e) {
      console.error('Mesaj iletim hatası:', e);
    } finally {
      setIsSending(false);
      setTimeout(() => setIsPartnerTyping(false), 4000);
    }
  };

  const handleSend = () => handleSendText(input);

  const handleReveal = async () => {
    if (isClosed) return;
    setRevealRequested(true);
    playTone(600, 'sine', 0.6, soundEnabled);

    try {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            action: 'reveal',
            session_id: session.session_id,
            sender: 'user',
            sender_client_id: myClientIdRef.current,
          })
        );
      } else {
        const res = await fetch(`${getApiUrl()}/api/chat/reveal/${session.session_id}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(session.room_token ? { 'X-Room-Token': session.room_token } : {}),
          },
          body: JSON.stringify({
            session_id: session.session_id,
            sender: 'user',
            sender_client_id: myClientIdRef.current,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.status === 'revealed') {
            setIncomingRevealRequest(false);
            setIsRevealed(true);
            playCosmicChime(soundEnabled);
            if (onRevealSuccess) onRevealSuccess();
          }
        }
      }
    } catch (e) {
      console.error('Anonimlik kaldırma talebi iletilemedi:', e);
      setRevealRequested(false);
    }
  };

  const handleCloseChat = async (findNewImmediately: boolean) => {
    if (isClosing) return;
    setIsClosing(true);
    setShowCloseConfirm(false);
    playTone(300, 'sine', 0.25, soundEnabled);

    try {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            action: 'close',
            session_id: session.session_id,
            sender_client_id: myClientIdRef.current,
          })
        );
      } else {
        await fetch(`${getApiUrl()}/api/chat/close/${session.session_id}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(session.room_token ? { 'X-Room-Token': session.room_token } : {}),
          },
          body: JSON.stringify({
            sender_client_id: myClientIdRef.current,
          }),
        });
      }
    } catch {
      // Sunucu hatasında bile kullanıcıyı yerel olarak odadan çıkar
    } finally {
      setIsClosed(true);
      setClosedBySelf(true);
      setIsPartnerTyping(false);
      setIsClosing(false);
      if (findNewImmediately && onFindNewMatch) {
        onFindNewMatch(session.partner_name);
      }
    }
  };

  const handleSubmitReport = async () => {
    if (isReporting || reportSubmitted) return;
    setIsReporting(true);
    setReportFeedback('');
    try {
      const res = await fetch(`${getApiUrl()}/api/chat/report/${session.session_id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session.room_token ? { 'X-Room-Token': session.room_token } : {}),
        },
        body: JSON.stringify({
          reporter_client_id: myClientIdRef.current,
          reason: reportReason,
          details: reportDetails.trim(),
          close_chat: true,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        setReportSubmitted(true);
        setShowReportPanel(false);
        setIsClosed(true);
        setClosedBySelf(true);
        setIsPartnerTyping(false);
        setReportFeedback(
          String(data?.message || 'Şikayetin kaydedildi ve sohbet güvenli biçimde kapatıldı.')
        );
        playTone(360, 'triangle', 0.25, soundEnabled);
      } else {
        setReportFeedback(String(data?.detail || 'Şikayet iletilemedi, lütfen tekrar dene.'));
      }
    } catch {
      setReportFeedback('Şu an sunucuya ulaşılamadı. Sohbeti yine de kapatıp yeni eşleşme arayabilirsin.');
    } finally {
      setIsReporting(false);
    }
  };

  const handleViewPartnerProfile = async () => {
    if (!isRevealed || loadingProfile) return;
    setLoadingProfile(true);
    playTone(540, 'sine', 0.16, soundEnabled);
    try {
      const res = await fetch(
        `${getApiUrl()}/api/chat/partner-profile/${session.session_id}?viewer_username=${encodeURIComponent(currentUsername)}`,
        {
          headers: session.room_token ? { 'X-Room-Token': session.room_token } : {},
          cache: 'no-store',
        }
      );
      if (res.ok) {
        const data = await res.json();
        setPartnerProfile(data);
        setLoadingProfile(false);
        return;
      }
    } catch {}
    // Fallback kısmi profil (sunucu uyanıyorsa)
    setPartnerProfile({
      username: session.partner_name || 'Kozmik Yolcu',
      archetype: session.partner_archetype || 'KOZMİK YOLCU',
      compatibility: session.compatibility || session.similarity_percentage || 90,
      is_ai_companion: !session.is_real_user,
    });
    setLoadingProfile(false);
  };

  const handleSendFriendRequest = async () => {
    if (!isRevealed || sendingFriendReq || friendStatus !== 'none') return;
    setSendingFriendReq(true);
    setFriendFeedback('');
    try {
      const res = await fetch(`${getApiUrl()}/api/friends/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session.room_token ? { 'X-Room-Token': session.room_token } : {}),
        },
        body: JSON.stringify({
          requester_username: currentUsername,
          target_username: session.partner_name,
          session_id: session.session_id,
          archetype: session.partner_archetype || 'KOZMİK YOLCU',
          compatibility: session.compatibility || session.similarity_percentage || 90,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data) {
        const nextSt = data.status === 'accepted' ? 'accepted' : 'pending';
        setFriendStatus(nextSt);
        setFriendDmSessionId(data.dm_session_id || null);
        setFriendFeedback(String(data.message || 'Arkadaşlık isteği iletildi.'));
        if (nextSt === 'accepted') {
          playCosmicChime(soundEnabled);
        } else {
          playTone(580, 'triangle', 0.22, soundEnabled);
        }
        if (onFriendsUpdated) onFriendsUpdated();
      } else {
        setFriendFeedback(String(data?.detail || 'Arkadaşlık isteği şu an gönderilemedi.'));
      }
    } catch {
      setFriendFeedback('Sunucuya ulaşılamadı, birkaç saniye sonra tekrar dene.');
    } finally {
      setSendingFriendReq(false);
    }
  };

  const handleAcceptIncomingFriendReq = async () => {
    if (!incomingFriendReq || sendingFriendReq) return;
    setSendingFriendReq(true);
    try {
      const res = await fetch(`${getApiUrl()}/api/friends/respond/${incomingFriendReq.friendshipId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: currentUsername, action: 'accept' }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data) {
        setIncomingFriendReq(null);
        setFriendStatus('accepted');
        setFriendDmSessionId(data.dm_session_id || null);
        setFriendFeedback(`@${session.partner_name} ile artık arkadaşsınız! İstediğin zaman Arkadaşlar bölümünden konuşabilirsin.`);
        playCosmicChime(soundEnabled);
        if (onFriendsUpdated) onFriendsUpdated();
      }
    } catch {
      setFriendFeedback('İstek kabul edilirken hata oluştu.');
    } finally {
      setSendingFriendReq(false);
    }
  };

  return (
    <div
      style={{
        backgroundColor: '#16161c',
        border: '1px solid #D4AF37',
        borderRadius: '10px',
        padding: '18px',
        marginTop: '20px',
      }}
    >
      {/* Başlık, Eşleşme Bilgisi & Güvenlik / Sohbeti Bitir Aksiyonları */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '10px',
          borderBottom: '1px solid #2a2a30',
          paddingBottom: '12px',
          marginBottom: '14px',
        }}
      >
        <div>
          <span style={{ fontSize: '11px', color: '#9ca3af', letterSpacing: '1px', textTransform: 'uppercase' }}>
            {session.match_type === 'duo_date' ? 'Kozmik Flört Eşleşmesi' : 'Ruhsal Dostluk Ağı'}
          </span>
          <h3 style={{ margin: '4px 0 2px 0', color: '#D4AF37', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {isRevealed ? (
              <button
                type="button"
                onClick={handleViewPartnerProfile}
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  color: '#FFE699',
                  fontSize: '18px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  textUnderlineOffset: '3px',
                }}
              >
                @{session.partner_name}
              </button>
            ) : (
              '✦ Anonim Yolcu'
            )}
            {isRevealed && (
              <button
                type="button"
                onClick={handleViewPartnerProfile}
                style={{
                  padding: '3px 9px',
                  borderRadius: '999px',
                  border: '1px solid rgba(214, 180, 108, 0.45)',
                  backgroundColor: 'rgba(214, 180, 108, 0.12)',
                  color: '#ead29c',
                  fontSize: '10.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Profili Gör
              </button>
            )}
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '11.5px', color: isClosed ? '#f87171' : '#10b981', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  backgroundColor: isClosed ? '#f87171' : '#10b981',
                  borderRadius: '50%',
                  display: 'inline-block',
                }}
              />
              {isClosed ? 'Sohbet Sonlandırıldı' : 'Canlı Bağlantı'}
            </span>
            <span style={{ fontSize: '11px', color: '#6b7280' }}>
              · Uyum: %{session.compatibility || session.similarity_percentage || 90}
            </span>
          </div>
        </div>

        {/* Sağ Üst Aksiyon Butonları: Şikayet Et & Sohbeti Bitir */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          {!reportSubmitted && (
            <button
              type="button"
              onClick={() => {
                setShowReportPanel((prev) => !prev);
                setShowCloseConfirm(false);
              }}
              style={{
                padding: '6px 11px',
                borderRadius: '7px',
                border: '1px solid rgba(244, 63, 94, 0.42)',
                backgroundColor: showReportPanel ? 'rgba(244, 63, 94, 0.2)' : 'rgba(244, 63, 94, 0.08)',
                color: '#fda4af',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Şikayet Et
            </button>
          )}
          {!isClosed ? (
            <button
              type="button"
              disabled={isClosing}
              onClick={() => {
                setShowCloseConfirm((prev) => !prev);
                setShowReportPanel(false);
              }}
              style={{
                padding: '6px 11px',
                borderRadius: '7px',
                border: '1px solid rgba(214, 180, 108, 0.36)',
                backgroundColor: showCloseConfirm ? 'rgba(214, 180, 108, 0.16)' : '#1d1b26',
                color: '#ead29c',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Sohbeti Bitir
            </button>
          ) : (
            onFindNewMatch && (
              <button
                type="button"
                onClick={() => onFindNewMatch(session.partner_name)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '7px',
                  border: 'none',
                  backgroundColor: '#d6b46c',
                  color: '#09080d',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Yeni Kişi Ara
              </button>
            )
          )}
        </div>
      </div>

      {/* Sohbeti Kapatma Onay Paneli */}
      {showCloseConfirm && !isClosed && (
        <div
          style={{
            marginBottom: '12px',
            padding: '12px 14px',
            borderRadius: '9px',
            backgroundColor: '#12101a',
            border: '1px solid rgba(214, 180, 108, 0.38)',
          }}
        >
          <div style={{ fontSize: '12.5px', color: '#f2efe9', marginBottom: '10px', lineHeight: 1.45 }}>
            Bu kişiyle sohbeti kapatmak istiyor musun? Kapattığında hemen yeni biriyle eşleşebilirsin.
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {onFindNewMatch && (
              <button
                type="button"
                onClick={() => handleCloseChat(true)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '7px',
                  border: 'none',
                  backgroundColor: '#d6b46c',
                  color: '#09080d',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Kapat ve Yeni Kişiyle Eşleş
              </button>
            )}
            <button
              type="button"
              onClick={() => handleCloseChat(false)}
              style={{
                padding: '8px 13px',
                borderRadius: '7px',
                border: '1px solid rgba(244, 63, 94, 0.42)',
                backgroundColor: 'rgba(244, 63, 94, 0.1)',
                color: '#fda4af',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Sadece Sohbeti Kapat
            </button>
            <button
              type="button"
              onClick={() => setShowCloseConfirm(false)}
              style={{
                padding: '8px 12px',
                borderRadius: '7px',
                border: '1px solid rgba(255,255,255,0.12)',
                backgroundColor: 'transparent',
                color: '#9ca3af',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              Vazgeç
            </button>
          </div>
        </div>
      )}

      {/* Şikayet Et Paneli */}
      {showReportPanel && !reportSubmitted && (
        <div
          style={{
            marginBottom: '12px',
            padding: '14px',
            borderRadius: '10px',
            backgroundColor: '#150f15',
            border: '1px solid rgba(244, 63, 94, 0.45)',
          }}
        >
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#fda4af', marginBottom: '4px' }}>
            Bu Kullanıcıyı Şikayet Et
          </div>
          <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#cbd5e1', lineHeight: 1.45 }}>
            Kötü söz, taciz veya spam durumunda şikayetini ilet. Şikayet gönderildiğinde bu sohbet otomatik kapatılır ve bu kişiyle tekrar eşleşmezsin.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
            {REPORT_REASONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setReportReason(r.id)}
                style={{
                  padding: '6px 11px',
                  borderRadius: '999px',
                  border: reportReason === r.id ? '1px solid #fda4af' : '1px solid rgba(255,255,255,0.14)',
                  backgroundColor: reportReason === r.id ? 'rgba(244, 63, 94, 0.22)' : '#1a1520',
                  color: reportReason === r.id ? '#ffe4e6' : '#cbd5e1',
                  fontSize: '11.5px',
                  fontWeight: reportReason === r.id ? 700 : 500,
                  cursor: 'pointer',
                }}
              >
                {r.label}
              </button>
            ))}
          </div>

          <textarea
            rows={2}
            maxLength={360}
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            placeholder="İsteğe bağlı: Ne olduğunu kısaca yaz..."
            style={{
              width: '100%',
              padding: '8px 10px',
              backgroundColor: '#0c0a11',
              border: '1px solid rgba(255,255,255,0.14)',
              borderRadius: '7px',
              color: '#f1f5f9',
              fontSize: '12px',
              resize: 'vertical',
              boxSizing: 'border-box',
              marginBottom: '10px',
            }}
          />

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              disabled={isReporting}
              onClick={handleSubmitReport}
              style={{
                padding: '8px 14px',
                borderRadius: '7px',
                border: 'none',
                backgroundColor: '#e11d48',
                color: '#fff',
                fontSize: '12px',
                fontWeight: 700,
                cursor: isReporting ? 'wait' : 'pointer',
              }}
            >
              {isReporting ? 'İletiliyor...' : 'Şikayeti Gönder ve Sohbeti Kapat'}
            </button>
            <button
              type="button"
              onClick={() => setShowReportPanel(false)}
              style={{
                padding: '8px 12px',
                borderRadius: '7px',
                border: '1px solid rgba(255,255,255,0.12)',
                backgroundColor: 'transparent',
                color: '#9ca3af',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              İptal
            </button>
          </div>
        </div>
      )}

      {/* Şikayet Geri Bildirim Bandı */}
      {reportFeedback && (
        <div
          style={{
            marginBottom: '12px',
            padding: '10px 12px',
            borderRadius: '8px',
            backgroundColor: reportSubmitted ? 'rgba(16, 185, 129, 0.12)' : 'rgba(244, 63, 94, 0.12)',
            border: `1px solid ${reportSubmitted ? 'rgba(16, 185, 129, 0.35)' : 'rgba(244, 63, 94, 0.35)'}`,
            color: reportSubmitted ? '#a7f3d0' : '#fda4af',
            fontSize: '12px',
          }}
        >
          {reportFeedback}
        </div>
      )}

      {/* Mesaj Akışı */}
      <div
        ref={chatScrollRef}
        className="hide-scroll"
        style={{
          backgroundColor: '#0f0f13',
          height: '280px',
          padding: '15px',
          borderRadius: '8px',
          marginBottom: '12px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          border: '1px solid #22222a',
        }}
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              alignSelf: msg.sender === 'user' ? 'flex-end' : msg.sender === 'system' ? 'center' : 'flex-start',
              maxWidth: '82%',
            }}
          >
            {msg.sender === 'system' ? (
              <span
                style={{
                  color: '#D4AF37',
                  fontSize: '12px',
                  fontStyle: 'italic',
                  textAlign: 'center',
                  display: 'block',
                  padding: '6px 14px',
                  backgroundColor: 'rgba(212, 175, 55, 0.08)',
                  border: '1px dashed rgba(212, 175, 55, 0.3)',
                  borderRadius: '14px',
                }}
              >
                {msg.text}
              </span>
            ) : (
              <div
                style={{
                  backgroundColor: msg.sender === 'user' ? '#1f1d28' : '#171622',
                  border: `1px solid ${msg.sender === 'user' ? '#D4AF37' : '#332d4a'}`,
                  borderRadius: '10px',
                  padding: '9px 13px',
                  boxShadow: msg.sender === 'user' ? '0 2px 8px rgba(212, 175, 55, 0.1)' : 'none',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#71717a', marginBottom: '4px', gap: '12px' }}>
                  <span style={{ fontWeight: 'bold', color: msg.sender === 'user' ? '#FFE8A3' : '#a1a1aa' }}>
                    {msg.sender === 'user' ? 'Sen' : isRevealed ? `@${session.partner_name}` : 'Anonim Yolcu'}
                  </span>
                  <span>{msg.time}</span>
                </div>
                <p style={{ margin: 0, fontSize: '13px', color: '#f1f5f9', lineHeight: '1.45', wordBreak: 'break-word' }}>
                  {msg.text}
                </p>
              </div>
            )}
          </div>
        ))}

        {isPartnerTyping && !isClosed && (
          <div
            style={{
              alignSelf: 'flex-start',
              padding: '6px 12px',
              background: 'rgba(212, 175, 55, 0.08)',
              borderRadius: '12px',
              border: '1px solid rgba(212, 175, 55, 0.2)',
              fontSize: '11px',
              color: '#FFE699',
              fontStyle: 'italic',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>✦ Karşı taraf felsefi cevabını şekillendiriyor</span>
            <span style={{ letterSpacing: '2px', fontWeight: 'bold' }}>...</span>
          </div>
        )}
      </div>

      {/* Spam Koruma Uyarı Bandı */}
      {spamWarning && !isClosed && (
        <div
          role="alert"
          style={{
            marginBottom: '10px',
            padding: '8px 12px',
            borderRadius: '8px',
            backgroundColor: 'rgba(245, 158, 11, 0.12)',
            border: '1px solid rgba(245, 158, 11, 0.42)',
            color: '#fde68a',
            fontSize: '12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span>{spamWarning}</span>
          {spamCooldown > 0 && (
            <strong style={{ whiteSpace: 'nowrap', color: '#fbbf24' }}>{spamCooldown} sn</strong>
          )}
        </div>
      )}

      {!isClosed ? (
        <>
          {/* Felsefi Buz Kırıcılar */}
          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '6px' }}>
              Felsefi Buz Kırıcılar (Tek Tıkla Sor):
            </div>
            <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '4px' }}>
              {ICEBREAKERS.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendText(q)}
                  disabled={isSending || spamCooldown > 0}
                  style={{
                    flexShrink: 0,
                    padding: '6px 12px',
                    backgroundColor: '#1b1926',
                    border: '1px solid #3d3558',
                    borderRadius: '16px',
                    color: '#d1d5db',
                    fontSize: '11px',
                    cursor: isSending || spamCooldown > 0 ? 'not-allowed' : 'pointer',
                    opacity: spamCooldown > 0 ? 0.55 : 1,
                    whiteSpace: 'nowrap',
                    transition: 'border-color 0.2s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#D4AF37')}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#3d3558')}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Mesaj Girişi */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', width: '100%', boxSizing: 'border-box' }}>
            <input
              type="text"
              maxLength={500}
              disabled={spamCooldown > 0}
              placeholder={
                spamCooldown > 0
                  ? `Spam koruması aktif (${spamCooldown} sn bekle)...`
                  : 'Felsefi bir mesaj veya soru yaz...'
              }
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSend();
              }}
              style={{
                flex: 1,
                minWidth: 0,
                padding: '11px 14px',
                backgroundColor: '#111018',
                border: '1px solid #3d3558',
                color: '#f8fafc',
                borderRadius: '6px',
                fontSize: '13px',
                outline: 'none',
                opacity: spamCooldown > 0 ? 0.65 : 1,
              }}
            />
            <button
              type="button"
              onClick={handleSend}
              disabled={isSending || spamCooldown > 0}
              style={{
                padding: '0 16px',
                backgroundColor: spamCooldown > 0 ? '#5c4e2e' : '#d6b46c',
                color: '#09080d',
                border: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                cursor: isSending || spamCooldown > 0 ? 'not-allowed' : 'pointer',
                fontSize: '13px',
                flexShrink: 0,
                whiteSpace: 'nowrap',
              }}
            >
              {spamCooldown > 0 ? `Bekle (${spamCooldown}s)` : isSending ? '...' : 'Gönder'}
            </button>
          </div>

          {/* Anonimlik Butonu veya Açık İletişim Bilgisi */}
          {!isRevealed ? (
            incomingRevealRequest ? (
              <div
                style={{
                  padding: '12px',
                  backgroundColor: 'rgba(214, 180, 108, 0.12)',
                  border: '1px solid #d6b46c',
                  borderRadius: '8px',
                  textAlign: 'center',
                }}
              >
                <p style={{ margin: '0 0 10px 0', fontSize: '12.5px', color: '#ead29c' }}>
                  Karşı taraf anonimliği karşılıklı kaldırmayı teklif etti. Onaylıyor musun?
                </p>
                <button
                  type="button"
                  onClick={handleReveal}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    backgroundColor: '#d6b46c',
                    color: '#09080d',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Onayla ve Kimlikleri Aç
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleReveal}
                disabled={revealRequested}
                style={{
                  padding: '11px',
                  backgroundColor: revealRequested ? '#222030' : 'transparent',
                  border: '1px solid #d6b46c',
                  color: revealRequested ? '#9ca3af' : '#ead29c',
                  cursor: revealRequested ? 'not-allowed' : 'pointer',
                  width: '100%',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  transition: 'background-color 0.2s',
                }}
              >
                {revealRequested ? 'Karşı Tarafın Onayı Bekleniyor...' : 'Anonimliği Bozmayı Teklif Et'}
              </button>
            )
          ) : (
            <div
              style={{
                padding: '12px 14px',
                backgroundColor: 'rgba(212, 175, 55, 0.08)',
                border: '1px solid rgba(212, 175, 55, 0.4)',
                borderRadius: '10px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div style={{ textAlign: 'center', fontSize: '12px', color: '#FFE699', fontWeight: 600 }}>
                ✦ Anonimlik karşılıklı kaldırıldı · <strong>@{session.partner_name}</strong>
              </div>

              {incomingFriendReq && friendStatus !== 'accepted' && (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(111, 168, 148, 0.14)',
                    border: '1px solid rgba(111, 168, 148, 0.45)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  <span style={{ fontSize: '12px', color: '#d1fae5' }}>
                    @{incomingFriendReq.from} sana arkadaşlık isteği gönderdi!
                  </span>
                  <button
                    type="button"
                    disabled={sendingFriendReq}
                    onClick={handleAcceptIncomingFriendReq}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '7px',
                      border: 'none',
                      backgroundColor: '#10b981',
                      color: '#04120d',
                      fontWeight: 700,
                      fontSize: '11.5px',
                      cursor: 'pointer',
                    }}
                  >
                    Kabul Et ve Arkadaş Ol
                  </button>
                </div>
              )}

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  type="button"
                  onClick={handleViewPartnerProfile}
                  style={{
                    flex: '1 1 140px',
                    padding: '9px 14px',
                    borderRadius: '8px',
                    border: '1px solid rgba(214, 180, 108, 0.45)',
                    backgroundColor: '#171423',
                    color: '#FFE699',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Profilini Gör
                </button>

                {friendStatus === 'none' && !incomingFriendReq && (
                  <button
                    type="button"
                    disabled={sendingFriendReq}
                    onClick={handleSendFriendRequest}
                    style={{
                      flex: '1 1 160px',
                      padding: '9px 14px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: '#d6b46c',
                      color: '#09080d',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: sendingFriendReq ? 'wait' : 'pointer',
                    }}
                  >
                    {sendingFriendReq ? 'Gönderiliyor...' : 'Arkadaşlık İsteği Gönder'}
                  </button>
                )}

                {friendStatus === 'pending' && (
                  <span
                    style={{
                      flex: '1 1 160px',
                      padding: '9px 14px',
                      borderRadius: '8px',
                      border: '1px solid rgba(214, 180, 108, 0.3)',
                      backgroundColor: 'rgba(214, 180, 108, 0.08)',
                      color: '#ead29c',
                      fontSize: '12px',
                      textAlign: 'center',
                      fontWeight: 600,
                    }}
                  >
                    ✓ Arkadaşlık İsteği Gönderildi
                  </span>
                )}

                {friendStatus === 'accepted' && (
                  <button
                    type="button"
                    onClick={() => onOpenFriendsModal?.(friendDmSessionId)}
                    style={{
                      flex: '1 1 180px',
                      padding: '9px 14px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: '#6fa894',
                      color: '#071410',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    ✓ Arkadaşınız · Özel Sohbete Git
                  </button>
                )}
              </div>

              {friendFeedback && (
                <div style={{ fontSize: '11.5px', color: '#cbd5e1', textAlign: 'center', lineHeight: 1.45 }}>
                  {friendFeedback}
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        /* SOHBET KAPANDIĞINDA YENİ EŞLEŞME PANELİ */
        <div
          style={{
            padding: '16px',
            backgroundColor: '#110f19',
            border: '1px solid rgba(214, 180, 108, 0.35)',
            borderRadius: '10px',
            textAlign: 'center',
          }}
        >
          <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#ead29c', lineHeight: 1.5 }}>
            {closedBySelf
              ? 'Bu sohbeti sonlandırdın. İstersen hemen yeni bir kişiyle eşleşebilirsin.'
              : 'Karşı taraf sohbeti sonlandırdı. Dilersen yeni bir kişiyle sohbete başlayabilirsin.'}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {onFindNewMatch && (
              <button
                type="button"
                onClick={() => onFindNewMatch(session.partner_name)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#d6b46c',
                  color: '#09080d',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Yeni Bir Kişiyle Eşleş
              </button>
            )}
            {onLeaveChat && (
              <button
                type="button"
                onClick={onLeaveChat}
                style={{
                  padding: '10px 16px',
                  backgroundColor: 'transparent',
                  color: '#cbd5e1',
                  border: '1px solid rgba(255,255,255,0.16)',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  cursor: 'pointer',
                }}
              >
                Eşleşme Ekranına Dön
              </button>
            )}
          </div>
        </div>
      )}

      {partnerProfile && (
        <PartialProfileCard
          profile={partnerProfile}
          onClose={() => setPartnerProfile(null)}
          actionButton={
            friendStatus === 'none' ? (
              <button
                type="button"
                disabled={sendingFriendReq}
                onClick={async () => {
                  await handleSendFriendRequest();
                  setPartnerProfile(null);
                }}
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: '#d6b46c',
                  color: '#09080d',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Arkadaşlık İsteği Gönder
              </button>
            ) : friendStatus === 'accepted' && onOpenFriendsModal ? (
              <button
                type="button"
                onClick={() => {
                  setPartnerProfile(null);
                  onOpenFriendsModal(friendDmSessionId);
                }}
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: '#6fa894',
                  color: '#071410',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Arkadaş Sohbetine Git
              </button>
            ) : undefined
          }
        />
      )}
    </div>
  );
};
