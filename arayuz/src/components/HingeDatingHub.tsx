'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { getApiUrl, getAuthHeaders } from '../lib/api';
import { playCosmicChime, playTone } from '../lib/audio';
import { ChatMessageItem, MatchSessionData } from '../lib/types';
import { VoiceVerification } from './VoiceVerification';
import { ChatRoom } from './ChatRoom';

export interface HingePromptItem {
  prompt_id: string;
  question: string;
  answer: string;
}

interface HingeProfileData {
  actor_handle: string;
  anon_alias: string;
  gender: 'male' | 'female';
  target_gender: 'male' | 'female' | 'any';
  intent: 'flirt' | 'friend' | 'both';
  city: string;
  age_band: string;
  archetype: string;
  belief_name: string;
  vector_5d: number[];
  prompts: HingePromptItem[];
  voice_verified: boolean;
  is_active: boolean;
  rose_available: boolean;
}

interface HingeCandidateCard {
  actor_handle: string;
  anon_alias: string;
  gender: 'male' | 'female';
  intent: 'flirt' | 'friend' | 'both';
  city: string;
  age_band: string;
  archetype: string;
  belief_name: string;
  vector_5d: number[];
  prompts: HingePromptItem[];
  voice_verified: boolean;
  is_real_user: boolean;
  compatibility: number;
  strongest_bond: string;
  spark_axis: string;
  is_standout: boolean;
}

interface HingeIncomingLike {
  interaction_id: number;
  action: 'like' | 'rose';
  is_rose: boolean;
  liked_prompt_question: string;
  liked_prompt_answer: string;
  comment: string;
  created_at: string;
  sender: {
    actor_handle: string;
    anon_alias: string;
    gender: 'male' | 'female';
    intent: string;
    city: string;
    age_band: string;
    archetype: string;
    belief_name: string;
    prompts: HingePromptItem[];
    voice_verified: boolean;
    compatibility: number;
    strongest_bond: string;
  };
}

interface HingeMatchItem {
  session_id: string;
  room_token: string;
  partner_name: string;
  partner_archetype: string;
  partner_gender: string;
  compatibility: number;
  intent: string;
  is_real_user: boolean;
  is_rose: boolean;
  matched_prompt: string;
  last_message: string;
  created_at: string;
}

interface HingeDatingHubProps {
  vector5d: number[];
  archetype: string;
  beliefName: string;
  currentUsername: string;
  soundEnabled: boolean;
  onClose: () => void;
  onOpenFriendsModal?: (focusDmSessionId?: string | null) => void;
  onFriendsUpdated?: () => void;
}

const DATING_TOKEN_STORAGE_KEY = 'kozmo_hinge_dating_token';

const PROMPT_CATALOG: { id: string; question: string; placeholder: string }[] = [
  {
    id: 'night_3am',
    question: "Gece 03:00'te aklımdan çıkmayan soru...",
    placeholder: 'Örn: Zaman gerçekten akıyor mu yoksa biz mi içinden geçiyoruz?',
  },
  {
    id: 'first_coffee',
    question: 'İlk kahvede sana soracağım ilk derin soru...',
    placeholder: 'Örn: Hayatında seni en çok değiştiren dönüm noktası neydi?',
  },
  {
    id: 'green_flag',
    question: 'Bende anında kalp eriten yeşil bayrak...',
    placeholder: 'Örn: Yanıldığını fark ettiğinde gurur yapmadan kabul edebilmek.',
  },
  {
    id: 'hours_debate',
    question: 'Birlikte saatlerce konuşabileceğimiz konu...',
    placeholder: 'Örn: Rüya sembolleri, yapay zekâ bilinci ve sinema teorileri.',
  },
  {
    id: 'first_date',
    question: 'İkimiz için harika bir ilk buluşma fikri...',
    placeholder: 'Örn: Sahilde uzun yürüyüş ve küçük bir kitapçıda birbirimize kitap seçmek.',
  },
  {
    id: 'universe_rule',
    question: 'Evrende tek bir kuralı değiştirebilsem...',
    placeholder: 'Örn: Kimse birini kırmadan önce karşı tarafın hissini 3 saniye hissedebilsin.',
  },
  {
    id: 'love_language',
    question: 'Benim için gerçek yakınlık demek...',
    placeholder: 'Örn: Hiç konuşmadan aynı odada huzurla oturabilmek.',
  },
  {
    id: 'non_negotiable',
    question: 'İlişkide asla taviz vermeyeceğim tek şey...',
    placeholder: 'Örn: Açık iletişim, nezaket ve oyun oynamamak.',
  },
  {
    id: 'weekend_ritual',
    question: 'İdeal pazar sabahım şöyle görünür...',
    placeholder: 'Örn: Telefonsuz uzun bir kahve, iyi müzik ve plansız yürüyüş.',
  },
  {
    id: 'toxic_trait',
    question: 'Dürüst olalım, en tatlı kusurum...',
    placeholder: 'Örn: Yüzeysel sohbetlerden çabuk sıkılıp hemen derin sorulara geçmem.',
  },
  {
    id: 'book_soul',
    question: 'Beni anlamak istiyorsan mutlaka bilmen gereken...',
    placeholder: 'Örn: Dışarıdan sakin görünsem de içimde çok meraklı bir dünya taşırım.',
  },
  {
    id: 'unpopular_opinion',
    question: 'Çoğunluğun katılmadığı ama savunduğum fikir...',
    placeholder: 'Örn: Her şeyin bir cevabı olmak zorunda değil; belirsizlik de güzeldir.',
  },
];

const AGE_BANDS = ['18-22', '23-27', '28-34', '35+'];
const DIM_LABELS = ['Tektanrıcılık', 'Ritüelizm', 'Ölüm Sonrası', 'Dogma & Özgürlük', 'Doğa Bütünlüğü'];

const intentLabel = (intent: string) =>
  intent === 'flirt' ? 'Ruh Eşi & Flört' : intent === 'friend' ? 'Felsefi Arkadaşlık' : 'Flört & Arkadaşlık';

export const HingeDatingHub: React.FC<HingeDatingHubProps> = ({
  vector5d,
  archetype,
  beliefName,
  currentUsername,
  soundEnabled,
  onClose,
  onOpenFriendsModal,
  onFriendsUpdated,
}) => {
  const [datingToken, setDatingToken] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    try {
      return localStorage.getItem(DATING_TOKEN_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  const [loadingInit, setLoadingInit] = useState(true);
  const [myProfile, setMyProfile] = useState<HingeProfileData | null>(null);
  const [activeTab, setActiveTab] = useState<'discover' | 'likes' | 'matches' | 'card'>('discover');

  // Onboarding (ilk kez girenler için)
  const [onboardingStep, setOnboardingStep] = useState<'prefs' | 'voice' | 'prompts'>('prefs');
  const [draftGender, setDraftGender] = useState<'male' | 'female'>('male');
  const [draftTargetGender, setDraftTargetGender] = useState<'male' | 'female' | 'any'>('any');
  const [draftIntent, setDraftIntent] = useState<'flirt' | 'friend' | 'both'>('flirt');
  const [draftCity, setDraftCity] = useState('');
  const [draftAgeBand, setDraftAgeBand] = useState('23-27');
  const [draftVoiceVerified, setDraftVoiceVerified] = useState(false);
  const [draftIsActive, setDraftIsActive] = useState(true);
  const [draftPrompts, setDraftPrompts] = useState<HingePromptItem[]>([
    { prompt_id: 'night_3am', question: PROMPT_CATALOG[0].question, answer: '' },
    { prompt_id: 'first_coffee', question: PROMPT_CATALOG[1].question, answer: '' },
    { prompt_id: 'green_flag', question: PROMPT_CATALOG[2].question, answer: '' },
  ]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [cardSubMode, setCardSubMode] = useState<'edit' | 'preview'>('edit');

  // Keşfet (Discover) durumu
  const [candidates, setCandidates] = useState<HingeCandidateCard[]>([]);
  const [loadingDiscover, setLoadingDiscover] = useState(false);
  const [prefFilter, setPrefFilter] = useState<'all' | 'similar' | 'opposite'>('all');
  const [intentFilter, setIntentFilter] = useState<'all' | 'flirt' | 'friend'>('all');
  const [genderFilter, setGenderFilter] = useState<'any' | 'male' | 'female'>('any');
  const [roseAvailable, setRoseAvailable] = useState(true);
  const [canUndo, setCanUndo] = useState(false);
  const [cardExiting, setCardExiting] = useState<'left' | 'right' | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Hinge imza "Prompt Beğen + Not Bırak" alt penceresi
  const [likeSheet, setLikeSheet] = useState<{
    candidate: HingeCandidateCard;
    promptId: string;
    question: string;
    answer: string;
  } | null>(null);
  const [likeNote, setLikeNote] = useState('');
  const [sendingLike, setSendingLike] = useState(false);

  // Eşleşme kutlama ekranı
  const [celebrationMatch, setCelebrationMatch] = useState<{
    session: MatchSessionData;
    initialMessages: ChatMessageItem[];
    matchedPrompt: string;
  } | null>(null);

  // Seni Beğenenler & Eşleşmeler
  const [likesYou, setLikesYou] = useState<HingeIncomingLike[]>([]);
  const [likesYouCount, setLikesYouCount] = useState(0);
  const [loadingLikes, setLoadingLikes] = useState(false);
  const [matchesYourTurn, setMatchesYourTurn] = useState<HingeMatchItem[]>([]);
  const [matchesTheirTurn, setMatchesTheirTurn] = useState<HingeMatchItem[]>([]);
  const [matchesCount, setMatchesCount] = useState(0);
  const [loadingMatches, setLoadingMatches] = useState(false);

  // Aktif Sohbet Odası (Hinge Hub içi)
  const [activeChat, setActiveChat] = useState<{
    session: MatchSessionData;
    initialMessages: ChatMessageItem[];
  } | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const buildHeaders = useCallback(
    (overrideToken?: string): Record<string, string> => {
      const headers: Record<string, string> = {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
      };
      const tok = overrideToken ?? datingToken;
      if (tok) headers['X-Dating-Token'] = tok;
      return headers;
    },
    [datingToken]
  );

  const persistDatingToken = useCallback((tok: string) => {
    if (!tok) return;
    setDatingToken(tok);
    try {
      localStorage.setItem(DATING_TOKEN_STORAGE_KEY, tok);
    } catch {}
  }, []);

  const hydrateDraftFromProfile = useCallback((prof: HingeProfileData) => {
    setDraftGender(prof.gender);
    setDraftTargetGender(prof.target_gender);
    setDraftIntent(prof.intent);
    setDraftCity(prof.city || '');
    setDraftAgeBand(prof.age_band || '23-27');
    setDraftVoiceVerified(prof.voice_verified);
    setDraftIsActive(prof.is_active);
    setGenderFilter(prof.target_gender);
    setRoseAvailable(prof.rose_available);
    if (prof.prompts && prof.prompts.length > 0) {
      const padded = [...prof.prompts];
      while (padded.length < 3) {
        const fallback = PROMPT_CATALOG[padded.length % PROMPT_CATALOG.length];
        padded.push({ prompt_id: fallback.id, question: fallback.question, answer: '' });
      }
      setDraftPrompts(padded.slice(0, 3));
    }
  }, []);

  const fetchDiscover = useCallback(
    async (
      opts?: { pref?: 'all' | 'similar' | 'opposite'; intent?: 'all' | 'flirt' | 'friend'; target?: 'any' | 'male' | 'female' },
      tokOverride?: string
    ) => {
      setLoadingDiscover(true);
      try {
        const p = opts?.pref ?? prefFilter;
        const i = opts?.intent ?? intentFilter;
        const g = opts?.target ?? genderFilter;
        const url = `${getApiUrl()}/api/hinge/discover?pref=${p}&intent_filter=${i}&target_gender=${g}`;
        const res = await fetch(url, { headers: buildHeaders(tokOverride), cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        setCandidates(Array.isArray(data.candidates) ? data.candidates : []);
        if (typeof data.rose_available === 'boolean') setRoseAvailable(data.rose_available);
      } catch {
        // Sessiz
      } finally {
        setLoadingDiscover(false);
      }
    },
    [buildHeaders, genderFilter, intentFilter, prefFilter]
  );

  const fetchLikesYou = useCallback(
    async (tokOverride?: string) => {
      setLoadingLikes(true);
      try {
        const res = await fetch(`${getApiUrl()}/api/hinge/likes-you`, {
          headers: buildHeaders(tokOverride),
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = await res.json();
        const list = Array.isArray(data.likes) ? data.likes : [];
        setLikesYou(list);
        setLikesYouCount(list.length);
      } catch {
      } finally {
        setLoadingLikes(false);
      }
    },
    [buildHeaders]
  );

  const fetchMatches = useCallback(
    async (tokOverride?: string) => {
      setLoadingMatches(true);
      try {
        const res = await fetch(`${getApiUrl()}/api/hinge/matches`, {
          headers: buildHeaders(tokOverride),
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = await res.json();
        const yt = Array.isArray(data.your_turn) ? data.your_turn : [];
        const tt = Array.isArray(data.their_turn) ? data.their_turn : [];
        setMatchesYourTurn(yt);
        setMatchesTheirTurn(tt);
        setMatchesCount(yt.length + tt.length);
      } catch {
      } finally {
        setLoadingMatches(false);
      }
    },
    [buildHeaders]
  );

  // İlk açılışta kullanıcının Hinge profili var mı kontrol et
  useEffect(() => {
    let active = true;
    const init = async () => {
      setLoadingInit(true);
      try {
        const res = await fetch(`${getApiUrl()}/api/hinge/me`, {
          headers: buildHeaders(),
          cache: 'no-store',
        });
        if (!active) return;
        if (res.ok) {
          const data = await res.json();
          if (data.dating_token) persistDatingToken(data.dating_token);
          if (data.has_profile && data.profile) {
            setMyProfile(data.profile);
            hydrateDraftFromProfile(data.profile);
            setLikesYouCount(Number(data.likes_you_count || 0));
            setMatchesCount(Number(data.matches_count || 0));
            await fetchDiscover({ target: data.profile.target_gender }, data.dating_token || undefined);
          }
        }
      } catch {
      } finally {
        if (active) setLoadingInit(false);
      }
    };
    init();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sekme değişince ilgili veriyi tazele
  useEffect(() => {
    if (!myProfile) return;
    if (activeTab === 'likes') fetchLikesYou();
    if (activeTab === 'matches') fetchMatches();
  }, [activeTab, myProfile, fetchLikesYou, fetchMatches]);

  // ESC ile kapatma (sohbet/sheet açık değilken)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (likeSheet) {
        setLikeSheet(null);
      } else if (celebrationMatch) {
        setCelebrationMatch(null);
      } else if (activeChat) {
        setActiveChat(null);
      } else {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeChat, celebrationMatch, likeSheet, onClose]);

  const handleSaveProfile = async (isInitialOnboarding: boolean) => {
    setProfileError('');
    const filledPrompts = draftPrompts
      .map((p) => ({ ...p, answer: p.answer.trim() }))
      .filter((p) => p.answer.length >= 4);

    if (filledPrompts.length < 1) {
      setProfileError('En az 1 soruya en az 4 karakterlik samimi bir cevap yazmalısın (önerilen: 3 soru).');
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch(`${getApiUrl()}/api/hinge/profile`, {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          gender: draftGender,
          target_gender: draftTargetGender,
          intent: draftIntent,
          city: draftCity.trim() || null,
          age_band: draftAgeBand || null,
          archetype: archetype || 'KOZMİK YOLCU',
          belief_name: beliefName || null,
          vector_5d: vector5d.length === 5 ? vector5d : [0.5, 0.5, 0.5, 0.5, 0.5],
          prompts: filledPrompts.slice(0, 3),
          voice_verified: draftVoiceVerified || Boolean(myProfile?.voice_verified),
          is_active: draftIsActive,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setProfileError(data.detail || 'Profil kaydedilemedi. Lütfen tekrar dene.');
        return;
      }
      if (data.dating_token) persistDatingToken(data.dating_token);
      if (data.profile) {
        setMyProfile(data.profile);
        hydrateDraftFromProfile(data.profile);
        playCosmicChime(soundEnabled);
        if (isInitialOnboarding) {
          setActiveTab('discover');
          await fetchDiscover({ target: data.profile.target_gender }, data.dating_token);
        } else {
          showToast('✓ Profil kartın güncellendi!');
          setCardSubMode('preview');
        }
      }
    } catch {
      setProfileError('Sunucuya bağlanılamadı. Birkaç saniye sonra tekrar dene.');
    } finally {
      setSavingProfile(false);
    }
  };

  const currentCandidate = candidates[0] || null;

  const handlePass = async () => {
    if (!currentCandidate || cardExiting) return;
    playTone(320, 'sine', 0.14, soundEnabled);
    const target = currentCandidate;
    setCardExiting('left');
    window.setTimeout(async () => {
      setCandidates((prev) => prev.slice(1));
      setCardExiting(null);
      setCanUndo(true);
      try {
        await fetch(`${getApiUrl()}/api/hinge/interact`, {
          method: 'POST',
          headers: buildHeaders(),
          body: JSON.stringify({
            target_handle: target.actor_handle,
            action: 'pass',
          }),
        });
      } catch {}
    }, 220);
  };

  const handleUndoPass = async () => {
    if (!canUndo) return;
    playTone(460, 'sine', 0.16, soundEnabled);
    try {
      const res = await fetch(`${getApiUrl()}/api/hinge/undo-pass`, {
        method: 'POST',
        headers: buildHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.status === 'restored') {
        setCanUndo(false);
        showToast('↺ Son geçtiğin kart geri getirildi');
        await fetchDiscover();
      }
    } catch {}
  };

  const handleSubmitLike = async (action: 'like' | 'rose') => {
    if (!likeSheet || sendingLike) return;
    if (action === 'rose' && !roseAvailable) {
      showToast('Günlük Kozmik Yıldız hakkın 24 saat sonra yenilenir.');
      return;
    }
    setSendingLike(true);
    try {
      const res = await fetch(`${getApiUrl()}/api/hinge/interact`, {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          target_handle: likeSheet.candidate.actor_handle,
          action,
          target_prompt_id: likeSheet.promptId,
          target_prompt_question: likeSheet.question,
          target_prompt_answer: likeSheet.answer,
          comment: likeNote.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.detail || 'Beğeni gönderilemedi.');
        return;
      }

      if (typeof data.rose_available === 'boolean') setRoseAvailable(data.rose_available);
      const matchedQuestion = likeSheet.question;
      setLikeSheet(null);
      setLikeNote('');
      setCandidates((prev) => prev.slice(1));
      setCanUndo(false);

      if (data.matched && data.match) {
        playCosmicChime(soundEnabled);
        setMatchesCount((c) => c + 1);
        const m = data.match;
        setCelebrationMatch({
          session: {
            session_id: m.session_id,
            room_token: m.room_token,
            partner_name: m.partner_name,
            partner_archetype: m.partner_archetype,
            partner_gender: m.partner_gender,
            compatibility: m.compatibility,
            intent: m.intent,
            greeting: m.greeting,
            is_real_user: Boolean(m.is_real_user),
          },
          initialMessages: Array.isArray(m.initial_messages) ? m.initial_messages : [],
          matchedPrompt: matchedQuestion,
        });
      } else {
        playTone(action === 'rose' ? 660 : 520, 'triangle', 0.25, soundEnabled);
        showToast(
          action === 'rose'
            ? '✦ Kozmik Yıldızın en üst sıraya gönderildi!'
            : '♥ Beğenin ve notun iletildi!'
        );
      }
    } catch {
      showToast('Bağlantı hatası, tekrar dene.');
    } finally {
      setSendingLike(false);
    }
  };

  const handleRespondIncomingLike = async (item: HingeIncomingLike, decision: 'accept' | 'decline') => {
    try {
      const res = await fetch(`${getApiUrl()}/api/hinge/likes-you/${item.interaction_id}/respond`, {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({ decision }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.detail || 'İşlem tamamlanamadı.');
        return;
      }
      setLikesYou((prev) => prev.filter((x) => x.interaction_id !== item.interaction_id));
      setLikesYouCount((c) => Math.max(0, c - 1));
      if (decision === 'accept' && data.matched && data.match) {
        playCosmicChime(soundEnabled);
        setMatchesCount((c) => c + 1);
        const m = data.match;
        setCelebrationMatch({
          session: {
            session_id: m.session_id,
            room_token: m.room_token,
            partner_name: m.partner_name,
            partner_archetype: m.partner_archetype,
            partner_gender: m.partner_gender,
            compatibility: m.compatibility,
            intent: m.intent,
            greeting: m.greeting,
            is_real_user: Boolean(m.is_real_user),
          },
          initialMessages: Array.isArray(m.initial_messages) ? m.initial_messages : [],
          matchedPrompt: item.liked_prompt_question,
        });
      } else {
        playTone(320, 'sine', 0.14, soundEnabled);
      }
    } catch {
      showToast('Bağlantı hatası.');
    }
  };

  const openMatchChat = async (match: HingeMatchItem) => {
    playTone(540, 'sine', 0.18, soundEnabled);
    let initialMsgs: ChatMessageItem[] = [];
    try {
      const res = await fetch(`${getApiUrl()}/api/chat/messages/${match.session_id}`, {
        headers: { 'X-Room-Token': match.room_token },
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.messages)) initialMsgs = data.messages;
      }
    } catch {}
    setActiveChat({
      session: {
        session_id: match.session_id,
        room_token: match.room_token,
        partner_name: match.partner_name,
        partner_archetype: match.partner_archetype,
        partner_gender: match.partner_gender,
        compatibility: match.compatibility,
        intent: match.intent,
        greeting: match.last_message,
        is_real_user: match.is_real_user,
      },
      initialMessages: initialMsgs,
    });
  };

  const fillInspirationAnswers = () => {
    playTone(580, 'sine', 0.15, soundEnabled);
    const samples = [
      'İnsanların gerçekte kim olduklarını en çok sessiz kaldıkları anlarda mı, yoksa konuştuklarında mı anlarız?',
      'Hayatında sana en iyi gelen ama başlangıçta seni en çok korkutan karar neydi?',
      'Farklı düşündüğümüz bir konuda bile sesini yükseltmeden merakla dinleyebilmek.',
    ];
    setDraftPrompts((prev) =>
      prev.map((p, idx) => ({
        ...p,
        answer: p.answer.trim() ? p.answer : samples[idx % samples.length],
      }))
    );
  };

  const effectiveSocialUsername = useMemo(
    () => currentUsername || myProfile?.actor_handle || 'Anonim',
    [currentUsername, myProfile]
  );

  // Ortak Hinge profil kartı bileşeni (Keşfet + Kartım Önizleme için)
  const renderProfileCard = (
    card: {
      anon_alias: string;
      archetype: string;
      belief_name: string;
      intent: string;
      city: string;
      age_band: string;
      voice_verified: boolean;
      prompts: HingePromptItem[];
      vector_5d: number[];
      is_real_user?: boolean;
      compatibility?: number;
      strongest_bond?: string;
      spark_axis?: string;
      is_standout?: boolean;
    },
    interactiveCandidate: HingeCandidateCard | null
  ) => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        transition: 'transform 0.22s ease, opacity 0.22s ease',
        transform:
          cardExiting === 'left'
            ? 'translateX(-48px) rotate(-2deg)'
            : cardExiting === 'right'
              ? 'translateX(48px) rotate(2deg)'
              : 'translateX(0)',
        opacity: cardExiting ? 0 : 1,
      }}
    >
      {/* 1. ÜST KİMLİK & UYUM KARTI */}
      <div
        style={{
          backgroundColor: '#13111d',
          border: card.is_standout
            ? '1px solid rgba(214, 180, 108, 0.58)'
            : '1px solid rgba(242, 239, 233, 0.12)',
          borderRadius: '18px',
          padding: '20px',
          position: 'relative',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
              {card.is_standout && (
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    color: '#09080d',
                    backgroundColor: '#d6b46c',
                    padding: '3px 9px',
                    borderRadius: '999px',
                  }}
                >
                  ✦ YÜKSEK FREKANS
                </span>
              )}
              {card.voice_verified && (
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: 600,
                    color: '#6fa894',
                    backgroundColor: 'rgba(111, 168, 148, 0.12)',
                    border: '1px solid rgba(111, 168, 148, 0.35)',
                    padding: '3px 9px',
                    borderRadius: '999px',
                  }}
                >
                  ✓ F0 Ses Onaylı
                </span>
              )}
              {typeof card.is_real_user === 'boolean' && (
                <span
                  style={{
                    fontSize: '10.5px',
                    color: card.is_real_user ? '#ead29c' : '#9e99a8',
                    backgroundColor: 'rgba(242, 239, 233, 0.05)',
                    border: '1px solid rgba(242, 239, 233, 0.1)',
                    padding: '3px 8px',
                    borderRadius: '999px',
                  }}
                >
                  {card.is_real_user ? 'Canlı Üye' : 'Kozmos Yolcusu'}
                </span>
              )}
            </div>

            <h3 style={{ margin: '2px 0 4px 0', fontSize: '22px', color: '#f2efe9', fontWeight: 600 }}>
              ✦ {card.anon_alias}
            </h3>
            <div style={{ fontSize: '13px', color: '#d6b46c', fontWeight: 500 }}>
              {card.archetype}
              {card.belief_name ? ` · ${card.belief_name}` : ''}
            </div>
          </div>

          {typeof card.compatibility === 'number' && (
            <div
              style={{
                flexShrink: 0,
                width: '62px',
                height: '62px',
                borderRadius: '50%',
                border: '2px solid rgba(214, 180, 108, 0.72)',
                backgroundColor: '#0b0a12',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span style={{ fontSize: '17px', fontWeight: 700, color: '#ead29c', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
                %{card.compatibility}
              </span>
              <span style={{ fontSize: '9px', color: '#9e99a8', marginTop: '2px', letterSpacing: '0.06em' }}>UYUM</span>
            </div>
          )}
        </div>

        {/* HINGE VITALS STRIP (Yatay özet şeridi) */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            marginTop: '14px',
            paddingTop: '14px',
            borderTop: '1px solid rgba(242, 239, 233, 0.08)',
            fontSize: '12px',
            color: '#cbd5e1',
          }}
        >
          <span style={{ padding: '4px 10px', borderRadius: '8px', backgroundColor: '#0b0a12', border: '1px solid rgba(242, 239, 233, 0.08)' }}>
            {intentLabel(card.intent)}
          </span>
          {card.city && (
            <span style={{ padding: '4px 10px', borderRadius: '8px', backgroundColor: '#0b0a12', border: '1px solid rgba(242, 239, 233, 0.08)' }}>
              {card.city}
            </span>
          )}
          {card.age_band && (
            <span style={{ padding: '4px 10px', borderRadius: '8px', backgroundColor: '#0b0a12', border: '1px solid rgba(242, 239, 233, 0.08)' }}>
              {card.age_band} yaş
            </span>
          )}
          {card.strongest_bond && (
            <span style={{ padding: '4px 10px', borderRadius: '8px', backgroundColor: 'rgba(111, 168, 148, 0.1)', border: '1px solid rgba(111, 168, 148, 0.25)', color: '#9ad0be' }}>
              Ortak Bağ: {card.strongest_bond}
            </span>
          )}
          {card.spark_axis && (
            <span style={{ padding: '4px 10px', borderRadius: '8px', backgroundColor: 'rgba(225, 105, 124, 0.1)', border: '1px solid rgba(225, 105, 124, 0.25)', color: '#f3a4b0' }}>
              Kıvılcım: {card.spark_axis}
            </span>
          )}
        </div>
      </div>

      {/* 2. HINGE PROMPT KARTLARI (Her birinin kendi ♥ beğen + not bırak butonu var!) */}
      {card.prompts.map((pr, idx) => (
        <div
          key={`${pr.prompt_id}_${idx}`}
          style={{
            backgroundColor: '#161321',
            border: '1px solid rgba(242, 239, 233, 0.11)',
            borderRadius: '18px',
            padding: '22px 20px 24px 20px',
            position: 'relative',
          }}
        >
          <div style={{ fontSize: '12px', color: '#9e99a8', fontWeight: 600, marginBottom: '10px', letterSpacing: '0.02em' }}>
            {pr.question}
          </div>
          <p
            style={{
              margin: 0,
              paddingRight: interactiveCandidate ? '46px' : '0',
              fontSize: '19px',
              lineHeight: 1.48,
              color: '#f2efe9',
              fontFamily: 'Georgia, "Times New Roman", serif',
            }}
          >
            &ldquo;{pr.answer}&rdquo;
          </p>

          {interactiveCandidate && (
            <button
              type="button"
              onClick={() => {
                playTone(540, 'sine', 0.12, soundEnabled);
                setLikeNote('');
                setLikeSheet({
                  candidate: interactiveCandidate,
                  promptId: pr.prompt_id,
                  question: pr.question,
                  answer: pr.answer,
                });
              }}
              aria-label="Bu cevabı beğen veya yorum yaz"
              title="Bu cevabı beğen ve not bırak"
              style={{
                position: 'absolute',
                right: '14px',
                bottom: '14px',
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                backgroundColor: '#1e192d',
                border: '1px solid rgba(225, 105, 124, 0.55)',
                color: '#e1697c',
                fontSize: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 8px 20px rgba(0,0,0,0.45)',
              }}
            >
              ♥
            </button>
          )}
        </div>
      ))}

      {/* 3. 5 BOYUTLU ZİHİN FREKANS KARTI (Kendi ♥ butonuyla) */}
      <div
        style={{
          backgroundColor: '#13111d',
          border: '1px solid rgba(242, 239, 233, 0.1)',
          borderRadius: '18px',
          padding: '18px 20px 22px 20px',
          position: 'relative',
        }}
      >
        <div style={{ fontSize: '12px', color: '#9e99a8', fontWeight: 600, marginBottom: '12px' }}>
          5 Boyutlu Zihin Frekans Haritası
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingRight: interactiveCandidate ? '46px' : '0' }}>
          {DIM_LABELS.map((lbl, i) => {
            const partnerVal = Math.round((card.vector_5d[i] ?? 0.5) * 100);
            const myVal = Math.round((vector5d[i] ?? 0.5) * 100);
            return (
              <div key={lbl}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '4px' }}>
                  <span>{lbl}</span>
                  <span style={{ color: '#9e99a8', fontVariantNumeric: 'tabular-nums' }}>
                    O: %{partnerVal} · Sen: %{myVal}
                  </span>
                </div>
                <div style={{ position: 'relative', height: '6px', backgroundColor: '#09080d', borderRadius: '999px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${partnerVal}%`,
                      height: '100%',
                      backgroundColor: '#d6b46c',
                      borderRadius: '999px',
                    }}
                  />
                  <div
                    title={`Sen: %${myVal}`}
                    style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: `${Math.max(1, Math.min(98, myVal))}%`,
                      width: '3px',
                      backgroundColor: '#6fa894',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {interactiveCandidate && (
          <button
            type="button"
            onClick={() => {
              playTone(540, 'sine', 0.12, soundEnabled);
              setLikeNote('');
              setLikeSheet({
                candidate: interactiveCandidate,
                promptId: 'mind_5d',
                question: '5 Boyutlu Zihin Frekans Haritası',
                answer: `%${interactiveCandidate.compatibility} uyum · Ortak bağ: ${interactiveCandidate.strongest_bond}`,
              });
            }}
            aria-label="Zihin haritasını beğen"
            title="Zihin haritasını beğen ve not bırak"
            style={{
              position: 'absolute',
              right: '14px',
              bottom: '14px',
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              backgroundColor: '#1e192d',
              border: '1px solid rgba(214, 180, 108, 0.55)',
              color: '#ead29c',
              fontSize: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 8px 20px rgba(0,0,0,0.45)',
            }}
          >
            ♥
          </button>
        )}
      </div>
    </div>
  );

  // Prompt düzenleyici (Onboarding 3. adım + Kartım düzenle sekmesi)
  const renderPromptEditor = (isOnboarding: boolean) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <div>
          <h4 style={{ margin: 0, color: '#ead29c', fontSize: '16px' }}>3 Hikâye Kartını Doldur</h4>
          <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#9e99a8' }}>
            İnsanlar profilindeki belirli bir cevabı beğenip doğrudan not bırakarak sohbet başlatacak.
          </p>
        </div>
        <button
          type="button"
          onClick={fillInspirationAnswers}
          style={{
            padding: '7px 12px',
            borderRadius: '8px',
            backgroundColor: '#181523',
            border: '1px solid rgba(214, 180, 108, 0.35)',
            color: '#ead29c',
            fontSize: '12px',
            cursor: 'pointer',
          }}
        >
          ✦ Örnek Doldur
        </button>
      </div>

      {draftPrompts.map((item, idx) => {
        const meta = PROMPT_CATALOG.find((p) => p.id === item.prompt_id) || PROMPT_CATALOG[0];
        return (
          <div
            key={idx}
            style={{
              backgroundColor: '#13111d',
              border: '1px solid rgba(242, 239, 233, 0.12)',
              borderRadius: '14px',
              padding: '14px',
            }}
          >
            <label style={{ display: 'block', fontSize: '11px', color: '#9e99a8', marginBottom: '6px' }}>
              Kart {idx + 1} Sorusu
            </label>
            <select
              value={item.prompt_id}
              onChange={(e) => {
                const selected = PROMPT_CATALOG.find((p) => p.id === e.target.value) || PROMPT_CATALOG[0];
                setDraftPrompts((prev) =>
                  prev.map((row, i) =>
                    i === idx ? { ...row, prompt_id: selected.id, question: selected.question } : row
                  )
                );
              }}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '10px',
                backgroundColor: '#0b0a12',
                border: '1px solid rgba(214, 180, 108, 0.3)',
                color: '#ead29c',
                fontSize: '13.5px',
                marginBottom: '10px',
              }}
            >
              {PROMPT_CATALOG.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.question}
                </option>
              ))}
            </select>
            <textarea
              value={item.answer}
              maxLength={240}
              rows={3}
              placeholder={meta.placeholder}
              onChange={(e) => {
                const val = e.target.value;
                setDraftPrompts((prev) => prev.map((row, i) => (i === idx ? { ...row, answer: val } : row)));
              }}
              style={{
                width: '100%',
                padding: '11px 12px',
                borderRadius: '10px',
                backgroundColor: '#0b0a12',
                border: '1px solid rgba(242, 239, 233, 0.14)',
                color: '#f2efe9',
                fontSize: '14px',
                lineHeight: 1.5,
                resize: 'vertical',
                boxSizing: 'border-box',
              }}
            />
            <div style={{ textAlign: 'right', fontSize: '11px', color: '#6e6a78', marginTop: '4px' }}>
              {item.answer.length}/240
            </div>
          </div>
        );
      })}

      {profileError && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: '10px',
            backgroundColor: 'rgba(225, 105, 124, 0.12)',
            border: '1px solid rgba(225, 105, 124, 0.38)',
            color: '#fca5a5',
            fontSize: '12.5px',
          }}
        >
          {profileError}
        </div>
      )}

      <button
        type="button"
        disabled={savingProfile}
        onClick={() => handleSaveProfile(isOnboarding)}
        style={{
          width: '100%',
          padding: '14px 20px',
          borderRadius: '12px',
          backgroundColor: '#d6b46c',
          color: '#09080d',
          border: 'none',
          fontWeight: 700,
          fontSize: '14.5px',
          cursor: savingProfile ? 'wait' : 'pointer',
        }}
      >
        {savingProfile
          ? 'Kartın Hazırlanıyor...'
          : isOnboarding
            ? '✦ Kartımı Yayınla ve Keşfe Başla'
            : '✓ Değişiklikleri Kaydet'}
      </button>
    </div>
  );

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1100,
        backgroundColor: '#09080d',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* ÜST UYGULAMA ÇUBUĞU */}
      <div
        style={{
          flexShrink: 0,
          padding: 'calc(12px + env(safe-area-inset-top, 0px)) 16px 12px 16px',
          borderBottom: '1px solid rgba(242, 239, 233, 0.09)',
          backgroundColor: '#0c0b13',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          {activeChat ? (
            <button
              type="button"
              onClick={() => {
                setActiveChat(null);
                fetchMatches();
              }}
              style={{
                backgroundColor: '#181523',
                border: '1px solid rgba(242, 239, 233, 0.14)',
                color: '#ead29c',
                borderRadius: '8px',
                padding: '6px 12px',
                fontSize: '12.5px',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              ← Eşleşmeler
            </button>
          ) : (
            <div>
              <div style={{ fontSize: '15px', fontWeight: 700, letterSpacing: '0.08em', color: '#f2efe9' }}>
                KOZMOS <span style={{ color: '#d6b46c' }}>· ANONİM AĞ</span>
              </div>
              <div style={{ fontSize: '11px', color: '#9e99a8' }}>
                {myProfile
                  ? `${myProfile.anon_alias} · Sıfır kayıtlı anonim eşleşme`
                  : 'Ses onaylı, soru odaklı anonim tanışma'}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Anonim Ağdan Çık"
          style={{
            backgroundColor: '#181523',
            border: '1px solid rgba(242, 239, 233, 0.14)',
            color: '#cbd5e1',
            borderRadius: '10px',
            padding: '7px 12px',
            fontSize: '12.5px',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          ✕ Kapat
        </button>
      </div>

      {/* TOAST BİLDİRİMİ */}
      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            top: '68px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1300,
            backgroundColor: '#181523',
            border: '1px solid rgba(214, 180, 108, 0.55)',
            color: '#ead29c',
            padding: '9px 16px',
            borderRadius: '999px',
            fontSize: '12.5px',
            fontWeight: 600,
            boxShadow: '0 12px 30px rgba(0,0,0,0.65)',
            maxWidth: '90vw',
            textAlign: 'center',
          }}
        >
          {toastMsg}
        </div>
      )}

      {/* ANA İÇERİK ALANI */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch',
          padding: activeChat ? '12px 12px 24px 12px' : '16px 14px 110px 14px',
        }}
      >
        <div style={{ maxWidth: '560px', margin: '0 auto' }}>
          {loadingInit ? (
            <div style={{ textAlign: 'center', padding: '80px 20px', color: '#9e99a8' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  border: '3px solid #d6b46c',
                  borderTopColor: 'transparent',
                  borderRadius: '50%',
                  margin: '0 auto 14px auto',
                  animation: 'spin 1s linear infinite',
                }}
              />
              Anonim Ağ profilin kontrol ediliyor...
            </div>
          ) : activeChat ? (
            <ChatRoom
              key={activeChat.session.session_id}
              session={activeChat.session}
              initialMessages={activeChat.initialMessages}
              soundEnabled={soundEnabled}
              currentUsername={effectiveSocialUsername}
              onOpenFriendsModal={onOpenFriendsModal}
              onFriendsUpdated={onFriendsUpdated}
              onFindNewMatch={() => {
                setActiveChat(null);
                setActiveTab('discover');
                fetchDiscover();
              }}
              onLeaveChat={() => {
                setActiveChat(null);
                setActiveTab('matches');
                fetchMatches();
              }}
            />
          ) : !myProfile ? (
            /* =================== 3 ADIMLI HINGE ONBOARDING =================== */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* İlerleme Çubuğu */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {[
                  { id: 'prefs', label: '1. Tercihler' },
                  { id: 'voice', label: '2. Ses Onayı' },
                  { id: 'prompts', label: '3. 3 Kartın' },
                ].map((s, i) => {
                  const currentIdx = onboardingStep === 'prefs' ? 0 : onboardingStep === 'voice' ? 1 : 2;
                  const doneOrActive = i <= currentIdx;
                  return (
                    <div
                      key={s.id}
                      style={{
                        padding: '8px 10px',
                        borderRadius: '10px',
                        backgroundColor: doneOrActive ? 'rgba(214, 180, 108, 0.14)' : '#13111d',
                        border: doneOrActive ? '1px solid rgba(214, 180, 108, 0.45)' : '1px solid rgba(242, 239, 233, 0.08)',
                        color: doneOrActive ? '#ead29c' : '#6e6a78',
                        fontSize: '12px',
                        fontWeight: 600,
                        textAlign: 'center',
                      }}
                    >
                      {s.label}
                    </div>
                  );
                })}
              </div>

              {onboardingStep === 'prefs' && (
                <div
                  style={{
                    backgroundColor: '#13111d',
                    border: '1px solid rgba(242, 239, 233, 0.12)',
                    borderRadius: '18px',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                  }}
                >
                  <div>
                    <h3 style={{ margin: '0 0 6px 0', color: '#f2efe9', fontSize: '19px' }}>
                      Anonim Tanışma Kartını Hazırla
                    </h3>
                    <p style={{ margin: 0, fontSize: '12.5px', color: '#9e99a8', lineHeight: 1.55 }}>
                      Fotoğraf kaydırmak yerine felsefi frekansına ve 3 derin soruya verdiğin cevaplara göre eşleşirsin. Kimliğin karşılıklı onay verilene kadar tamamen gizli kalır.
                    </p>
                  </div>

                  <div>
                    <div style={{ fontSize: '12px', color: '#ead29c', fontWeight: 600, marginBottom: '8px' }}>Tanışma Amacın</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                      {[
                        { id: 'flirt' as const, label: 'Ruh Eşi & Flört' },
                        { id: 'friend' as const, label: 'Arkadaşlık' },
                        { id: 'both' as const, label: 'İkisi de' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDraftIntent(opt.id)}
                          style={{
                            padding: '11px 8px',
                            borderRadius: '10px',
                            backgroundColor: draftIntent === opt.id ? 'rgba(225, 105, 124, 0.16)' : '#0b0a12',
                            border: draftIntent === opt.id ? '1px solid #e1697c' : '1px solid rgba(242, 239, 233, 0.12)',
                            color: draftIntent === opt.id ? '#f8c6ce' : '#cbd5e1',
                            fontSize: '12.5px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#ead29c', fontWeight: 600, marginBottom: '8px' }}>Biyolojik Cinsiyetin</div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {(['male', 'female'] as const).map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setDraftGender(g)}
                            style={{
                              flex: 1,
                              padding: '11px',
                              borderRadius: '10px',
                              backgroundColor: draftGender === g ? 'rgba(214, 180, 108, 0.18)' : '#0b0a12',
                              border: draftGender === g ? '1px solid #d6b46c' : '1px solid rgba(242, 239, 233, 0.12)',
                              color: draftGender === g ? '#ead29c' : '#cbd5e1',
                              fontWeight: 600,
                              fontSize: '13px',
                              cursor: 'pointer',
                            }}
                          >
                            {g === 'male' ? 'Erkek' : 'Kadın'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '12px', color: '#ead29c', fontWeight: 600, marginBottom: '8px' }}>Aradığın Yönelim</div>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {(['female', 'male', 'any'] as const).map((tg) => (
                          <button
                            key={tg}
                            type="button"
                            onClick={() => setDraftTargetGender(tg)}
                            style={{
                              flex: 1,
                              padding: '11px 4px',
                              borderRadius: '10px',
                              backgroundColor: draftTargetGender === tg ? 'rgba(214, 180, 108, 0.18)' : '#0b0a12',
                              border: draftTargetGender === tg ? '1px solid #d6b46c' : '1px solid rgba(242, 239, 233, 0.12)',
                              color: draftTargetGender === tg ? '#ead29c' : '#cbd5e1',
                              fontWeight: 600,
                              fontSize: '12px',
                              cursor: 'pointer',
                            }}
                          >
                            {tg === 'female' ? 'Kadın' : tg === 'male' ? 'Erkek' : 'Hepsi'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#9e99a8', marginBottom: '6px' }}>Şehir (İsteğe Bağlı)</div>
                      <input
                        type="text"
                        maxLength={40}
                        value={draftCity}
                        onChange={(e) => setDraftCity(e.target.value)}
                        placeholder="Örn: İstanbul"
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: '10px',
                          backgroundColor: '#0b0a12',
                          border: '1px solid rgba(242, 239, 233, 0.14)',
                          color: '#f2efe9',
                          fontSize: '14px',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: '#9e99a8', marginBottom: '6px' }}>Yaş Aralığı</div>
                      <select
                        value={draftAgeBand}
                        onChange={(e) => setDraftAgeBand(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: '10px',
                          backgroundColor: '#0b0a12',
                          border: '1px solid rgba(242, 239, 233, 0.14)',
                          color: '#f2efe9',
                          fontSize: '14px',
                        }}
                      >
                        {AGE_BANDS.map((ab) => (
                          <option key={ab} value={ab}>
                            {ab} yaş
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playTone(480, 'sine', 0.15, soundEnabled);
                      setOnboardingStep('voice');
                    }}
                    style={{
                      width: '100%',
                      padding: '14px',
                      borderRadius: '12px',
                      backgroundColor: '#d6b46c',
                      color: '#09080d',
                      border: 'none',
                      fontWeight: 700,
                      fontSize: '14.5px',
                      cursor: 'pointer',
                    }}
                  >
                    Devam Et: Sesli Canlılık Onayı →
                  </button>
                </div>
              )}

              {onboardingStep === 'voice' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <VoiceVerification
                    key={draftGender}
                    userGender={draftGender}
                    vector={vector5d}
                    soundEnabled={soundEnabled}
                    onChangeGender={() => setOnboardingStep('prefs')}
                    onVerified={() => {
                      setDraftVoiceVerified(true);
                      setOnboardingStep('prompts');
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setOnboardingStep('prefs')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#9e99a8',
                      fontSize: '12px',
                      textDecoration: 'underline',
                      cursor: 'pointer',
                    }}
                  >
                    ← Tercihlere Geri Dön
                  </button>
                </div>
              )}

              {onboardingStep === 'prompts' && renderPromptEditor(true)}
            </div>
          ) : activeTab === 'discover' ? (
            /* =================== TAB 1: KEŞFET (DISCOVER) =================== */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Hinge tarzı üst filtre şeridi */}
              <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
                {(
                  [
                    { id: 'all', label: 'Tüm Frekanslar' },
                    { id: 'similar', label: 'Benzer Ruhlar' },
                    { id: 'opposite', label: 'Zıt Kutuplar' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setPrefFilter(f.id);
                      fetchDiscover({ pref: f.id });
                    }}
                    style={{
                      flexShrink: 0,
                      padding: '7px 13px',
                      borderRadius: '999px',
                      backgroundColor: prefFilter === f.id ? '#ead29c' : '#13111d',
                      color: prefFilter === f.id ? '#09080d' : '#cbd5e1',
                      border: prefFilter === f.id ? '1px solid #ead29c' : '1px solid rgba(242, 239, 233, 0.12)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {f.label}
                  </button>
                ))}

                {(
                  [
                    { id: 'all', label: 'Flört + Arkadaş' },
                    { id: 'flirt', label: 'Sadece Flört' },
                    { id: 'friend', label: 'Sadece Arkadaşlık' },
                  ] as const
                ).map((inf) => (
                  <button
                    key={inf.id}
                    type="button"
                    onClick={() => {
                      setIntentFilter(inf.id);
                      fetchDiscover({ intent: inf.id });
                    }}
                    style={{
                      flexShrink: 0,
                      padding: '7px 13px',
                      borderRadius: '999px',
                      backgroundColor: intentFilter === inf.id ? 'rgba(225, 105, 124, 0.22)' : '#13111d',
                      color: intentFilter === inf.id ? '#f8c6ce' : '#9e99a8',
                      border: intentFilter === inf.id ? '1px solid #e1697c' : '1px solid rgba(242, 239, 233, 0.1)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {inf.label}
                  </button>
                ))}

                {canUndo && (
                  <button
                    type="button"
                    onClick={handleUndoPass}
                    style={{
                      flexShrink: 0,
                      padding: '7px 13px',
                      borderRadius: '999px',
                      backgroundColor: '#181523',
                      color: '#ead29c',
                      border: '1px solid rgba(214, 180, 108, 0.45)',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    ↺ Geri Al
                  </button>
                )}
              </div>

              {loadingDiscover ? (
                <div style={{ textAlign: 'center', padding: '70px 20px', color: '#9e99a8' }}>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      border: '3px solid #d6b46c',
                      borderTopColor: 'transparent',
                      borderRadius: '50%',
                      margin: '0 auto 12px auto',
                      animation: 'spin 1s linear infinite',
                    }}
                  />
                  Sana en uyumlu profiller sıralanıyor...
                </div>
              ) : currentCandidate ? (
                <>
                  {renderProfileCard(currentCandidate, currentCandidate)}

                  {/* Alt sabit Hinge "✕ Geç" ve "♥ Notla Beğen" yönlendirme çubuğu */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      marginTop: '6px',
                      padding: '10px 4px',
                    }}
                  >
                    <button
                      type="button"
                      onClick={handlePass}
                      aria-label="Bu profili geç"
                      style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        backgroundColor: '#181523',
                        border: '1px solid rgba(242, 239, 233, 0.2)',
                        color: '#cbd5e1',
                        fontSize: '22px',
                        cursor: 'pointer',
                        flexShrink: 0,
                        boxShadow: '0 10px 24px rgba(0,0,0,0.45)',
                      }}
                    >
                      ✕
                    </button>

                    <div style={{ flex: 1, textAlign: 'center', fontSize: '11.5px', color: '#9e99a8', lineHeight: 1.4 }}>
                      Yukarıdaki herhangi bir karttaki <strong style={{ color: '#e1697c' }}>♥</strong> simgesine dokunarak doğrudan o cevaba not bırakabilirsin.
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const firstPrompt = currentCandidate.prompts[0];
                        setLikeNote('');
                        setLikeSheet({
                          candidate: currentCandidate,
                          promptId: firstPrompt?.prompt_id || 'profile',
                          question: firstPrompt?.question || 'Profil Kartı',
                          answer: firstPrompt?.answer || currentCandidate.archetype,
                        });
                      }}
                      aria-label="Beğen veya Yıldız gönder"
                      style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        backgroundColor: '#e1697c',
                        border: 'none',
                        color: '#09080d',
                        fontSize: '22px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        flexShrink: 0,
                        boxShadow: '0 10px 24px rgba(225, 105, 124, 0.35)',
                      }}
                    >
                      ♥
                    </button>
                  </div>
                </>
              ) : (
                <div
                  style={{
                    backgroundColor: '#13111d',
                    border: '1px solid rgba(242, 239, 233, 0.12)',
                    borderRadius: '18px',
                    padding: '44px 22px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '26px', marginBottom: '10px', color: '#d6b46c' }}>✦</div>
                  <h4 style={{ margin: '0 0 8px 0', color: '#f2efe9', fontSize: '17px' }}>
                    Bu filtredeki tüm profilleri gördün
                  </h4>
                  <p style={{ margin: '0 0 18px 0', color: '#9e99a8', fontSize: '13px', lineHeight: 1.55 }}>
                    Filtrelerini genişletebilir veya yeni yolcular katıldığında tekrar kontrol edebilirsin.
                  </p>
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setPrefFilter('all');
                        setIntentFilter('all');
                        setGenderFilter('any');
                        fetchDiscover({ pref: 'all', intent: 'all', target: 'any' });
                      }}
                      style={{
                        padding: '11px 18px',
                        borderRadius: '10px',
                        backgroundColor: '#d6b46c',
                        color: '#09080d',
                        border: 'none',
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: 'pointer',
                      }}
                    >
                      Tüm Filtreleri Aç
                    </button>
                    {canUndo && (
                      <button
                        type="button"
                        onClick={handleUndoPass}
                        style={{
                          padding: '11px 18px',
                          borderRadius: '10px',
                          backgroundColor: '#181523',
                          color: '#ead29c',
                          border: '1px solid rgba(214, 180, 108, 0.35)',
                          fontWeight: 600,
                          fontSize: '13px',
                          cursor: 'pointer',
                        }}
                      >
                        ↺ Son Geçtiğini Geri Al
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : activeTab === 'likes' ? (
            /* =================== TAB 2: SENİ BEĞENENLER (LIKES YOU) =================== */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: 0, color: '#f2efe9', fontSize: '19px' }}>Seni Beğenenler</h3>
                  <p style={{ margin: '3px 0 0 0', fontSize: '12px', color: '#9e99a8' }}>
                    Kartındaki hangi cevabı beğendiklerini ve bıraktıkları notu doğrudan gör.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fetchLikesYou()}
                  style={{
                    padding: '7px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#181523',
                    border: '1px solid rgba(242, 239, 233, 0.14)',
                    color: '#cbd5e1',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Yenile
                </button>
              </div>

              {loadingLikes ? (
                <div style={{ textAlign: 'center', padding: '50px 20px', color: '#9e99a8' }}>Yükleniyor...</div>
              ) : likesYou.length === 0 ? (
                <div
                  style={{
                    backgroundColor: '#13111d',
                    border: '1px solid rgba(242, 239, 233, 0.1)',
                    borderRadius: '18px',
                    padding: '44px 20px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '24px', color: '#e1697c', marginBottom: '8px' }}>♥</div>
                  <div style={{ color: '#f2efe9', fontWeight: 600, marginBottom: '6px' }}>Henüz bekleyen beğeni yok</div>
                  <p style={{ margin: 0, fontSize: '12.5px', color: '#9e99a8', lineHeight: 1.55 }}>
                    Kartındaki 3 cevabın samimi ve merak uyandırıcı oldukça daha fazla kişi not bırakarak sana ulaşır.
                  </p>
                </div>
              ) : (
                likesYou.map((item) => (
                  <div
                    key={item.interaction_id}
                    style={{
                      backgroundColor: '#13111d',
                      border: item.is_rose
                        ? '1px solid rgba(214, 180, 108, 0.65)'
                        : '1px solid rgba(242, 239, 233, 0.12)',
                      borderRadius: '18px',
                      padding: '18px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                      <div>
                        {item.is_rose && (
                          <span
                            style={{
                              display: 'inline-block',
                              marginBottom: '5px',
                              fontSize: '10.5px',
                              fontWeight: 700,
                              color: '#09080d',
                              backgroundColor: '#d6b46c',
                              padding: '3px 9px',
                              borderRadius: '999px',
                            }}
                          >
                            ✦ SANA KOZMİK YILDIZ GÖNDERDİ
                          </span>
                        )}
                        <div style={{ fontSize: '17px', fontWeight: 600, color: '#f2efe9' }}>
                          ✦ {item.sender.anon_alias}
                        </div>
                        <div style={{ fontSize: '12px', color: '#d6b46c' }}>
                          {item.sender.archetype} · %{item.sender.compatibility} Uyum · {item.sender.city}
                        </div>
                      </div>
                    </div>

                    {/* Hangi cevabını beğendi? */}
                    <div
                      style={{
                        backgroundColor: '#0b0a12',
                        borderLeft: '3px solid #e1697c',
                        borderRadius: '8px',
                        padding: '10px 12px',
                      }}
                    >
                      <div style={{ fontSize: '11px', color: '#9e99a8', marginBottom: '4px' }}>
                        Beğendiği kartın: {item.liked_prompt_question}
                      </div>
                      {item.liked_prompt_answer && (
                        <div style={{ fontSize: '12.5px', color: '#cbd5e1', fontStyle: 'italic' }}>
                          &ldquo;{item.liked_prompt_answer}&rdquo;
                        </div>
                      )}
                    </div>

                    {/* Bıraktığı açılış notu */}
                    {item.comment && (
                      <div
                        style={{
                          backgroundColor: 'rgba(214, 180, 108, 0.1)',
                          border: '1px solid rgba(214, 180, 108, 0.28)',
                          borderRadius: '12px',
                          padding: '12px 14px',
                          color: '#f2efe9',
                          fontSize: '14px',
                          lineHeight: 1.5,
                        }}
                      >
                        &ldquo;{item.comment}&rdquo;
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                      <button
                        type="button"
                        onClick={() => handleRespondIncomingLike(item, 'decline')}
                        style={{
                          flex: 1,
                          padding: '11px',
                          borderRadius: '10px',
                          backgroundColor: '#181523',
                          border: '1px solid rgba(242, 239, 233, 0.14)',
                          color: '#9e99a8',
                          fontWeight: 600,
                          fontSize: '13px',
                          cursor: 'pointer',
                        }}
                      >
                        ✕ Geç
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRespondIncomingLike(item, 'accept')}
                        style={{
                          flex: 2,
                          padding: '11px',
                          borderRadius: '10px',
                          backgroundColor: '#d6b46c',
                          border: 'none',
                          color: '#09080d',
                          fontWeight: 700,
                          fontSize: '13.5px',
                          cursor: 'pointer',
                        }}
                      >
                        ♥ Eşleş ve Sohbete Başla
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : activeTab === 'matches' ? (
            /* =================== TAB 3: EŞLEŞMELER (YOUR TURN / THEIR TURN) =================== */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: 0, color: '#f2efe9', fontSize: '19px' }}>Eşleşmeler & Sohbet</h3>
                  <p style={{ margin: '3px 0 0 0', fontSize: '12px', color: '#9e99a8' }}>
                    Tüm sohbetler sıfır kayıtlı ve anonimdir; isterseniz içeride karşılıklı onayla kimlik açabilirsiniz.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fetchMatches()}
                  style={{
                    padding: '7px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#181523',
                    border: '1px solid rgba(242, 239, 233, 0.14)',
                    color: '#cbd5e1',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Yenile
                </button>
              </div>

              {loadingMatches ? (
                <div style={{ textAlign: 'center', padding: '50px 20px', color: '#9e99a8' }}>Yükleniyor...</div>
              ) : matchesYourTurn.length === 0 && matchesTheirTurn.length === 0 ? (
                <div
                  style={{
                    backgroundColor: '#13111d',
                    border: '1px solid rgba(242, 239, 233, 0.1)',
                    borderRadius: '18px',
                    padding: '44px 20px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '24px', color: '#d6b46c', marginBottom: '8px' }}>✦</div>
                  <div style={{ color: '#f2efe9', fontWeight: 600, marginBottom: '6px' }}>Henüz aktif eşleşmen yok</div>
                  <p style={{ margin: '0 0 16px 0', fontSize: '12.5px', color: '#9e99a8' }}>
                    Keşfet sekmesinde beğendiğin bir cevaba not bırakarak ilk sohbetini başlat!
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('discover')}
                    style={{
                      padding: '10px 18px',
                      borderRadius: '10px',
                      backgroundColor: '#d6b46c',
                      color: '#09080d',
                      border: 'none',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    Keşfetmeye Başla
                  </button>
                </div>
              ) : (
                <>
                  {matchesYourTurn.length > 0 && (
                    <div>
                      <div style={{ fontSize: '11.5px', fontWeight: 700, letterSpacing: '0.08em', color: '#ead29c', marginBottom: '8px' }}>
                        SIRA SENDE ({matchesYourTurn.length})
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {matchesYourTurn.map((m) => (
                          <button
                            key={m.session_id}
                            type="button"
                            onClick={() => openMatchChat(m)}
                            style={{
                              width: '100%',
                              textAlign: 'left',
                              backgroundColor: '#151220',
                              border: '1px solid rgba(214, 180, 108, 0.34)',
                              borderRadius: '14px',
                              padding: '14px 16px',
                              cursor: 'pointer',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '12px',
                            }}
                          >
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#d6b46c', flexShrink: 0 }} />
                                <strong style={{ color: '#f2efe9', fontSize: '14.5px' }}>✦ {m.partner_name}</strong>
                                <span style={{ fontSize: '11px', color: '#d6b46c' }}>%{m.compatibility}</span>
                                {m.is_rose && <span style={{ fontSize: '10.5px', color: '#ead29c' }}>✦ Yıldız</span>}
                              </div>
                              <div style={{ fontSize: '11.5px', color: '#9e99a8', marginBottom: '4px' }}>
                                {m.partner_archetype} {m.is_real_user ? '· Canlı Üye' : '· Kozmos Yolcusu'}
                              </div>
                              <div
                                style={{
                                  fontSize: '12.5px',
                                  color: '#cbd5e1',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {m.last_message}
                              </div>
                            </div>
                            <span style={{ color: '#ead29c', fontSize: '13px', fontWeight: 700, flexShrink: 0 }}>Sohbet →</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {matchesTheirTurn.length > 0 && (
                    <div>
                      <div style={{ fontSize: '11.5px', fontWeight: 700, letterSpacing: '0.08em', color: '#9e99a8', marginBottom: '8px' }}>
                        KARŞI TARAFTA ({matchesTheirTurn.length})
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {matchesTheirTurn.map((m) => (
                          <button
                            key={m.session_id}
                            type="button"
                            onClick={() => openMatchChat(m)}
                            style={{
                              width: '100%',
                              textAlign: 'left',
                              backgroundColor: '#12101a',
                              border: '1px solid rgba(242, 239, 233, 0.1)',
                              borderRadius: '14px',
                              padding: '14px 16px',
                              cursor: 'pointer',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '12px',
                            }}
                          >
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                                <strong style={{ color: '#f2efe9', fontSize: '14.5px' }}>✦ {m.partner_name}</strong>
                                <span style={{ fontSize: '11px', color: '#9e99a8' }}>%{m.compatibility}</span>
                              </div>
                              <div
                                style={{
                                  fontSize: '12.5px',
                                  color: '#9e99a8',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {m.last_message}
                              </div>
                            </div>
                            <span style={{ color: '#9e99a8', fontSize: '13px', flexShrink: 0 }}>Aç →</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            /* =================== TAB 4: KARTIM (DÜZENLE / ÖNİZLEME) =================== */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  backgroundColor: '#13111d',
                  border: '1px solid rgba(242, 239, 233, 0.12)',
                  borderRadius: '12px',
                  padding: '4px',
                }}
              >
                {(['edit', 'preview'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCardSubMode(m)}
                    style={{
                      padding: '9px',
                      borderRadius: '9px',
                      backgroundColor: cardSubMode === m ? '#d6b46c' : 'transparent',
                      color: cardSubMode === m ? '#09080d' : '#cbd5e1',
                      border: 'none',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    {m === 'edit' ? 'Kartımı Düzenle' : 'Başkaları Nasıl Görüyor?'}
                  </button>
                ))}
              </div>

              {cardSubMode === 'preview' ? (
                renderProfileCard(
                  {
                    anon_alias: myProfile.anon_alias,
                    archetype: myProfile.archetype,
                    belief_name: myProfile.belief_name,
                    intent: draftIntent,
                    city: draftCity || 'Kozmos',
                    age_band: draftAgeBand,
                    voice_verified: myProfile.voice_verified,
                    prompts: draftPrompts.filter((p) => p.answer.trim().length > 0),
                    vector_5d: myProfile.vector_5d,
                    is_real_user: true,
                  },
                  null
                )
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div
                    style={{
                      backgroundColor: '#13111d',
                      border: '1px solid rgba(242, 239, 233, 0.12)',
                      borderRadius: '14px',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#f2efe9' }}>Keşifte Görünürlük</div>
                        <div style={{ fontSize: '11.5px', color: '#9e99a8' }}>
                          Duraklatırsan mevcut eşleşmelerin kalır, yeni kişilere görünmezsin.
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDraftIsActive((v) => !v)}
                        style={{
                          padding: '7px 14px',
                          borderRadius: '999px',
                          backgroundColor: draftIsActive ? 'rgba(111, 168, 148, 0.2)' : '#181523',
                          border: draftIsActive ? '1px solid #6fa894' : '1px solid rgba(242, 239, 233, 0.15)',
                          color: draftIsActive ? '#9ad0be' : '#9e99a8',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {draftIsActive ? 'Aktif' : 'Duraklatıldı'}
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '11.5px', color: '#9e99a8', marginBottom: '5px' }}>Amaç</label>
                        <select
                          value={draftIntent}
                          onChange={(e) => setDraftIntent(e.target.value as 'flirt' | 'friend' | 'both')}
                          style={{
                            width: '100%',
                            padding: '9px 10px',
                            borderRadius: '9px',
                            backgroundColor: '#0b0a12',
                            border: '1px solid rgba(242, 239, 233, 0.14)',
                            color: '#f2efe9',
                            fontSize: '13.5px',
                          }}
                        >
                          <option value="flirt">Ruh Eşi & Flört</option>
                          <option value="friend">Felsefi Arkadaşlık</option>
                          <option value="both">İkisi de</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11.5px', color: '#9e99a8', marginBottom: '5px' }}>Aradığın Yönelim</label>
                        <select
                          value={draftTargetGender}
                          onChange={(e) => setDraftTargetGender(e.target.value as 'male' | 'female' | 'any')}
                          style={{
                            width: '100%',
                            padding: '9px 10px',
                            borderRadius: '9px',
                            backgroundColor: '#0b0a12',
                            border: '1px solid rgba(242, 239, 233, 0.14)',
                            color: '#f2efe9',
                            fontSize: '13.5px',
                          }}
                        >
                          <option value="any">Fark Etmez</option>
                          <option value="female">Kadın</option>
                          <option value="male">Erkek</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '11.5px', color: '#9e99a8', marginBottom: '5px' }}>Şehir</label>
                        <input
                          type="text"
                          maxLength={40}
                          value={draftCity}
                          onChange={(e) => setDraftCity(e.target.value)}
                          placeholder="İstanbul"
                          style={{
                            width: '100%',
                            padding: '9px 10px',
                            borderRadius: '9px',
                            backgroundColor: '#0b0a12',
                            border: '1px solid rgba(242, 239, 233, 0.14)',
                            color: '#f2efe9',
                            fontSize: '13.5px',
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11.5px', color: '#9e99a8', marginBottom: '5px' }}>Yaş Aralığı</label>
                        <select
                          value={draftAgeBand}
                          onChange={(e) => setDraftAgeBand(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '9px 10px',
                            borderRadius: '9px',
                            backgroundColor: '#0b0a12',
                            border: '1px solid rgba(242, 239, 233, 0.14)',
                            color: '#f2efe9',
                            fontSize: '13.5px',
                          }}
                        >
                          {AGE_BANDS.map((ab) => (
                            <option key={ab} value={ab}>
                              {ab} yaş
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {renderPromptEditor(false)}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* HINGE 4 SEKMELİ ALT NAVİGASYON BARI (Profil oluşturulduysa ve sohbet kapalıysa) */}
      {myProfile && !activeChat && (
        <div
          style={{
            flexShrink: 0,
            borderTop: '1px solid rgba(242, 239, 233, 0.1)',
            backgroundColor: '#0c0b13',
            padding: '8px 12px calc(10px + env(safe-area-inset-bottom, 0px)) 12px',
          }}
        >
          <div style={{ maxWidth: '560px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
            {(
              [
                { id: 'discover', icon: '✦', label: 'Keşfet', badge: 0 },
                { id: 'likes', icon: '♥', label: 'Beğenenler', badge: likesYouCount },
                { id: 'matches', icon: '◎', label: 'Eşleşmeler', badge: matchesCount },
                { id: 'card', icon: '◇', label: 'Kartım', badge: 0 },
              ] as const
            ).map((t) => {
              const isAct = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    playTone(440, 'sine', 0.1, soundEnabled);
                    setActiveTab(t.id);
                  }}
                  style={{
                    position: 'relative',
                    backgroundColor: isAct ? 'rgba(214, 180, 108, 0.14)' : 'transparent',
                    border: isAct ? '1px solid rgba(214, 180, 108, 0.35)' : '1px solid transparent',
                    borderRadius: '12px',
                    padding: '7px 4px',
                    color: isAct ? '#ead29c' : '#9e99a8',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '3px',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ fontSize: '16px', lineHeight: 1 }}>{t.icon}</span>
                  <span style={{ fontSize: '11px', fontWeight: isAct ? 700 : 500 }}>{t.label}</span>
                  {t.badge > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '4px',
                        right: '14%',
                        minWidth: '17px',
                        height: '17px',
                        padding: '0 4px',
                        borderRadius: '999px',
                        backgroundColor: '#e1697c',
                        color: '#09080d',
                        fontSize: '10px',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* HINGE İMZA: PROMPT ÜZERİNE BEĞEN + NOT BIRAK / YILDIZ GÖNDER SHEET */}
      {likeSheet && (
        <div
          onClick={() => !sendingLike && setLikeSheet(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1200,
            backgroundColor: 'rgba(5, 4, 9, 0.82)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            padding: '14px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '520px',
              backgroundColor: '#14121f',
              border: '1px solid rgba(214, 180, 108, 0.42)',
              borderRadius: '20px',
              padding: '20px',
              marginBottom: 'env(safe-area-inset-bottom, 0px)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#ead29c' }}>
                ✦ {likeSheet.candidate.anon_alias}
              </span>
              <button
                type="button"
                onClick={() => setLikeSheet(null)}
                style={{ background: 'transparent', border: 'none', color: '#9e99a8', fontSize: '18px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                backgroundColor: '#0b0a12',
                border: '1px solid rgba(242, 239, 233, 0.1)',
                borderRadius: '12px',
                padding: '12px 14px',
              }}
            >
              <div style={{ fontSize: '11.5px', color: '#9e99a8', marginBottom: '5px' }}>{likeSheet.question}</div>
              <div style={{ fontSize: '14.5px', color: '#f2efe9', fontFamily: 'Georgia, serif', lineHeight: 1.45 }}>
                &ldquo;{likeSheet.answer}&rdquo;
              </div>
            </div>

            <textarea
              value={likeNote}
              maxLength={280}
              rows={3}
              autoFocus
              onChange={(e) => setLikeNote(e.target.value)}
              placeholder="Bu cevaba bir not bırak... (isteğe bağlı — not yazanlar 3× daha hızlı eşleşir)"
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '12px',
                backgroundColor: '#0b0a12',
                border: '1px solid rgba(214, 180, 108, 0.35)',
                color: '#f2efe9',
                fontSize: '14px',
                lineHeight: 1.5,
                resize: 'none',
                boxSizing: 'border-box',
              }}
            />

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                disabled={sendingLike}
                onClick={() => handleSubmitLike('like')}
                style={{
                  flex: 2,
                  padding: '13px 16px',
                  borderRadius: '12px',
                  backgroundColor: '#e1697c',
                  color: '#09080d',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '14px',
                  cursor: sendingLike ? 'wait' : 'pointer',
                }}
              >
                {sendingLike ? 'Gönderiliyor...' : likeNote.trim() ? '♥ Notla Beğen' : '♥ Beğen & Gönder'}
              </button>
              <button
                type="button"
                disabled={sendingLike || !roseAvailable}
                onClick={() => handleSubmitLike('rose')}
                title="Günlük 1 ücretsiz Kozmik Yıldız: Seni karşı tarafın listesinde en üste taşır"
                style={{
                  flex: 1,
                  padding: '13px 10px',
                  borderRadius: '12px',
                  backgroundColor: roseAvailable ? '#d6b46c' : '#1b1827',
                  color: roseAvailable ? '#09080d' : '#6e6a78',
                  border: roseAvailable ? 'none' : '1px solid rgba(242, 239, 233, 0.1)',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  cursor: sendingLike || !roseAvailable ? 'not-allowed' : 'pointer',
                }}
              >
                {roseAvailable ? '✦ Yıldız (1)' : '✦ 24s Bekle'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EŞLEŞME KUTLAMA EKRANI */}
      {celebrationMatch && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1250,
            backgroundColor: 'rgba(5, 4, 9, 0.9)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '420px',
              backgroundColor: '#13111d',
              border: '1px solid rgba(214, 180, 108, 0.6)',
              borderRadius: '22px',
              padding: '28px 22px',
              textAlign: 'center',
              boxShadow: '0 24px 64px rgba(0,0,0,0.85)',
            }}
          >
            <div style={{ fontSize: '11.5px', letterSpacing: '0.16em', color: '#6fa894', fontWeight: 700, marginBottom: '8px' }}>
              {celebrationMatch.session.is_real_user ? '✦ KARŞILIKLI CANLI EŞLEŞME' : '✦ FREKANS EŞLEŞMESİ'}
            </div>
            <h3 style={{ margin: '0 0 6px 0', fontSize: '24px', color: '#f2efe9' }}>
              ✦ {celebrationMatch.session.partner_name}
            </h3>
            <div style={{ fontSize: '13px', color: '#d6b46c', marginBottom: '12px' }}>
              {celebrationMatch.session.partner_archetype} · %{celebrationMatch.session.compatibility} Uyum
            </div>
            {celebrationMatch.matchedPrompt && (
              <div
                style={{
                  backgroundColor: '#0b0a12',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  fontSize: '12px',
                  color: '#cbd5e1',
                  marginBottom: '18px',
                }}
              >
                Ortak kıvılcım: <strong>{celebrationMatch.matchedPrompt}</strong>
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  const target = celebrationMatch;
                  setCelebrationMatch(null);
                  setActiveChat({
                    session: target.session,
                    initialMessages: target.initialMessages,
                  });
                }}
                style={{
                  width: '100%',
                  padding: '13px',
                  borderRadius: '12px',
                  backgroundColor: '#d6b46c',
                  color: '#09080d',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '14.5px',
                  cursor: 'pointer',
                }}
              >
                ✦ Anonim Sohbete Başla
              </button>
              <button
                type="button"
                onClick={() => setCelebrationMatch(null)}
                style={{
                  width: '100%',
                  padding: '11px',
                  borderRadius: '12px',
                  backgroundColor: 'transparent',
                  color: '#9e99a8',
                  border: '1px solid rgba(242, 239, 233, 0.14)',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Keşfetmeye Devam Et
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
