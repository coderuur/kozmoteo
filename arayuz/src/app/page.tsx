'use client';
import { useState, useEffect, useMemo } from 'react';
import { MatchResult, MatchSessionData, ChatMessageItem } from '../lib/types';
import { QUESTION_POOL, getRandomSample, generateRandomizedTest, pickRandomScale, ANSWER_SCALE_VARIANTS, AnswerScaleOption } from '../lib/questions';
import { compressVectorTo5D, getCategoryOrderedVector } from '../lib/dictionary';
import { playTone, playCosmicChime, startCosmicAmbient, stopCosmicAmbient, unlockAmbientAudio } from '../lib/audio';
import { getApiUrl, getAuthHeaders } from '../lib/api';

import { CosmicBackground } from '../components/CosmicBackground';
import { RadarChart } from '../components/RadarChart';
import { ArchetypeModal } from '../components/ArchetypeModal';
import { BeliefDetailModal } from '../components/BeliefDetailModal';
import { VoiceVerification } from '../components/VoiceVerification';
import { ChatRoom } from '../components/ChatRoom';
import { HingeDatingHub } from '../components/HingeDatingHub';
import { FriendsModal } from '../components/FriendsModal';
import { ModerationModal } from '../components/ModerationModal';
import { AuthModal } from '../components/AuthModal';
import { ProfileModal } from '../components/ProfileModal';
import { FooterPolicyModal } from '../components/FooterPolicyModal';
import { analyzeShadowParadox, computeShadowSelf, computeBlindSpot, computeLocalBeliefMatch } from '../lib/shadow';
import { saveEvolutionEntry } from '../lib/evolution';
import { DailyOracle } from '../components/DailyOracle';
import { ConstellationModal } from '../components/ConstellationModal';
import { SocraticTrial } from '../components/SocraticTrial';
import { DuoReportModal } from '../components/DuoReportModal';
import { SoulDuelModal } from '../components/SoulDuelModal';
import { ConfessionWallModal } from '../components/ConfessionWallModal';
import { EvolutionModal } from '../components/EvolutionModal';
import { ShadowSelfModal } from '../components/ShadowSelfModal';
import { BlindSpotModal } from '../components/BlindSpotModal';
import { DreamArchiveModal } from '../components/DreamArchiveModal';
import { CosmicCourtModal } from '../components/CosmicCourtModal';
import { getBrutalTruth, decodeSoulDuel, SoulDuelData, getHumanizedPersona } from '../lib/viral';
import { getPhilosophyDeepDive } from '../lib/philosophyData';
import { MindSigil } from '../components/MindSigil';
import { OppositeDuelModal } from '../components/OppositeDuelModal';
import { ZodiacPhilosophyModal } from '../components/ZodiacPhilosophyModal';
import { CoffeeFortuneModal } from '../components/CoffeeFortuneModal';
import { TarotCardModal } from '../components/TarotCardModal';
import { SidePortalCard } from '../components/SidePortalCards';
import { MobileBottomNav } from '../components/MobileBottomNav';
import { PortalTransitionOverlay, PortalIntroKind } from '../components/PortalTransitionOverlay';
import { BlurText, SpotlightButton, MagneticButton, FadeSlideContent } from '../components/ReactBits';
import {
  getHistoricalPersona,
  getMusicCuration,
  getTimeMood,
  getLetterCapsules,
  saveLetterCapsule,
  TimeMood,
  LetterCapsule
} from '../lib/creativeFeatures';

const PHILOSOPHY_FRAGMENTS = [
  { text: "Zihnin kalitesi, düşüncelerinin rengini belirler.", author: "Marcus Aurelius" },
  { text: "Suyun yumuşaklığı, kayanın sertliğini zamanla aşar.", author: "Laozi" },
  { text: "Ne arıyorsan, o da seni aramaktadır.", author: "Mevlana" },
  { text: "Kışın ortasında, içimde yenilmez bir yaz olduğunu öğrendim.", author: "Albert Camus" },
  { text: "İnsan özgürlüğünü, neyin elinde olduğunu bildiği an kazanır.", author: "Epiktetos" },
  { text: "Ne biliyorum ki? Bilgelik, şüpheyle dürüst kalabilmektir.", author: "Michel de Montaigne" },
  { text: "Bizler, evrenin kendi kendini tanımasının bir yoluyuz.", author: "Carl Sagan" },
  { text: "İlim ilim bilmektir, ilim kendin bilmektir.", author: "Yunus Emre" },
  { text: "Ağlamamak, gülmemek, küçümsememek; yalnızca anlamak.", author: "Baruch Spinoza" },
  { text: "Kendi içine dön ve bak; fazlalıkları yonttukça öz görünür.", author: "Plotinos" },
  { text: "Dünyayı gez, ama kendi kalbinin sınırlarından içeri hiç girmemişsen yolun eksiktir.", author: "Seneca" },
  { text: "Düşünmek zor iş, o yüzden çoğu insan yargılamayı seçer.", author: "Carl Jung" },
  { text: "Beni öldürmeyen acı değil, cevapsız bıraktığım sorular güçsüzleştirir.", author: "Friedrich Nietzsche" },
  { text: "Gerçeği arayanların dostu ol, gerçeği bulduğunu iddia edenlerden ise sakın.", author: "André Gide" },
  { text: "İnsan başkalarının gözünde bir hikaye, kendi sessizliğinde ise bir sorudur.", author: "Jean-Paul Sartre" },
  { text: "Otururken sadece otur, yürürken sadece yürü; zihni ikiye bölme.", author: "Zen Atasözü" },
  { text: "Dünya benim dışımda değil, bana bakan pencerenin şekline göre kurulur.", author: "Arthur Schopenhauer" },
  { text: "Güneşin önünden çekil de karanlık kendi gölgesini tanısın.", author: "Sinoplu Diyojen" },
  { text: "Mutluluk, dışarıdaki fırtınayı durdurmak değil; içerideki rıhtımı sağlam kurmaktır.", author: "Epiküros" },
  { text: "Söylenmeyen söz kalbin sahibi, söylenen söz ise kalbin misafiridir.", author: "Hacı Bektaş-ı Veli" },
  { text: "Merak ve şüphe ölmediği sürece insan zihni hep genç kalır.", author: "Bertrand Russell" },
  { text: "Bilge kişi, fırtınayı suçlamak yerine yelkenini rüzgara göre ayarlar.", author: "Konfüçyüs" },
  { text: "Hakikat bir ayna değil, her insanın kendi yüzüyle karşılaştığı duru bir sudur.", author: "Hermann Hesse" },
  { text: "Acı geçicidir, ama acının sende açtığı derinlik ömür boyu kalır.", author: "Fyodor Dostoyevski" },
  { text: "Başka birinin izinden giden kendi yolunu hiç açamaz.", author: "Simone de Beauvoir" },
  { text: "İnsan doğaya hükmettiği kadar değil, onu dinlediği kadar olgunlaşır.", author: "Henry David Thoreau" },
  { text: "Zihin sakinleştiğinde, evrenin gürültüsü bile bir armoniye dönüşür.", author: "Siddhartha Gautama" },
  { text: "Herkes aynı gökyüzüne bakar ama kimse aynı anlamı görmez.", author: "Herakleitos" },
  { text: "Önemli olan başına ne geldiği değil, onunla zihninde ne inşa ettiğindir.", author: "Viktor Frankl" },
  { text: "Karanlıktan şikayet etmek yerine küçük bir kandil yakmak yeterlidir.", author: "Zerdüşt Öğretisi" },
  { text: "Hiçbir şey yoktan var olmaz ve hiçbir şey tamamen yokluğa gitmez.", author: "Lucretius" },
  { text: "Soru sorma cesareti olmayan zihin, başkalarının cevaplarında kiracı kalır.", author: "René Descartes" },
  { text: "Hayat ileri doğru yaşanır ama ancak geriye dönüp düşününce anlaşılır.", author: "Søren Kierkegaard" },
  { text: "Ölümden korkmak, henüz elimizde olan bu eşsiz günü çaldırmaktır.", author: "Michel de Montaigne" },
  { text: "Sadece iki gün hata yapmayız: doğduğumuz gün ve ölüp gittiğimiz gün.", author: "Sadi Şirazi" },
  { text: "Ruhunun rengi, gizli kaldığında kim olduğunu belirler.", author: "Platon" },
  { text: "Bir dağ gibi düşünmeyi öğrendiğinde, doğayla kurduğun bağ sonsuza dek değişir.", author: "Aldo Leopold" },
  { text: "Bilgi, kanıtın ağırlığı kadar değer taşır; fazlası tahmin değil önyargıdır.", author: "David Hume" },
  { text: "İnsan kendi değerini seçtiği eylemlerle imzalar, yalnızca niyetleriyle değil.", author: "Aristoteles" },
  { text: "Yol yürüyenin niyetine göre açılır; niyetin berraksa karanlık bile geçit verir.", author: "Şems-i Tebrizi" },
];

export default function Home() {
  const [testType, setTestType] = useState<'short' | 'medium' | 'long' | null>(null);
  const [currentQuestions, setCurrentQuestions] = useState<string[]>([]);
  const [currentDilemmas, setCurrentDilemmas] = useState<any[]>([]);
  const [vector, setVector] = useState<number[]>([]);
  const [categoryMap, setCategoryMap] = useState<number[]>([]);
  const [activeScale, setActiveScale] = useState<AnswerScaleOption[]>(ANSWER_SCALE_VARIANTS[0]);
  const [personalSignature, setPersonalSignature] = useState<string>('');
  const [fragmentIndex, setFragmentIndex] = useState<number>(0);
  const [dilemmaVector, setDilemmaVector] = useState<number[]>([]);
  const [result, setResult] = useState<MatchResult | null>(null);
  const [pastVector, setPastVector] = useState<number[] | null>(null);

  // Kullanıcı Oturumu & Kozmik Pasaport
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Günün İkilemi & Canlı Zihinler Gökyüzü Modalları
  const [showOracle, setShowOracle] = useState(false);
  const [showConstellation, setShowConstellation] = useState(false);
  const [showDeepLab, setShowDeepLab] = useState(false);

  // Viral & Organik Büyüme Modalları
  const [showDuoReport, setShowDuoReport] = useState(false);
  const [showDuelModal, setShowDuelModal] = useState(false);
  const [activeDuel, setActiveDuel] = useState<SoulDuelData | null>(null);
  const [showConfessionWall, setShowConfessionWall] = useState(false);
  const [topWhisper, setTopWhisper] = useState<{ text: string; echoCount: number } | null>(null);

  // v2.0 Yeni Kompleks Katmanlar
  const [showEvolution, setShowEvolution] = useState(false);
  const [showShadowSelf, setShowShadowSelf] = useState(false);
  const [showBlindSpot, setShowBlindSpot] = useState(false);
  const [showDreamArchive, setShowDreamArchive] = useState(false);
  const [showCosmicCourt, setShowCosmicCourt] = useState(false);
  const [showOppositeDuel, setShowOppositeDuel] = useState(false);
  const [showZodiacModal, setShowZodiacModal] = useState(false);
  const [showCoffeeModal, setShowCoffeeModal] = useState(false);
  const [showTarotModal, setShowTarotModal] = useState(false);
  const [showHingeHub, setShowHingeHub] = useState(false);
  const [activePortalIntro, setActivePortalIntro] = useState<PortalIntroKind | null>(null);
  const [selectedZodiac, setSelectedZodiac] = useState<string | null>(null);

  // Test Ortası Sinyali (Test yarıda bırakılmasın diye nazik işaret)
  const [midTestSignal, setMidTestSignal] = useState<string | null>(null);
  const [midSignalFading, setMidSignalFading] = useState(false);
  const [hasShownMidSignal, setHasShownMidSignal] = useState(false);

  // Gece 03:00 Modu & Kendine Mektup Kapsülü
  const [timeMood, setTimeMood] = useState<TimeMood | null>(null);
  const [capsules, setCapsules] = useState<LetterCapsule[]>([]);
  const [capsuleText, setCapsuleText] = useState('');
  const [capsuleDays, setCapsuleDays] = useState<30 | 180>(30);
  const [capsuleSavedToast, setCapsuleSavedToast] = useState(false);

  // Stepper / Kart Modu
  const [viewMode, setViewMode] = useState<'stepper' | 'list'>('stepper');
  const [currentStep, setCurrentStep] = useState(0);

  // Yarıda Kalan Testi Kurtarma (Auto-Save)
  const [hasSavedDraft, setHasSavedDraft] = useState(false);

  // Duo / Arkadaş Eşleştirme Linki
  const [duoInvite, setDuoInvite] = useState<{ code: string; archetype: string; percentage: number } | null>(null);
  const [copyToast, setCopyToast] = useState<string | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [showArchetype, setShowArchetype] = useState(false);
  const soundEnabled = true;

  // Sosyal Tanışma & Anonim Ağ Durumları
  const [socialStep, setSocialStep] = useState<
    'none' | 'opt-in' | 'intent' | 'user-gender' | 'voice-verify' | 'target-gender' | 'belief-preference' | 'matching' | 'no-match' | 'matched' | 'chat' | 'revealed'
  >('none');
  const [intent, setIntent] = useState<'friend' | 'flirt' | null>(null);
  const [excludedPartners, setExcludedPartners] = useState<string[]>([]);
  const [showFriendsModal, setShowFriendsModal] = useState(false);
  const [friendsFocusDmId, setFriendsFocusDmId] = useState<string | null>(null);
  const [pendingFriendCount, setPendingFriendCount] = useState(0);
  const [guestSocialHandle, setGuestSocialHandle] = useState('KozmikYolcu');
  const [showModerationModal, setShowModerationModal] = useState(false);
  const [moderationOpenCount, setModerationOpenCount] = useState(0);

  const isUgurModerator = (currentUser?.username || '').trim().toLowerCase() === 'ugur';

  useEffect(() => {
    if (!isUgurModerator || !authToken) {
      setModerationOpenCount(0);
      return;
    }
    fetch(`${getApiUrl()}/api/moderation/inbox`, {
      headers: { Authorization: `Bearer ${authToken}` },
      cache: 'no-store',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.open_count === 'number') {
          setModerationOpenCount(data.open_count);
        }
      })
      .catch(() => {});
  }, [isUgurModerator, authToken]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('kozmo_social_handle');
      if (saved && saved.trim()) {
        setGuestSocialHandle(saved.trim());
      } else {
        const generated = `Yolcu_${Math.random().toString(36).slice(2, 6)}`;
        localStorage.setItem('kozmo_social_handle', generated);
        setGuestSocialHandle(generated);
      }
    } catch {}
  }, []);

  const activeSocialUsername = currentUser?.username || guestSocialHandle;

  const refreshFriendRequestsCount = async (handle?: string) => {
    const targetHandle = (handle || activeSocialUsername || '').trim();
    if (!targetHandle) return;
    try {
      const res = await fetch(`${getApiUrl()}/api/friends/list?username=${encodeURIComponent(targetHandle)}`, {
        headers: getAuthHeaders(),
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        setPendingFriendCount(Array.isArray(data.incoming_requests) ? data.incoming_requests.length : 0);
      }
    } catch {}
  };

  useEffect(() => {
    refreshFriendRequestsCount(activeSocialUsername);
  }, [activeSocialUsername]);
  const [userGender, setUserGender] = useState<'male' | 'female' | null>(null);
  const [targetGender, setTargetGender] = useState<'male' | 'female' | 'any'>('any');
  const [matchPref, setMatchPref] = useState<'similar' | 'opposite'>('similar');
  const [queueSecondsLeft, setQueueSecondsLeft] = useState<number>(25);
  const [queueCount, setQueueCount] = useState<number>(1);
  const [queueTicketId, setQueueTicketId] = useState<string | null>(null);

  // Eşleşme ve Sohbet Odası State'leri
  const [matchSession, setMatchSession] = useState<MatchSessionData | null>(null);
  const [initialMessages, setInitialMessages] = useState<ChatMessageItem[]>([]);

  // İkili Arkadaşlık Kodu
  const [partnerCode, setPartnerCode] = useState("");
  const [duoResult, setDuoResult] = useState<number[] | null>(null);

  // Yapay Zeka Kozmik Okuma & Eşleşme Yükleme Durumu
  const [aiReading, setAiReading] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isCalculatingMatch, setIsCalculatingMatch] = useState(false);

  // Toplam Soru Sayısı
  const totalQuestions = (currentQuestions.length || 0) + (currentDilemmas.length || 0);

  // Sayfa yüklendiğinde hafızadaki son durumu yükle, URL duo parametresini tara ve Render'ı uyandır
  useEffect(() => {
    // Zaman bazlı mod, rastgele fragman ve yerel mektup kapsülleri
    try {
      const now = new Date();
      setFragmentIndex(Math.floor(Math.random() * PHILOSOPHY_FRAGMENTS.length));
      setTimeMood(getTimeMood(now.getHours()));
      setCapsules(getLetterCapsules());
    } catch {}

    // 0. Oturum Kontrolü (Token & Kullanıcı)
    try {
      const token = localStorage.getItem('kozmo_auth_token');
      const user = localStorage.getItem('kozmo_user');
      if (token && user) {
        setAuthToken(token);
        setCurrentUser(JSON.parse(user));
      }
    } catch (e) {}

    // 1. Geçmiş Vektör
    const saved = localStorage.getItem('kozmo_past_vector');
    if (saved) {
      try { setPastVector(JSON.parse(saved)); } catch (e) {}
    }

    // 2. Yarıda Kalan Test Kontrolü
    const draft = localStorage.getItem('kozmo_active_draft');
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        if (parsed.currentQuestions && parsed.currentQuestions.length > 0) {
          setHasSavedDraft(true);
        }
      } catch (e) {}
    }

    // 3. URL Parametrelerinden Duo Daveti Kontrolü (?duo=10HANE&archetype=...)
    try {
      const params = new URLSearchParams(window.location.search);
      const duoCode = params.get('duo');
      if (duoCode && duoCode.length === 10 && /^\d+$/.test(duoCode)) {
        const archetype = params.get('archetype') || 'Kozmik Yolcu';
        const pct = parseInt(params.get('pct') || '100');
        setDuoInvite({ code: duoCode, archetype, percentage: pct });
        setPartnerCode(duoCode);
      }

      // 3.5. URL Parametrelerinden Felsefi Meydan Okuma (?duel=BASE64)
      const duelToken = params.get('duel');
      if (duelToken) {
        const decoded = decodeSoulDuel(duelToken);
        if (decoded) {
          setActiveDuel(decoded);
        }
      }
    } catch (e) {}

    // 4. Render Cold Start sessiz ping + En çok yankılanan fısıltıyı çek
    try {
      fetch(`${getApiUrl()}/health`).catch(() => {});
    } catch {
      // sessiz geç
    }

    try {
      const cachedTop = localStorage.getItem('kozmo_top_whisper');
      if (cachedTop) {
        const parsed = JSON.parse(cachedTop);
        if (parsed && typeof parsed.text === 'string' && parsed.text.trim()) {
          setTopWhisper({ text: parsed.text.trim(), echoCount: Number(parsed.echoCount || 0) });
        }
      }
    } catch {}

    // 5. Rahatlatıcı arka plan müziğini başlat (otomatik veya ilk kullanıcı etkileşiminde açılır)
    let audioDisposed = false;
    const audioUnlockEvents = ['pointerdown', 'touchstart', 'keydown', 'click'] as const;

    const detachAudioListeners = () => {
      audioUnlockEvents.forEach((ev) => window.removeEventListener(ev, unlockAudio));
    };

    const unlockAudio = () => {
      unlockAmbientAudio().then((started) => {
        if (audioDisposed) {
          stopCosmicAmbient();
          detachAudioListeners();
          return;
        }
        if (started) {
          detachAudioListeners();
        }
      });
    };

    if (!startCosmicAmbient()) {
      audioUnlockEvents.forEach((ev) => window.addEventListener(ev, unlockAudio, { passive: true }));
    }

    return () => {
      audioDisposed = true;
      detachAudioListeners();
      stopCosmicAmbient();
    };
  }, []);

  // Yarıda Kalan Testi Geri Yükle
  const resumeDraft = () => {
    try {
      const draft = localStorage.getItem('kozmo_active_draft');
      if (draft) {
        const parsed = JSON.parse(draft);
        setTestType(parsed.testType);
        setCurrentQuestions(parsed.currentQuestions);
        setCurrentDilemmas(parsed.currentDilemmas);
        setVector(parsed.vector);
        if (Array.isArray(parsed.categoryMap)) setCategoryMap(parsed.categoryMap);
        setDilemmaVector(parsed.dilemmaVector);
        setCurrentStep(parsed.currentStep || 0);
        setHasSavedDraft(false);
        playTone(520, 'sine', 0.5, soundEnabled);
      }
    } catch (e) {
      localStorage.removeItem('kozmo_active_draft');
      setHasSavedDraft(false);
    }
  };

  const discardDraft = () => {
    localStorage.removeItem('kozmo_active_draft');
    setHasSavedDraft(false);
  };

  // Test Çözülürken Otomatik Kaydet (Auto-Save)
  useEffect(() => {
    if (testType && !result && currentQuestions.length > 0) {
      try {
        localStorage.setItem('kozmo_active_draft', JSON.stringify({
          testType,
          currentQuestions,
          currentDilemmas,
          vector,
          categoryMap,
          dilemmaVector,
          currentStep
        }));
      } catch (e) {}
    }
  }, [testType, result, currentQuestions, currentDilemmas, vector, categoryMap, dilemmaVector, currentStep]);

  // Modal açıkken arka plan kaydırmasını kilitle
  useEffect(() => {
    const isAnyModalOpen = Boolean(
      showArchetype || showModal || showAuth || showProfile || showPolicy ||
      showOracle || showConstellation || showDuoReport || showDuelModal || activeDuel || showConfessionWall ||
      showEvolution || showShadowSelf || showBlindSpot || showDreamArchive || showCosmicCourt ||
      showOppositeDuel || showZodiacModal || showCoffeeModal || showTarotModal || showHingeHub || activePortalIntro
    );
    if (isAnyModalOpen) {
      document.documentElement.dataset.modalOpen = 'true';
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      delete document.documentElement.dataset.modalOpen;
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
    window.dispatchEvent(new Event('kozmo-modal-toggle'));
    return () => {
      delete document.documentElement.dataset.modalOpen;
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      window.dispatchEvent(new Event('kozmo-modal-toggle'));
    };
  }, [
    showArchetype, showModal, showAuth, showProfile, showPolicy,
    showOracle, showConstellation, showDuoReport, showDuelModal, activeDuel, showConfessionWall,
    showEvolution, showShadowSelf, showBlindSpot, showDreamArchive, showCosmicCourt,
    showOppositeDuel, showZodiacModal, showCoffeeModal, showTarotModal, showHingeHub, activePortalIntro
  ]);

  // Test Ortası Anlık Zihin Sinyali (Test yarıda bırakılmasın diye nazik merak uyandırıcı)
  useEffect(() => {
    if (!testType || result || hasShownMidSignal || currentQuestions.length === 0) return;
    const halfway = Math.floor(currentQuestions.length / 2);
    if (currentStep === halfway) {
      const vec5d = compressVectorTo5D(vector, categoryMap);
      const dims = [
        { val: vec5d[0], msg: 'Zihnindeki işaretler: Yüksek düzen ve kaynak arayışı sinyali belirginleşiyor.' },
        { val: vec5d[1], msg: 'Zihnindeki işaretler: İçsel disiplin ve ritüel eğilimi dikkat çekiyor.' },
        { val: vec5d[2], msg: 'Zihnindeki işaretler: Ölüm sonrası ve sonsuzluk algın oldukça derin.' },
        { val: vec5d[3], msg: 'Zihnindeki işaretler: Köklü ilkeler ile özgür sorgulama arasında keskin bir denge var.' },
        { val: vec5d[4], msg: 'Zihnindeki işaretler: Doğa ile bütünlük ve kozmik aidiyet hissin öne çıkıyor.' },
      ].sort((a, b) => b.val - a.val);
      setHasShownMidSignal(true);
      setMidTestSignal(dims[0].msg);
    }
  }, [testType, result, currentStep, currentQuestions.length, hasShownMidSignal, vector, categoryMap]);

  // Test Ortası Sinyali: göründükten 2 saniye sonra yumuşakça kaybolur
  useEffect(() => {
    if (!midTestSignal) {
      setMidSignalFading(false);
      return;
    }
    setMidSignalFading(false);
    const fadeTimer = window.setTimeout(() => setMidSignalFading(true), 2000);
    const clearTimer = window.setTimeout(() => {
      setMidTestSignal(null);
      setMidSignalFading(false);
    }, 2300);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(clearTimer);
    };
  }, [midTestSignal]);

  // En çok yankılanan fısıltıyı sunucudan canlı çek (ilk açılışta ve Fısıltılar kapandığında güncellenir)
  useEffect(() => {
    if (showConfessionWall) return;
    let active = true;
    const loadTopWhisper = async () => {
      try {
        const res = await fetch(`${getApiUrl()}/api/confessions`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        const list = Array.isArray(data?.confessions) ? data.confessions : [];
        if (!active) return;
        if (list.length === 0) {
          setTopWhisper(null);
          localStorage.removeItem('kozmo_top_whisper');
          return;
        }
        const sorted = [...list].sort((a: any, b: any) => Number(b.echoCount || 0) - Number(a.echoCount || 0));
        const best = sorted[0];
        if (best && typeof best.text === 'string' && best.text.trim()) {
          const payload = { text: best.text.trim(), echoCount: Number(best.echoCount || 0) };
          setTopWhisper(payload);
          try {
            localStorage.setItem('kozmo_top_whisper', JSON.stringify(payload));
          } catch {}
        }
      } catch {
        // Ağ geçici kapalıysa önbellekteki en çok yankılanan söz kalır
      }
    };
    loadTopWhisper();
    return () => {
      active = false;
    };
  }, [showConfessionWall]);

  // Test Seçimi ve Soru Üretimi (Tekrarsız Fisher-Yates)
  const handleTestSelection = (type: 'short' | 'medium' | 'long') => {
    playTone(432, 'triangle', 0.8, soundEnabled);
    setTestType(type);
    setResult(null);
    setSocialStep('none');
    setDuoResult(null);
    setAiReading(null);
    setCurrentStep(0);
    setHasSavedDraft(false);
    setHasShownMidSignal(false);
    setMidTestSignal(null);

    let totalQuestionCount = 12;
    let dilemmaCount = 1;
    if (type === 'medium') { totalQuestionCount = 24; dilemmaCount = 2; }
    if (type === 'long') { totalQuestionCount = 36; dilemmaCount = 3; }

    const { questions: generatedQuestions, categoryMap: newCategoryMap, dilemmas } = generateRandomizedTest(totalQuestionCount, dilemmaCount);

    setActiveScale(pickRandomScale());
    setPersonalSignature(`KZ-${Math.random().toString(36).substring(2, 6).toUpperCase()}`);
    setCurrentQuestions(generatedQuestions);
    setCategoryMap(newCategoryMap);
    setCurrentDilemmas(dilemmas);
    setVector(new Array(generatedQuestions.length).fill(0.5));
    setDilemmaVector(new Array(dilemmas.length).fill(0.5));
  };

  const handleSliderChange = (index: number, value: string) => {
    const newVector = [...vector];
    newVector[index] = parseFloat(value);
    setVector(newVector);
  };

  const handleDilemmaChange = (index: number, value: number) => {
    const newDV = [...dilemmaVector];
    newDV[index] = value;
    setDilemmaVector(newDV);
  };

  const calculateMatch = async () => {
    if (isCalculatingMatch) return;
    setIsCalculatingMatch(true);
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      playTone(528, 'sine', 1.5, soundEnabled);
      const vector5D = compressVectorTo5D(vector, categoryMap);

      let data: MatchResult | null = null;
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 2800);

      try {
        const response = await fetch(`${getApiUrl()}/api/match/religion`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_vector: vector5D, test_type: testType }),
          signal: controller.signal
        });
        if (response.ok) {
          data = await response.json();
        }
      } catch {
        // Render uykudaysa veya geciktiyse anında yerel 5D motora düş
      } finally {
        window.clearTimeout(timeoutId);
      }

      if (!data) {
        const local = computeLocalBeliefMatch(vector5D);
        const deep = getPhilosophyDeepDive(local.belief_name);
        data = {
          ...local,
          description: deep?.motto || local.description,
          details: deep?.extended_essay?.[0] || local.details,
          quotes: deep?.quotes?.map((q) => `"${q.quote}" — ${q.author}`) || [],
          figures: deep?.quotes?.map((q) => q.author).filter((v, i, a) => a.indexOf(v) === i) || [],
          books: deep?.books || [],
          movies: deep?.movies || [],
          extended_essay: deep?.extended_essay || [],
        };
      }

      setResult(data);
      playCosmicChime(soundEnabled);
      localStorage.setItem('kozmo_past_vector', JSON.stringify(vector5D));
      localStorage.removeItem('kozmo_active_draft');

      // v2.0: Felsefi Evrim Haritasına kaydet
      saveEvolutionEntry({
        archetype: data.archetype,
        belief_name: data.belief_name,
        similarity_percentage: data.similarity_percentage,
        vector_5d: vector5D,
        test_type: testType || 'short'
      });

      // Eğer bir arkadaş davetiyle geldiyse doğrudan otomatik eşleştir
      if (partnerCode && partnerCode.length === 10) {
        const decoded = partnerCode.match(/.{1,2}/g)?.map(n => parseInt(n) / 100);
        if (decoded && decoded.length === 5) {
          setDuoResult(decoded);
        }
      }
    } finally {
      setIsCalculatingMatch(false);
    }
  };

  const fetchAiReading = async () => {
    if (!result) return;
    setIsAiLoading(true);
    playTone(580, 'sine', 1.0, soundEnabled);
    try {
      const response = await fetch(`${getApiUrl()}/api/ai-reading`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          archetype: result.archetype,
          similarity: result.similarity_percentage,
          vector: compressVectorTo5D(vector, categoryMap)
        })
      });
      const data = await response.json();
      setAiReading(data.reading);
      playTone(720, 'sine', 1.2, soundEnabled);
    } catch (err) {
      setAiReading("Kozmik bağ zayıf... Yıldızlar şu an yanıt vermiyor.");
    }
    setIsAiLoading(false);
  };

  // Canlı Kuyruk: 25 saniye gerçek insan ara, bulunamazsa açıkça sor
  const openMatchedSession = (data: MatchSessionData) => {
    setMatchSession(data);
    setInitialMessages([{
      id: 'm-1',
      sender: data.is_real_user ? 'system' : 'partner',
      sender_name: data.is_real_user ? 'Kozmos Ağı' : 'Anonim Yolcu',
      text: data.greeting,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);
    playCosmicChime(soundEnabled);
    setSocialStep('matched');
  };

  const leaveLiveQueue = async (ticketId?: string | null) => {
    const tid = ticketId || queueTicketId;
    if (!tid) return;
    setQueueTicketId(null);
    try {
      await fetch(`${getApiUrl()}/api/match/queue/leave/${encodeURIComponent(tid)}`, { method: 'POST' });
    } catch {}
  };

  const startMatching = async (pref: 'similar' | 'opposite', excludeOverride?: string[]) => {
    setMatchPref(pref);
    setQueueSecondsLeft(25);
    setQueueCount(1);
    setSocialStep('matching');
    playTone(432, 'triangle', 1.4, soundEnabled);

    const excludeList = excludeOverride ?? excludedPartners;
    const ticketId = `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    setQueueTicketId(ticketId);

    try {
      const res = await fetch(`${getApiUrl()}/api/match/queue/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticket_id: ticketId,
          username: activeSocialUsername,
          archetype: result?.archetype || 'KOZMİK YOLCU',
          gender: userGender || 'male',
          target_gender: targetGender,
          intent: intent || 'friend',
          preference: pref,
          vector: compressVectorTo5D(vector, categoryMap),
          exclude_partners: excludeList.slice(-20)
        })
      });
      const data = await res.json();
      if (res.ok && data.status === 'matched' && data.session) {
        setQueueTicketId(null);
        openMatchedSession(data.session);
        return;
      }
      if (res.ok && data.status === 'waiting') {
        setQueueCount(Number(data.queue_count || 1));
        return;
      }
      throw new Error('Kuyruk bağlantı hatası');
    } catch {
      setQueueTicketId(null);
      setSocialStep('no-match');
    }
  };

  // Canlı kuyruk polling + 25 saniye geri sayım
  useEffect(() => {
    if (socialStep !== 'matching' || !queueTicketId) return;

    let cancelled = false;
    const countdownTimer = window.setInterval(() => {
      setQueueSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(countdownTimer);
          if (!cancelled) {
            leaveLiveQueue(queueTicketId);
            setSocialStep('no-match');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const pollTimer = window.setInterval(async () => {
      if (cancelled) return;
      try {
        const res = await fetch(`${getApiUrl()}/api/match/queue/status/${encodeURIComponent(queueTicketId)}`, {
          cache: 'no-store'
        });
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        if (data.status === 'matched' && data.session) {
          window.clearInterval(countdownTimer);
          window.clearInterval(pollTimer);
          setQueueTicketId(null);
          openMatchedSession(data.session);
        } else if (typeof data.queue_count === 'number') {
          setQueueCount(data.queue_count);
        }
      } catch {}
    }, 2500);

    return () => {
      cancelled = true;
      window.clearInterval(countdownTimer);
      window.clearInterval(pollTimer);
    };
  }, [socialStep, queueTicketId]);

  // Kullanıcının açık seçimiyle Yapay Yolcu sohbetini başlat
  const startAiCompanionChat = async () => {
    await leaveLiveQueue();
    setSocialStep('matching');
    setQueueTicketId(null);
    playTone(432, 'triangle', 1.2, soundEnabled);
    try {
      const res = await fetch(`${getApiUrl()}/api/match/anonymous`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: activeSocialUsername,
          archetype: result?.archetype || 'KOZMİK YOLCU',
          gender: userGender || 'male',
          target_gender: targetGender,
          intent: intent || 'friend',
          preference: matchPref,
          vector: compressVectorTo5D(vector, categoryMap),
          exclude_partners: excludedPartners.slice(-20)
        })
      });
      const data = await res.json();
      if (res.ok && data.session_id) {
        openMatchedSession(data);
      } else {
        throw new Error('Eşleşme sunucu hatası');
      }
    } catch {
      openMatchedSession({
        session_id: 'kozmo_yerel',
        partner_name: 'Kozmik Yolcu #482',
        partner_archetype: 'AKIŞIN USTASI',
        partner_gender: targetGender === 'female' ? 'female' : 'male',
        compatibility: 93,
        is_real_user: false,
        greeting: 'Selam yolcu, hoş geldin. Test sonucu nasıl hissettirdi?'
      });
    }
  };

  const answeredCount = vector.filter(v => v !== 0.5).length;
  const certainty = Math.min(100, Math.round((answeredCount / (vector.length || 1)) * 100));

  const myDuoCode = useMemo(() => {
    if (vector.length === 0) return "";
    const compressed = compressVectorTo5D(vector, categoryMap);
    return compressed.map(n => {
      const val = Math.min(99, Math.max(0, Math.round(n * 100)));
      return val.toString().padStart(2, '0');
    }).join('');
  }, [vector]);

  // Tek Tıkla Viral Duo Linki Kopyalama
  const handleCopyDuoLink = () => {
    if (!result || !myDuoCode) return;
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://kozmoss.vercel.app';
    const link = `${origin}/?duo=${myDuoCode}&archetype=${encodeURIComponent(result.archetype)}&pct=${result.similarity_percentage}`;
    
    if (navigator.clipboard) {
      navigator.clipboard.writeText(link).then(() => {
        setCopyToast('✓ Duo Bağlantısı Kopyalandı! Arkadaşına gönder.');
        playTone(680, 'sine', 0.4, soundEnabled);
        setTimeout(() => setCopyToast(null), 3500);
      });
    } else {
      prompt("Duo Linkini Kopyala:", link);
    }
  };

  // Kozmik Pasaporta Test Sonucu Kaydetme
  const handleSaveResultToPassport = async (passedToken?: string, passedUser?: any) => {
    if (!result) return;
    const activeToken = passedToken || authToken;
    const activeUser = passedUser || currentUser;

    if (!activeToken || !activeUser) {
      setShowAuth(true);
      return;
    }

    try {
      const res = await fetch(`${getApiUrl()}/api/user/save-result`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${activeToken}`
        },
        body: JSON.stringify({
          test_type: testType || 'short',
          archetype: result.archetype,
          similarity_percentage: result.similarity_percentage,
          belief_name: result.belief_name,
          vector_5d: compressVectorTo5D(vector, categoryMap)
        })
      });
      if (res.ok) {
        setSaveToast('✓ Sonuç Kozmik Pasaportuna Başarıyla Kaydedildi!');
        playCosmicChime(soundEnabled);
        setTimeout(() => setSaveToast(null), 3500);
      }
    } catch (e) {
      alert("Sonuç kaydedilirken ağ hatası oluştu.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('kozmo_auth_token');
    localStorage.removeItem('kozmo_user');
    setAuthToken(null);
    setCurrentUser(null);
    setShowProfile(false);
    playTone(340, 'sine', 0.3, soundEnabled);
  };

  const handleDuoSync = () => {
    try {
      if (partnerCode.length !== 10 || !/^\d+$/.test(partnerCode)) {
        alert("Hata: Partner kodu tam olarak 10 haneli sayısal bir kod olmalıdır.");
        return;
      }
      const decoded = partnerCode.match(/.{1,2}/g)?.map(n => parseInt(n) / 100);
      if (decoded && decoded.length === 5) {
        setDuoResult(decoded);
        playCosmicChime(soundEnabled);
      } else {
        alert("Geçersiz veya bozuk partner kodu.");
      }
    } catch (e) {
      alert("Geçersiz Kod!");
    }
  };

  const duoCompatibilityScore = duoResult && result ?
    Math.round(100 - (compressVectorTo5D(vector, categoryMap).reduce((acc, val, i) => acc + Math.abs(val - duoResult[i]), 0) / 5 * 100))
    : 0;

  const duoAnalysis = useMemo(() => {
    if (!duoResult || vector.length === 0) return null;
    const myCompressed = compressVectorTo5D(vector, categoryMap);
    const axes = ["Tektanrıcılık", "Ritüelizm", "Ölüm Sonrası", "Metin/Dogma", "Doğa Bütünlüğü"];
    const diffs = myCompressed.map((val, i) => ({ axis: axes[i], diff: Math.abs(val - duoResult[i]) }));
    diffs.sort((a, b) => a.diff - b.diff);
    return { strongestBond: diffs[0].axis, potentialConflict: diffs[4].axis };
  }, [duoResult, vector]);

  // Kozmik Gölge & Bilinçaltı Çelişki Raporu
  const shadowParadox = useMemo(() => {
    if (!result || vector.length === 0) return null;
    return analyzeShadowParadox(compressVectorTo5D(vector, categoryMap));
  }, [result, vector]);

  return (
    <div
      className={
        !testType && !result
          ? 'kozmo-page kozmo-page-landing'
          : testType && !result && viewMode === 'stepper'
          ? 'kozmo-page kozmo-page-quiz'
          : 'kozmo-page'
      }
      style={{ minHeight: '100vh', backgroundColor: '#09080d', color: '#f2efe9', position: 'relative' }}
    >
      {/* 🌌 Canlı Kozmik Arka Plan Parçacıkları */}
      <CosmicBackground />

      <style dangerouslySetInnerHTML={{__html: `
        .hide-scroll::-webkit-scrollbar { display: none; }
        .hide-scroll { -ms-overflow-style: none; scrollbar-width: none; }
        .pulse { animation: pulse 2s infinite; }
        .pulse-fast { animation: pulse 1s infinite; }
        @keyframes pulse { 0% { opacity: 0.7; } 50% { opacity: 1; } 100% { opacity: 0.7; } }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      `}} />

      {/* Üst Bar - 3 Sütunlu Editoryal Tasarım (Ortada Büyük KOZMOS) */}
      <header className="kozmo-header" style={{
        position: 'relative',
        zIndex: 20,
        width: '100%',
        flexShrink: 0,
        maxWidth: !testType && !result ? '1220px' : '960px',
        margin: '0 auto 10px auto'
      }}>
        {/* Sol: Giriş/Profil (Masaüstünde üstte, mobilde alt sekme barında) */}
        <div className="kozmo-header-left" style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          {currentUser ? (
            <button
              type="button"
              className="kozmo-desktop-only"
              onClick={() => setShowProfile(true)}
              style={{
                backgroundColor: 'rgba(214, 180, 108, 0.12)',
                border: '1px solid rgba(214, 180, 108, 0.4)',
                color: '#ead29c',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '11.5px',
                fontWeight: 600,
                letterSpacing: '0.2px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                maxWidth: '100%',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              Profilim · @{currentUser.username}
            </button>
          ) : (
            <button
              type="button"
              className="kozmo-desktop-only"
              onClick={() => setShowAuth(true)}
              style={{
                backgroundColor: 'rgba(214, 180, 108, 0.10)',
                border: '1px solid rgba(214, 180, 108, 0.35)',
                color: '#ead29c',
                padding: '6px 14px',
                borderRadius: '8px',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              Giriş Yap
            </button>
          )}
          <button
            type="button"
            className="kozmo-desktop-only"
            onClick={() => {
              setFriendsFocusDmId(null);
              setShowFriendsModal(true);
            }}
            style={{
              position: 'relative',
              backgroundColor: 'rgba(242, 239, 233, 0.04)',
              border: pendingFriendCount > 0 ? '1px solid rgba(214, 180, 108, 0.6)' : '1px solid rgba(242, 239, 233, 0.14)',
              color: pendingFriendCount > 0 ? '#FFE699' : '#e2e8f0',
              padding: '6px 11px',
              borderRadius: '8px',
              fontSize: '11.5px',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            <span>Arkadaşlar</span>
            {pendingFriendCount > 0 && (
              <span
                style={{
                  backgroundColor: '#d6b46c',
                  color: '#09080d',
                  borderRadius: '999px',
                  padding: '0 6px',
                  fontSize: '10px',
                  fontWeight: 800,
                  lineHeight: '16px',
                }}
              >
                {pendingFriendCount}
              </span>
            )}
          </button>
          {isUgurModerator && (
            <button
              type="button"
              onClick={() => setShowModerationModal(true)}
              style={{
                backgroundColor: 'rgba(244, 63, 94, 0.14)',
                border: '1px solid rgba(244, 63, 94, 0.48)',
                color: '#fda4af',
                padding: '6px 10px',
                borderRadius: '8px',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <span>Moderasyon</span>
              {moderationOpenCount > 0 && (
                <span
                  style={{
                    backgroundColor: '#e11d48',
                    color: '#fff',
                    borderRadius: '999px',
                    padding: '0 6px',
                    fontSize: '10px',
                    fontWeight: 800,
                    lineHeight: '16px',
                  }}
                >
                  {moderationOpenCount}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Orta: Büyük KOZMOS Başlığı */}
        <div className="kozmo-header-brand">
          <button
            type="button"
            onClick={() => {
              setTestType(null);
              setResult(null);
              setDuoResult(null);
              setSocialStep('none');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            title="Ana Menüye Dön"
            className="kozmo-serif"
            style={{
              background: 'transparent',
              border: 'none',
              padding: '2px 6px',
              cursor: 'pointer',
              fontSize: 'clamp(22px, 5.4vw, 27px)',
              letterSpacing: '5.5px',
              color: '#ead29c',
              fontWeight: 600,
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              lineHeight: 1.1
            }}
          >
            KOZMOS
          </button>
        </div>

        {/* Sağ: Fısıltılar + Günün İkilemi */}
        <div className="kozmo-header-actions">

          <button
            type="button"
            className="kozmo-desktop-only"
            onClick={() => setShowConfessionWall(true)}
            style={{
              backgroundColor: 'rgba(242, 239, 233, 0.04)',
              border: '1px solid rgba(242, 239, 233, 0.12)',
              color: '#f2efe9',
              padding: '6px 12px',
              borderRadius: '8px',
              fontSize: '11.5px',
              fontWeight: 500,
              cursor: 'pointer',
              letterSpacing: '0.2px',
              whiteSpace: 'nowrap'
            }}
          >
            Fısıltılar
          </button>

          <button
            type="button"
            onClick={() => setShowOracle(true)}
            style={{
              backgroundColor: 'rgba(242, 239, 233, 0.03)',
              border: '1px solid rgba(242, 239, 233, 0.10)',
              color: '#cbd5e1',
              padding: '6px 12px',
              borderRadius: '8px',
              fontSize: '11.5px',
              fontWeight: 500,
              cursor: 'pointer',
              letterSpacing: '0.2px',
              whiteSpace: 'nowrap'
            }}
          >
            Günün İkilemi
          </button>
        </div>
      </header>

      {/* KAYDEDILDI TOAST BILDIRIMI */}
      {saveToast && (
        <div style={{ position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)', maxWidth: '92vw', textAlign: 'center', backgroundColor: '#181523', border: '1px solid #6fa894', color: '#f2efe9', padding: '12px 20px', borderRadius: '10px', fontWeight: 600, fontSize: '13px', zIndex: 1001, boxShadow: '0 12px 32px rgba(0,0,0,0.45)' }}>
          {saveToast}
        </div>
      )}

      {/* ARKADAŞ DAVETİ KARŞILAMA BANNERI (?duo=...) */}
      {duoInvite && !result && (
        <div style={{ maxWidth: '760px', margin: '0 auto 14px auto', padding: '14px 20px', backgroundColor: '#12101a', border: '1px solid rgba(214, 180, 108, 0.34)', borderRadius: '10px', textAlign: 'center', position: 'relative', zIndex: 10, boxShadow: '0 18px 42px rgba(0, 0, 0, 0.45)' }}>
          <h4 className="kozmo-serif" style={{ margin: '0 0 6px 0', color: '#ead29c', fontSize: '17px' }}>
            Felsefi Uyum Daveti
          </h4>
          <p style={{ margin: 0, fontSize: '13px', color: '#e2e8f0', lineHeight: '1.5' }}>
            Arkadaşın seni Kozmos uyum testine çağırdı. O <strong>"{duoInvite.archetype}" (%{duoInvite.percentage})</strong> çıktı; testi tamamla, uyumunuzu gör.
          </p>
        </div>
      )}

      {/* YARIDA KALAN TESTİ KURTARMA BANNERI */}
      {hasSavedDraft && !testType && !result && (
        <div style={{ maxWidth: '760px', margin: '0 auto 14px auto', padding: '14px 20px', backgroundColor: '#12101a', border: '1px solid rgba(214, 180, 108, 0.34)', borderRadius: '10px', textAlign: 'center', position: 'relative', zIndex: 10, boxShadow: '0 18px 42px rgba(0, 0, 0, 0.45)' }}>
          <h4 className="kozmo-serif" style={{ margin: '0 0 6px 0', color: '#ead29c', fontSize: '16px' }}>
            Yarıda Kalan Bir Testin Var
          </h4>
          <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#9e99a8' }}>
            Cevapların hafızada saklandı. Sıfırdan başlamadan kaldığın sorudan devam edebilirsin.
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button
              onClick={resumeDraft}
              style={{ padding: '8px 20px', backgroundColor: '#d6b46c', color: '#09080d', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}
            >
              Kaldığım Yerden Devam Et
            </button>
            <button
              onClick={discardDraft}
              style={{ padding: '8px 16px', backgroundColor: 'transparent', color: '#9e99a8', border: '1px solid rgba(242, 239, 233, 0.14)', borderRadius: '8px', cursor: 'pointer', fontSize: '12px' }}
            >
              Sil & Yeni Test Seç
            </button>
          </div>
        </div>
      )}

      {/* KOPYALANDI BİLDİRİMİ TOAST */}
      {copyToast && (
        <div style={{ position: 'fixed', bottom: '24px', left: '50%', transform: 'translateX(-50%)', maxWidth: '92vw', textAlign: 'center', backgroundColor: '#10b981', color: '#ffffff', padding: '12px 20px', borderRadius: '30px', fontWeight: 'bold', fontSize: '13px', zIndex: 999, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
          {copyToast}
        </div>
      )}

      {/* TEST ESNASINDA ÜST BİLGİ & KARARLILIK ÇUBUĞU */}
      {testType && !result && (
        <div style={{ maxWidth: '720px', width: '100%', flexShrink: 0, margin: '0 auto 12px auto', position: viewMode === 'list' ? 'sticky' : 'relative', top: viewMode === 'list' ? '12px' : undefined, zIndex: 50, backgroundColor: 'rgba(15, 13, 24, 0.97)', border: '1px solid rgba(212, 175, 55, 0.5)', borderRadius: '12px', padding: '11px 16px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', fontSize: '12px', color: '#FFE699', marginBottom: '10px', fontWeight: 'bold' }}>
            <button
              type="button"
              onClick={() => {
                playTone(420, 'sine', 0.14, soundEnabled);
                setTestType(null);
                setResult(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              style={{
                background: 'rgba(242, 239, 233, 0.05)',
                border: '1px solid rgba(214, 180, 108, 0.34)',
                color: '#ead29c',
                borderRadius: '8px',
                padding: '5px 11px',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Ana Menüye Dön
            </button>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <span>İlerleme: %{Math.round(((currentStep + 1) / (totalQuestions || 1)) * 100)}</span>
              {/* Görünüm Modu Değiştirici */}
              <button
                type="button"
                onClick={() => setViewMode(viewMode === 'stepper' ? 'list' : 'stepper')}
                style={{ background: 'transparent', border: '1px solid #4a3e68', color: '#D4AF37', borderRadius: '12px', padding: '3px 9px', fontSize: '10.5px', cursor: 'pointer' }}
              >
                {viewMode === 'stepper' ? 'Tümünü Listele' : 'Kart Modu'}
              </button>
            </div>
          </div>
          {/* İlerleme Çubuğu */}
          <div style={{ width: '100%', height: '4px', backgroundColor: '#181523', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.round(((currentStep + 1) / (totalQuestions || 1)) * 100)}%`, height: '100%', backgroundColor: '#d6b46c', transition: 'width 0.3s ease-out' }}></div>
          </div>
        </div>
      )}

      <div
        className={
          !testType && !result
            ? 'kozmo-landing-stage'
            : testType && !result && viewMode === 'stepper'
            ? 'kozmo-quiz-stage'
            : undefined
        }
        style={
          !testType && !result
            ? undefined
            : testType && !result && viewMode === 'stepper'
            ? undefined
            : { maxWidth: '760px', width: '100%', margin: '0 auto', position: 'relative', zIndex: 10 }
        }
      >
        {/* SOL YAN PANEL: RÜYA ANALİZİ & BURÇ YÜKSELEN (Yalnızca Ana Menüde) */}
        {!testType && !result && (
          <aside className="kozmo-side-rail kozmo-side-rail-left" aria-label="Rüya ve Burç Keşifleri">
            <SidePortalCard
              kind="dream"
              title="Rüya Analizi"
              subtitle="Sembolik & felsefi rüya çözümü"
              onClick={() => setActivePortalIntro('dream')}
            />
            <SidePortalCard
              kind="zodiac"
              title="Burç & Yükselen"
              subtitle="Günlük yorum & yükselen hesabı"
              onClick={() => setActivePortalIntro('zodiac')}
            />
          </aside>
        )}

        <div className={!testType && !result ? 'kozmo-landing-center' : undefined}>
        {/* Ana Menü Başlığı ve Günün Fragmanı (Yalnızca Ana Menüde görünür, test/sonuçta kalkar) */}
        {!testType && !result && (
          <>
            <BlurText
              as="h1"
              text="Aslında Neye İnanıyorsun?"
              style={{ textAlign: 'center', color: '#ead29c', fontSize: 'clamp(1.75rem, 4.6vw, 2.4rem)', fontWeight: 500, marginBottom: '4px', letterSpacing: '0.8px', lineHeight: 1.15 }}
            />
            <p data-motion="reveal" style={{ textAlign: 'center', color: '#9e99a8', fontSize: 'clamp(13px, 3.2vw, 14px)', letterSpacing: '0.2px', maxWidth: '560px', margin: '0 auto 12px auto', lineHeight: '1.5', padding: '0 4px' }}>
              {timeMood ? timeMood.subtitle : 'Geceleri tek başına kaldığında evrenle fısıldaşan zihnin... 45 kadim ve çağdaş felsefeden hangisinin frekansında titreşiyor?'}
            </p>

            {/* Etkileşimli Editoryal Günün Fragmanı */}
            <div data-motion="reveal" className="kozmo-fragment-card" style={{ maxWidth: '620px', margin: '0 auto 14px auto', padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: '6px', textAlign: 'center' }}>
              <FadeSlideContent transitionKey={fragmentIndex}>
                <p className="kozmo-serif" style={{ margin: 0, fontSize: 'clamp(15px, 4vw, 17.5px)', fontStyle: 'italic', color: '#f2efe9', lineHeight: 1.45 }}>
                  &ldquo;{PHILOSOPHY_FRAGMENTS[fragmentIndex].text}&rdquo;
                </p>
              </FadeSlideContent>
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', color: '#d6b46c', letterSpacing: '1px', fontWeight: 600 }}>
                  — {PHILOSOPHY_FRAGMENTS[fragmentIndex].author}
                </span>
              </div>
            </div>
          </>
        )}

        {/* SONUÇ EKRANI */}
        {result && (
          <div className="kozmo-result-card" style={{ marginBottom: '40px', padding: '35px 25px', backgroundColor: '#12101a', border: '1px solid rgba(214, 180, 108, 0.34)', borderRadius: '12px', textAlign: 'center', boxShadow: '0 20px 48px rgba(0, 0, 0, 0.5)' }}>
            <p style={{ color: '#9e99a8', fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase' }}>
              Bilinçaltı İnanç Eşleşmesi {personalSignature ? `· İmza ${personalSignature}` : ''}
            </p>
            <h3 style={{ margin: '10px 0', color: '#f2efe9', fontSize: 'clamp(1.55rem, 5.5vw, 2.2rem)', wordBreak: 'break-word' }}>{result.belief_name.replace(/\s*\([^)]*\)/g, '').trim()}</h3>
            <h2 style={{ margin: '0 0 10px 0', color: '#ead29c', fontSize: 'clamp(2.4rem, 9vw, 3.4rem)' }}>%{result.similarity_percentage}</h2>
            {selectedZodiac && (
              <div style={{
                display: 'inline-block',
                marginBottom: '14px',
                padding: '6px 14px',
                borderRadius: '999px',
                backgroundColor: 'rgba(212, 175, 55, 0.1)',
                border: '1px solid rgba(212, 175, 55, 0.35)',
                color: '#FFE699',
                fontSize: '12px'
              }}>
                Burç & İnanç Harmanı · {selectedZodiac} ile {result.belief_name.replace(/\s*\([^)]*\)/g, '').trim()} kesişimi
              </div>
            )}
            <p style={{ color: '#d1d5db', fontSize: '16px', fontStyle: 'italic', marginBottom: '25px', maxWidth: '580px', margin: '0 auto 25px auto' }}>"{result.description}"</p>

            {/* HALK DİLİYLE SEN • KOZMİK KİMLİK KARTI */}
            <div data-motion="scroll-reveal" style={{
              backgroundColor: '#12101a',
              border: '1px solid rgba(214, 180, 108, 0.34)',
              borderRadius: '10px',
              padding: '24px 20px',
              marginBottom: '30px',
              textAlign: 'left',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                <span style={{ fontSize: '12px', color: '#d6b46c', fontWeight: 500 }}>
                  Kimlik Kartı
                </span>
                <span style={{ fontSize: '12px', color: '#ead29c', backgroundColor: 'rgba(214, 180, 108, 0.10)', padding: '4px 12px', borderRadius: '6px', border: '1px solid rgba(214, 180, 108, 0.28)' }}>
                  Ruh İkizin: {getHumanizedPersona(result.archetype).popCultureTwin}
                </span>
              </div>

              <h3 className="kozmo-serif" style={{ color: '#ead29c', fontSize: '24px', margin: '0 0 10px 0' }}>
                {getHumanizedPersona(result.archetype).title}
              </h3>

              <p style={{ color: '#f1f5f9', fontSize: '15px', lineHeight: '1.7', margin: '0 0 16px 0', fontStyle: 'italic' }}>
                "{getHumanizedPersona(result.archetype).everydayYou}"
              </p>

              {/* Hashtag'siz Özellik Hapları */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
                {getHumanizedPersona(result.archetype).threeWords.map((word, idx) => (
                  <span key={idx} style={{ backgroundColor: 'rgba(255, 230, 153, 0.1)', color: '#FFE699', border: '1px solid rgba(255, 230, 153, 0.3)', padding: '5px 14px', borderRadius: '999px', fontSize: '12px', fontWeight: 600 }}>
                    {word}
                  </span>
                ))}
              </div>

              {/* Seni Yoran & En Sevilen Yanın */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '12px', marginBottom: '16px' }}>
                <div style={{ backgroundColor: 'rgba(244, 63, 94, 0.08)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: '10px', padding: '14px 16px' }}>
                  <div style={{ fontSize: '11px', color: '#f43f5e', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '4px', textTransform: 'uppercase' }}>Seni Yoran Yanın</div>
                  <p style={{ color: '#fda4af', fontSize: '13px', margin: 0, lineHeight: '1.5' }}>{getHumanizedPersona(result.archetype).redFlag}</p>
                </div>
                <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '10px', padding: '14px 16px' }}>
                  <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 600, letterSpacing: '0.5px', marginBottom: '4px', textTransform: 'uppercase' }}>En Sevilen Yanın</div>
                  <p style={{ color: '#a7f3d0', fontSize: '13px', margin: 0, lineHeight: '1.5' }}>{getHumanizedPersona(result.archetype).greenFlag}</p>
                </div>
              </div>

              <div style={{ backgroundColor: '#111019', border: '1px solid rgba(255, 230, 153, 0.15)', borderRadius: '10px', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                  <strong style={{ color: '#FFE699' }}>Seni En Çok Ne Bozar:</strong> {getHumanizedPersona(result.archetype).triggersYou}
                </div>
                <button
                  type="button"
                  onClick={() => setShowArchetype(true)}
                  style={{
                    background: '#FFE699',
                    border: 'none',
                    color: '#07060c',
                    borderRadius: '999px',
                    padding: '6px 16px',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Hikaye Kartını Gör
                </button>
              </div>
            </div>

            {/* 1. ZİHİN MÜHRÜ (5D SVG) VE TARİHSEL PERSONA KARTI */}
            {(() => {
              const vec5d = compressVectorTo5D(vector, categoryMap);
              const persona = getHistoricalPersona(vec5d, result.belief_name);
              return (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))',
                  gap: '16px',
                  marginBottom: '26px',
                  textAlign: 'left'
                }}>
                  <div style={{
                    backgroundColor: 'rgba(15, 14, 22, 0.94)',
                    border: '1px solid rgba(212, 175, 55, 0.28)',
                    borderRadius: '14px',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center'
                  }}>
                    <span style={{ fontSize: '12px', color: '#d6b46c', fontWeight: 500, marginBottom: '12px' }}>
                      Kişiye Özel Zihin Mührün
                    </span>
                    <MindSigil vector5d={vec5d} signature={personalSignature} archetype={result.archetype} />
                    <p style={{ color: '#94a3b8', fontSize: '11.5px', lineHeight: 1.5, margin: '10px 0 0 0' }}>
                      Bu geometrik mühür, verdiğin cevaplara göre yalnızca sana özel üretildi.
                    </p>
                  </div>

                  <div style={{
                    backgroundColor: 'rgba(15, 14, 22, 0.94)',
                    border: '1px solid rgba(255, 230, 153, 0.2)',
                    borderRadius: '14px',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}>
                    <div>
                      <span style={{ fontSize: '12px', color: '#d6b46c', fontWeight: 500 }}>
                        Hangi Çağda Yaşasaydın
                      </span>
                      <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '6px' }}>
                        {persona.era} · {persona.location}
                      </div>
                      <h4 className="kozmo-serif" style={{ color: '#FFE699', fontSize: '20px', margin: '8px 0 10px 0', fontWeight: 500 }}>
                        {persona.title}
                      </h4>
                      <p style={{ color: '#cbd5e1', fontSize: '13px', lineHeight: 1.65, margin: '0 0 14px 0' }}>
                        {persona.scene}
                      </p>
                    </div>
                    <div style={{
                      backgroundColor: 'rgba(212, 175, 55, 0.06)',
                      border: '1px solid rgba(212, 175, 55, 0.2)',
                      borderRadius: '8px',
                      padding: '8px 12px',
                      fontSize: '11.5px',
                      color: '#FFE699'
                    }}>
                      Yanındaki Eşya: <span style={{ color: '#e2e8f0' }}>{persona.artifact}</span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* DERİN FELSEFİ PORTRE, SÖZLER, KİTAP VE FİLM ÖNERİLERİ */}
            {(() => {
              const deepDive = getPhilosophyDeepDive(result.belief_name, result.archetype);
              return (
                <div data-motion="scroll-reveal" style={{
                  backgroundColor: 'rgba(15, 14, 22, 0.9)',
                  border: '1px solid rgba(255, 230, 153, 0.18)',
                  borderRadius: '16px',
                  padding: '28px 24px',
                  marginBottom: '32px',
                  textAlign: 'left',
                  boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)'
                }}>
                  {/* Başlık & Motto */}
                  <div style={{ borderBottom: '1px solid rgba(255, 230, 153, 0.12)', paddingBottom: '16px', marginBottom: '22px' }}>
                    <span style={{ fontSize: '11px', color: '#d4af37', letterSpacing: '3px', textTransform: 'uppercase', fontWeight: 600 }}>
                      ✦ DÜNYA GÖRÜŞÜNÜN FELSEFİ ÖZÜ
                    </span>
                    <h3 className="kozmo-serif" style={{ color: '#ead29c', fontSize: '24px', margin: '6px 0 8px 0' }}>
                      {deepDive.name.replace(/\s*\([^)]*\)/g, '').trim()}
                    </h3>
                    <p style={{ color: '#e2e8f0', fontSize: '14.5px', fontStyle: 'italic', margin: 0, lineHeight: 1.5 }}>
                      &ldquo;{deepDive.motto}&rdquo;
                    </p>
                  </div>

                  {/* Genişletilmiş Edebi Anlatım (Extended Essay) */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '28px' }}>
                    {deepDive.extended_essay.map((paragraph, pIdx) => (
                      <p key={pIdx} style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: '1.75', margin: 0, textAlign: 'justify' }}>
                        {paragraph}
                      </p>
                    ))}
                  </div>

                  {/* Kadim Filozofların Sözleri */}
                  {deepDive.quotes && deepDive.quotes.length > 0 && (
                    <div style={{ marginBottom: '28px' }}>
                      <h4 style={{ color: '#FFE699', fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '14px', fontWeight: 600 }}>
                        ✦ TARİHTEKİ İZLER & FİLOZOFLARIN SÖZLERİ
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {deepDive.quotes.map((q, qIdx) => (
                          <div
                            key={qIdx}
                            style={{
                              backgroundColor: 'rgba(255, 255, 255, 0.025)',
                              borderLeft: '3px solid #FFE699',
                              borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                              borderRight: '1px solid rgba(255, 255, 255, 0.05)',
                              borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                              borderRadius: '0 8px 8px 0',
                              padding: '14px 16px'
                            }}
                          >
                            <p className="kozmo-serif" style={{ color: '#f2efe9', fontSize: '16px', fontStyle: 'italic', margin: '0 0 6px 0', lineHeight: 1.5 }}>
                              &ldquo;{q.quote}&rdquo;
                            </p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                              <span style={{ color: '#FFE699', fontSize: '12px', fontWeight: 600 }}>
                                {q.author}
                              </span>
                              <span style={{ color: '#64748b', fontSize: '11px', fontStyle: 'italic' }}>
                                {q.context}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Başucu Kitapları ve Kült Filmler - Yan Yana 2 Kolon */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                    {/* Kitaplar */}
                    {deepDive.books && deepDive.books.length > 0 && (
                      <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.07)', borderRadius: '12px', padding: '18px' }}>
                        <h4 style={{ color: '#FFE699', fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase', margin: '0 0 14px 0', fontWeight: 600 }}>
                          ✦ BAŞUCU KİTAPLARI
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          {deepDive.books.map((b, bIdx) => (
                            <div key={bIdx} style={{ borderBottom: bIdx < deepDive.books.length - 1 ? '1px solid rgba(255, 255, 255, 0.06)' : 'none', paddingBottom: bIdx < deepDive.books.length - 1 ? '10px' : '0' }}>
                              <div style={{ color: '#f8fafc', fontSize: '13.5px', fontWeight: 600 }}>
                                {b.title}
                              </div>
                              <div style={{ color: '#94a3b8', fontSize: '11.5px', marginBottom: '4px' }}>
                                {b.author}
                              </div>
                              <p style={{ color: '#cbd5e1', fontSize: '12px', margin: 0, lineHeight: 1.4, fontStyle: 'italic' }}>
                                {b.note}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Filmler */}
                    {deepDive.movies && deepDive.movies.length > 0 && (
                      <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.07)', borderRadius: '12px', padding: '18px' }}>
                        <h4 style={{ color: '#FFE699', fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase', margin: '0 0 14px 0', fontWeight: 600 }}>
                          ✦ SİNEMA & FİLM ÖNERİLERİ
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          {deepDive.movies.map((m, mIdx) => (
                            <div key={mIdx} style={{ borderBottom: mIdx < deepDive.movies.length - 1 ? '1px solid rgba(255, 255, 255, 0.06)' : 'none', paddingBottom: mIdx < deepDive.movies.length - 1 ? '10px' : '0' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ color: '#f8fafc', fontSize: '13.5px', fontWeight: 600 }}>
                                  {m.title}
                                </span>
                                <span style={{ color: '#64748b', fontSize: '11px' }}>
                                  {m.year}
                                </span>
                              </div>
                              <div style={{ color: '#94a3b8', fontSize: '11.5px', marginBottom: '4px' }}>
                                Yönetmen: {m.director}
                              </div>
                              <p style={{ color: '#cbd5e1', fontSize: '12px', margin: 0, lineHeight: 1.4, fontStyle: 'italic' }}>
                                {m.note}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Arketipe Özel Besteci ve Müzik Kürasyonu */}
                  {(() => {
                    const tracks = getMusicCuration(compressVectorTo5D(vector, categoryMap), result.belief_name);
                    return (
                      <div style={{ marginTop: '20px', backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 230, 153, 0.14)', borderRadius: '12px', padding: '18px' }}>
                        <h4 style={{ color: '#FFE699', fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase', margin: '0 0 14px 0', fontWeight: 600 }}>
                          ✦ ARKETİPE ÖZEL MÜZİK KÜRASYONU
                        </h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(180px, 100%), 1fr))', gap: '12px' }}>
                          {tracks.map((track, tIdx) => (
                            <div key={tIdx} style={{ backgroundColor: 'rgba(255, 255, 255, 0.025)', border: '1px solid rgba(255, 255, 255, 0.07)', borderRadius: '10px', padding: '12px' }}>
                              <div style={{ color: '#f8fafc', fontSize: '13px', fontWeight: 600, marginBottom: '2px' }}>
                                {track.title}
                              </div>
                              <div style={{ color: '#D4AF37', fontSize: '11.5px', marginBottom: '6px' }}>
                                {track.composer}
                              </div>
                              <div style={{ color: '#94a3b8', fontSize: '11px', fontStyle: 'italic', lineHeight: 1.4 }}>
                                {track.mood}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              );
            })()}

            {/* Birincil Eylemler: Odaklanmış, İnsan Vari ve Net Seçenekler */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '28px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setShowArchetype(true)}
                style={{
                  padding: '14px 28px',
                  backgroundColor: '#FFE699',
                  border: 'none',
                  color: '#07060c',
                  cursor: 'pointer',
                  borderRadius: '999px',
                  fontSize: '13px',
                  fontWeight: 600,
                  letterSpacing: '0.4px',
                  boxShadow: '0 10px 25px rgba(255, 230, 153, 0.25)',
                  transition: 'all 0.2s ease'
                }}
              >
                ✦ Hikaye Kartını İndir
              </button>
              <MagneticButton
                type="button"
                onClick={() => setShowDuelModal(true)}
                style={{
                  padding: '14px 26px',
                  backgroundColor: 'rgba(201, 122, 99, 0.18)',
                  border: '1.5px solid #c97a63',
                  color: '#fde6dc',
                  cursor: 'pointer',
                  borderRadius: '999px',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  letterSpacing: '0.3px',
                  boxShadow: '0 10px 24px rgba(201, 122, 99, 0.22)',
                  transition: 'all 0.2s ease'
                }}
              >
                ✦ Arkadaşına Meydan Oku
              </MagneticButton>
            </div>

            {/* Gelecekteki Kendine Mektup Kapsülü */}
            <div style={{
              backgroundColor: 'rgba(15, 14, 22, 0.94)',
              border: '1px solid rgba(212, 175, 55, 0.2)',
              borderRadius: '14px',
              padding: '20px',
              marginBottom: '26px',
              textAlign: 'left'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                <span style={{ fontSize: '11px', color: '#D4AF37', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 600 }}>
                  ✦ KENDİNE MEKTUP KAPSÜLÜ
                </span>
                <span style={{ fontSize: '11px', color: '#64748b' }}>
                  Yalnızca bu cihazda saklanır
                </span>
              </div>
              <p style={{ color: '#cbd5e1', fontSize: '12.5px', lineHeight: 1.5, margin: '0 0 12px 0' }}>
                Şu anki {result.archetype} halinden gelecekteki kendine tek cümlelik bir not bırak.
              </p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px', width: '100%' }}>
                <input
                  type="text"
                  maxLength={280}
                  value={capsuleText}
                  onChange={(e) => setCapsuleText(e.target.value)}
                  placeholder="Örn: Bugün sorgulamaktan korkma, 6 ay sonra hâlâ aynı yerde misin?"
                  style={{
                    flex: '1 1 200px',
                    minWidth: 0,
                    maxWidth: '100%',
                    padding: '10px 14px',
                    backgroundColor: '#09080f',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    borderRadius: '10px',
                    color: '#f8fafc',
                    fontSize: '13px',
                    boxSizing: 'border-box'
                  }}
                />
                <select
                  value={capsuleDays}
                  onChange={(e) => setCapsuleDays(Number(e.target.value) as 30 | 180)}
                  style={{
                    padding: '10px 12px',
                    backgroundColor: '#09080f',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    borderRadius: '10px',
                    color: '#FFE699',
                    fontSize: '12px',
                    cursor: 'pointer',
                    flexShrink: 0
                  }}
                >
                  <option value={30}>30 Gün Sonra</option>
                  <option value={180}>6 Ay Sonra</option>
                </select>
                <button
                  type="button"
                  disabled={!capsuleText.trim()}
                  onClick={() => {
                    if (!capsuleText.trim()) return;
                    const updated = saveLetterCapsule(capsuleText, capsuleDays, result.archetype);
                    setCapsules(updated);
                    setCapsuleText('');
                    setCapsuleSavedToast(true);
                    playCosmicChime(soundEnabled);
                    setTimeout(() => setCapsuleSavedToast(false), 3000);
                  }}
                  style={{
                    padding: '10px 16px',
                    backgroundColor: capsuleText.trim() ? '#D4AF37' : '#1e1c26',
                    border: 'none',
                    borderRadius: '10px',
                    color: capsuleText.trim() ? '#07060c' : '#64748b',
                    fontWeight: 700,
                    fontSize: '12px',
                    cursor: capsuleText.trim() ? 'pointer' : 'not-allowed',
                    flexShrink: 0
                  }}
                >
                  Mühürle
                </button>
              </div>
              {capsuleSavedToast && (
                <div style={{ color: '#34d399', fontSize: '12px', marginBottom: '8px' }}>
                  ✓ Zaman kapsülün mühürlendi. Belirlediğin tarihte kilidi açılacak.
                </div>
              )}
              {capsules.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                  {capsules.slice(0, 3).map((cap) => {
                    const unlocked = Date.now() >= new Date(cap.unlockAt).getTime();
                    const unlockDateStr = new Date(cap.unlockAt).toLocaleDateString('tr-TR');
                    return (
                      <div key={cap.id} style={{ backgroundColor: 'rgba(255, 255, 255, 0.025)', border: '1px solid rgba(255, 255, 255, 0.07)', borderRadius: '8px', padding: '10px 12px', fontSize: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#D4AF37', fontSize: '11px', marginBottom: '4px' }}>
                          <span>{cap.archetype}</span>
                          <span>{unlocked ? 'Kilidi Açıldı' : `Açılış: ${unlockDateStr}`}</span>
                        </div>
                        <div style={{ color: unlocked ? '#f8fafc' : '#94a3b8', fontStyle: unlocked ? 'normal' : 'italic' }}>
                          {unlocked ? cap.text : 'Mühürlü not — açılış tarihinde görünür olacak.'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* İçsel Laboratuvar: Zarif, İsteğe Bağlı Derinleşme */}
            <div style={{
              backgroundColor: '#0c0c11',
              border: '1px solid rgba(255, 230, 153, 0.15)',
              borderRadius: '14px',
              padding: '18px 20px',
              marginBottom: '26px',
              textAlign: 'left'
            }}>
              <div
                onClick={() => setShowDeepLab(!showDeepLab)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  userSelect: 'none'
                }}
              >
                <div>
                  <span style={{ fontSize: '11px', color: '#d4af37', letterSpacing: '2.5px', textTransform: 'uppercase', fontWeight: 600 }}>
                    ✦ İÇSEL LABORATUVAR
                  </span>
                  <h4 className="kozmo-serif" style={{ margin: '4px 0 0 0', color: '#f2efe9', fontSize: '17px', fontWeight: 500 }}>
                    Derin Felsefi Analizler ve Özel Araçlar
                  </h4>
                </div>
                <span style={{ fontSize: '12px', color: '#FFE699', border: '1px solid rgba(255, 230, 153, 0.3)', padding: '5px 14px', borderRadius: '999px', whiteSpace: 'nowrap' }}>
                  {showDeepLab ? 'Gizle ▴' : 'İncele ▾'}
                </span>
              </div>

              {showDeepLab && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', marginTop: '16px' }}>
                  <button
                    type="button"
                    onClick={() => setShowShadowSelf(true)}
                    style={{
                      padding: '14px',
                      backgroundColor: 'rgba(255, 255, 255, 0.025)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '10px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      color: '#e2e8f0'
                    }}
                  >
                    <div style={{ color: '#FFE699', fontSize: '13px', fontWeight: 600, marginBottom: '3px' }}>Gölge Benlik</div>
                    <div style={{ color: '#94a3b8', fontSize: '11px', lineHeight: 1.4 }}>Bilinçaltının bastırılmış karanlık kutbu.</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBlindSpot(true)}
                    style={{
                      padding: '14px',
                      backgroundColor: 'rgba(255, 255, 255, 0.025)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '10px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      color: '#e2e8f0'
                    }}
                  >
                    <div style={{ color: '#93c5fd', fontSize: '13px', fontWeight: 600, marginBottom: '3px' }}>Kör Nokta Analizi</div>
                    <div style={{ color: '#94a3b8', fontSize: '11px', lineHeight: 1.4 }}>Düşünce haritandaki en zayıf halkanı test et.</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCosmicCourt(true)}
                    style={{
                      padding: '14px',
                      backgroundColor: 'rgba(255, 255, 255, 0.025)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '10px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      color: '#e2e8f0'
                    }}
                  >
                    <div style={{ color: '#FFE699', fontSize: '13px', fontWeight: 600, marginBottom: '3px' }}>Kozmik Mahkeme</div>
                    <div style={{ color: '#94a3b8', fontSize: '11px', lineHeight: 1.4 }}>Filozofların huzurunda inancını savun.</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDreamArchive(true)}
                    style={{
                      padding: '14px',
                      backgroundColor: 'rgba(255, 255, 255, 0.025)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '10px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      color: '#e2e8f0'
                    }}
                  >
                    <div style={{ color: '#c97a63', fontSize: '13px', fontWeight: 600, marginBottom: '3px' }}>Rüya Arşivi</div>
                    <div style={{ color: '#94a3b8', fontSize: '11px', lineHeight: 1.4 }}>Rüyalarının felsefi ve sembolik çözümü.</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEvolution(true)}
                    style={{
                      padding: '14px',
                      backgroundColor: 'rgba(255, 255, 255, 0.025)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '10px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      color: '#e2e8f0'
                    }}
                  >
                    <div style={{ color: '#FFE699', fontSize: '13px', fontWeight: 600, marginBottom: '3px' }}>Felsefi Evrim</div>
                    <div style={{ color: '#94a3b8', fontSize: '11px', lineHeight: 1.4 }}>Zaman içindeki düşünsel seyrin.</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDuoReport(true)}
                    style={{
                      padding: '14px',
                      backgroundColor: 'rgba(255, 255, 255, 0.025)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '10px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      color: '#e2e8f0'
                    }}
                  >
                    <div style={{ color: '#67e8f9', fontSize: '13px', fontWeight: 600, marginBottom: '3px' }}>İlişki & Çatışma Raporu</div>
                    <div style={{ color: '#94a3b8', fontSize: '11px', lineHeight: 1.4 }}>Zıt ve benzer kutupların ayrıntılı raporu.</div>
                  </button>
                </div>
              )}
            </div>

            {/* Felsefi Portre & Edebi Okuma */}
            <div style={{ backgroundColor: 'rgba(15, 14, 22, 0.85)', border: '1px solid rgba(255, 230, 153, 0.15)', borderRadius: '12px', padding: '24px 20px', textAlign: 'left', marginBottom: '25px', boxShadow: '0 8px 30px rgba(0,0,0,0.4)' }}>
              <h4 style={{ color: '#FFE699', marginBottom: '10px', fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 600 }}>✦ Kişiselleştirilmiş Felsefi Analiz & Derin Okuma</h4>
              {!aiReading && !isAiLoading && (
                <button
                  type="button"
                  onClick={fetchAiReading}
                  style={{
                    width: '100%',
                    padding: '14px',
                    backgroundColor: 'rgba(255, 230, 153, 0.05)',
                    border: '1px solid rgba(255, 230, 153, 0.3)',
                    color: '#FFE699',
                    cursor: 'pointer',
                    borderRadius: '8px',
                    fontWeight: 600,
                    fontSize: '13px',
                    letterSpacing: '0.3px',
                    transition: 'all 0.2s ease'
                  }}
                >
                  Karakterine Özel Felsefi Analiz Metnini Oluştur
                </button>
              )}
              {isAiLoading && <p style={{ color: '#94a3af', fontSize: '13px', fontStyle: 'italic', textAlign: 'center', margin: '14px 0' }}>Kadim felsefi metinler ve düşünsel argümanlar inceleniyor...</p>}
              {aiReading && <p style={{ color: '#f1f5f9', fontSize: '14px', lineHeight: '1.85', whiteSpace: 'pre-wrap', fontStyle: 'italic', margin: 0, textAlign: 'justify' }}>{aiReading}</p>}
            </div>

            {/* Günün Ruhsal Pratiği */}
            <div style={{ backgroundColor: 'rgba(214, 175, 55, 0.06)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '8px', padding: '20px', textAlign: 'left', marginBottom: '25px' }}>
              <h4 style={{ color: '#FFE699', marginBottom: '8px', fontSize: '13px', letterSpacing: '2px', textTransform: 'uppercase' }}>✦ Günün Ruhsal Pratiği</h4>
              <p style={{ color: '#e2e8f0', fontSize: '14px', lineHeight: '1.6', margin: 0 }}>{result.daily_reflection}</p>
            </div>

            {/* Radar Grafiği */}
            <RadarChart vector1={compressVectorTo5D(vector, categoryMap)} vector2={result.belief_base_vector} pastVector={compressVectorTo5D(pastVector || [])} label1="Senin Profilin" label2="İdeal İnanç" color1="#f8fafc" color2="#D4AF37" />

            {/* KOZMİK AYNA: BİLİNÇALTI GÖLGE PARADOKSU */}
            {shadowParadox && (
              <div style={{
                backgroundColor: '#12101a',
                border: '1px solid rgba(201, 122, 99, 0.36)',
                borderRadius: '12px',
                padding: '24px 20px',
                marginTop: '30px',
                textAlign: 'left',
                boxShadow: '0 18px 42px rgba(0, 0, 0, 0.45)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                  <span style={{ fontSize: '11px', color: '#c97a63', letterSpacing: '1.8px', textTransform: 'uppercase', fontWeight: 600 }}>
                    Kozmik Ayna · Gölge Paradoksu
                  </span>
                  <span style={{ fontSize: '11px', color: '#9e99a8', fontStyle: 'italic' }}>
                    {shadowParadox.tension}
                  </span>
                </div>
                <h3 style={{ color: '#ead29c', fontSize: '20px', margin: '0 0 4px 0' }}>
                  {shadowParadox.title}
                </h3>
                <p style={{ color: '#c97a63', fontSize: '12px', margin: '0 0 14px 0', fontStyle: 'italic' }}>
                  {shadowParadox.subtitle}
                </p>
                <p style={{ color: '#f2efe9', fontSize: '14px', lineHeight: '1.7', margin: '0 0 14px 0' }}>
                  {shadowParadox.analysis}
                </p>
                <div style={{ backgroundColor: 'rgba(201, 122, 99, 0.10)', borderLeft: '2px solid #c97a63', padding: '10px 14px', borderRadius: '4px', fontSize: '13px', color: '#f2efe9', fontStyle: 'italic' }}>
                  <strong style={{ color: '#ead29c' }}>Kozmik Tavsiye: </strong>
                  {shadowParadox.advice}
                </div>
              </div>
            )}

            {/* SOKRATES'İN AYNASI: RUH TOKADI (SAVAGE INSIGHT) */}
            <div style={{
              backgroundColor: '#12101a',
              border: '1px solid rgba(201, 122, 99, 0.32)',
              borderRadius: '12px',
              padding: '24px 20px',
              marginTop: '30px',
              textAlign: 'left',
              boxShadow: '0 18px 42px rgba(0, 0, 0, 0.45)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                <span style={{ fontSize: '11px', color: '#c97a63', letterSpacing: '1.8px', textTransform: 'uppercase', fontWeight: 600 }}>
                  Sokrates'in Aynası
                </span>
                <span style={{ fontSize: '11px', color: '#9e99a8', fontStyle: 'italic' }}>
                  Dürüst Yüzleşme
                </span>
              </div>
              <p className="kozmo-serif" style={{ color: '#f2efe9', fontSize: '16px', fontStyle: 'italic', lineHeight: '1.6', margin: '0 0 14px 0' }}>
                "{getBrutalTruth(result.archetype).quote}"
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', paddingTop: '10px', borderTop: '1px solid rgba(242, 239, 233, 0.08)' }}>
                <span style={{ fontSize: '12px', color: '#9e99a8' }}>
                  Tarihteki Ruh İkizin: <strong style={{ color: '#ead29c' }}>{getBrutalTruth(result.archetype).historicalMirror}</strong>
                </span>
                <button
                  onClick={() => setShowArchetype(true)}
                  style={{
                    backgroundColor: 'rgba(201, 122, 99, 0.14)',
                    border: '1px solid rgba(201, 122, 99, 0.4)',
                    color: '#ead29c',
                    borderRadius: '8px',
                    padding: '6px 14px',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Kartı İndir
                </button>
              </div>
            </div>

            {/* SOKRATES'İN MAHKEMESİ: FİLOZOFLA YÜZLEŞME */}
            <SocraticTrial
              archetype={result.archetype}
              beliefName={result.belief_name}
              soundEnabled={soundEnabled}
            />

            {/* İKİLİ ARKADAŞLIK VE DUO UYUM KARTI */}
            <div style={{ backgroundColor: '#110f1c', padding: '25px', borderRadius: '8px', border: '1px solid #332d4a', marginTop: '30px', textAlign: 'left' }}>
              <h3 style={{ color: '#FFE699', marginBottom: '6px', fontSize: '18px' }}>∞ Duo Uyum & Felsefi Düello</h3>
              <p style={{ color: '#9ca3af', fontSize: '13px', marginBottom: '18px' }}>
                Arkadaşına özel linki göndererek veya 10 haneli kodları eşleştirerek zıt ve benzer kutuplarınızı keşfedin.
              </p>

              <div style={{ backgroundColor: '#07060b', padding: '15px', borderRadius: '6px', marginBottom: '20px', border: '1px solid #2d2645', textAlign: 'center' }}>
                <p style={{ fontSize: '11px', color: '#6b7280', textTransform: 'uppercase', marginBottom: '5px' }}>Senin 10 Haneli Kodun:</p>
                <code style={{ color: '#FFE699', fontSize: '24px', letterSpacing: '5px', fontWeight: 'bold' }}>{myDuoCode}</code>
              </div>

              {!duoResult ? (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', width: '100%' }}>
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="Arkadaşının 10 Haneli Kodunu Gir"
                    value={partnerCode}
                    onChange={e => setPartnerCode(e.target.value.replace(/\D/g, ''))}
                    style={{ flex: '1 1 180px', minWidth: 0, maxWidth: '100%', padding: '12px', backgroundColor: '#171426', border: '1px solid #3d3558', color: '#e5e7eb', borderRadius: '6px', fontSize: '14px', letterSpacing: '1.5px', textAlign: 'center', boxSizing: 'border-box' }}
                  />
                  <button onClick={handleDuoSync} style={{ padding: '12px 20px', backgroundColor: '#D4AF37', border: 'none', color: '#07060c', fontWeight: 'bold', cursor: 'pointer', borderRadius: '6px', flexShrink: 0 }}>
                    Eşleştir
                  </button>
                </div>
              ) : (
                <div style={{ backgroundColor: '#171426', padding: '20px', borderRadius: '8px', border: '1px solid #D4AF37', textAlign: 'center', marginTop: '10px' }}>
                  <h4 style={{ color: '#e2e8f0', margin: '0 0 10px 0' }}>
                    İkili Ruhsal Uyum: <span style={{ color: '#FFE699', fontSize: '28px', fontWeight: 'bold' }}>%{duoCompatibilityScore}</span>
                  </h4>

                  {duoAnalysis && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', backgroundColor: '#0a0912', padding: '14px 18px', borderRadius: '6px', margin: '15px 0', border: '1px solid #2d2645', fontSize: '13px' }}>
                      <div style={{ textAlign: 'left' }}>
                        <span style={{ color: '#9ca3af', display: 'block', marginBottom: '4px', fontSize: '11px' }}>En Güçlü Ortak Frekans:</span>
                        <strong style={{ color: '#10b981', fontSize: '14px' }}>✦ {duoAnalysis.strongestBond}</strong>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ color: '#9ca3af', display: 'block', marginBottom: '4px', fontSize: '11px' }}>En Büyük Teolojik Ayrışma:</span>
                        <strong style={{ color: '#f43f5e', fontSize: '14px' }}>⚡ {duoAnalysis.potentialConflict}</strong>
                      </div>
                    </div>
                  )}

                  <RadarChart vector1={compressVectorTo5D(vector, categoryMap)} vector2={duoResult} label1="Sen" label2="Partnerin" color1="#d6b46c" color2="#c97a63" />
                  <button onClick={() => setDuoResult(null)} style={{ marginTop: '12px', background: 'transparent', border: 'none', color: '#94a3b8', textDecoration: 'underline', cursor: 'pointer', fontSize: '12px' }}>
                    Farklı Kod Dene
                  </button>
                </div>
              )}
            </div>

            {/* CANLI ANONİM AĞ & HINGE TARZI EŞLEŞME MERKEZİ */}
            <div style={{ backgroundColor: '#110f1c', padding: '25px', borderRadius: '12px', border: '1px solid rgba(214, 180, 108, 0.34)', marginTop: '30px', textAlign: 'left' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                <h3 style={{ color: '#f8fafc', margin: 0 }}>🌌 Kozmos&apos;ta Yalnız mısın? · Anonim Ağ</h3>
                <span style={{ fontSize: '11px', color: '#ead29c', backgroundColor: 'rgba(214, 180, 108, 0.14)', border: '1px solid rgba(214, 180, 108, 0.32)', borderRadius: '999px', padding: '3px 10px', fontWeight: 600 }}>
                  F0 Ses Onaylı · Soru Odaklı Eşleşme
                </span>
              </div>
              <p style={{ color: '#9e99a8', fontSize: '13px', lineHeight: 1.55, marginBottom: '18px' }}>
                Fotoğraf kaydırmak yerine 3 derin soruya verdiğin cevaplar ve 5 boyutlu zihin frekansınla eşleş. Beğendiğin bir cevaba not bırak, Kozmik Yıldız gönder ve sıfır kayıtlı anonim sohbete geç.
              </p>

              {socialStep === 'none' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      playTone(520, 'triangle', 0.24, soundEnabled);
                      setShowHingeHub(true);
                    }}
                    style={{
                      width: '100%',
                      padding: '15px',
                      backgroundColor: '#d6b46c',
                      color: '#09080d',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: '15px',
                    }}
                  >
                    ✦ Anonim Ağa Katıl (Keşfet · Beğenenler · Eşleşmeler)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSocialStep('opt-in')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#9e99a8',
                      fontSize: '12px',
                      textDecoration: 'underline',
                      cursor: 'pointer',
                      padding: '4px',
                    }}
                  >
                    veya hızlı rastgele canlı kuyruğa gir
                  </button>
                </div>
              )}

              {socialStep === 'opt-in' && (
                <div>
                  <h4 style={{ color: '#FFE699', marginBottom: '12px', fontSize: '14px' }}>Tanışma Amacınız Nedir?</h4>
                  <div style={{ display: 'flex', gap: '15px' }}>
                    <button onClick={() => { setIntent('friend'); setSocialStep('user-gender'); }} style={{ padding: '15px', backgroundColor: '#171426', border: '1px solid #D4AF37', color: '#FFE699', cursor: 'pointer', flex: 1, borderRadius: '6px', fontWeight: 'bold' }}>Yeni Felsefi Arkadaşlık</button>
                    <button onClick={() => { setIntent('flirt'); setSocialStep('user-gender'); }} style={{ padding: '15px', backgroundColor: '#171426', border: '1px solid #e0245e', color: '#e0245e', cursor: 'pointer', flex: 1, borderRadius: '6px', fontWeight: 'bold' }}>Ruh Eşi & Flört</button>
                  </div>
                </div>
              )}

              {socialStep === 'user-gender' && (
                <div>
                  <h4 style={{ color: '#e2e8f0', marginBottom: '10px', fontSize: '14px' }}>Biyolojik Cinsiyetiniz</h4>
                  <p style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '15px' }}>*Güvenlik ve sahte profilleri engellemek için sesli canlılık analizi yapılacaktır.</p>
                  <div style={{ display: 'flex', gap: '15px' }}>
                    <button onClick={() => { setUserGender('male'); setSocialStep('voice-verify'); }} style={{ padding: '12px', backgroundColor: '#171426', border: '1px solid #3d3558', color: '#e2e8f0', cursor: 'pointer', flex: 1, borderRadius: '6px' }}>Erkek</button>
                    <button onClick={() => { setUserGender('female'); setSocialStep('voice-verify'); }} style={{ padding: '12px', backgroundColor: '#171426', border: '1px solid #3d3558', color: '#e2e8f0', cursor: 'pointer', flex: 1, borderRadius: '6px' }}>Kadın</button>
                  </div>
                </div>
              )}

              {socialStep === 'voice-verify' && userGender && (
                <VoiceVerification
                  key={userGender}
                  userGender={userGender}
                  vector={compressVectorTo5D(vector, categoryMap)}
                  soundEnabled={soundEnabled}
                  onChangeGender={() => setSocialStep('user-gender')}
                  onVerified={() => setSocialStep('target-gender')}
                />
              )}

              {socialStep === 'target-gender' && (
                <div>
                  <h4 style={{ color: '#e2e8f0', marginBottom: '15px', fontSize: '14px' }}>Aradığınız Yönelim</h4>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => { setTargetGender('male'); setSocialStep('belief-preference'); }} style={{ padding: '12px', backgroundColor: '#171426', border: '1px solid #3d3558', color: '#e2e8f0', cursor: 'pointer', flex: 1, borderRadius: '6px' }}>Erkek</button>
                    <button onClick={() => { setTargetGender('female'); setSocialStep('belief-preference'); }} style={{ padding: '12px', backgroundColor: '#171426', border: '1px solid #3d3558', color: '#e2e8f0', cursor: 'pointer', flex: 1, borderRadius: '6px' }}>Kadın</button>
                    <button onClick={() => { setTargetGender('any'); setSocialStep('belief-preference'); }} style={{ padding: '12px', backgroundColor: '#171426', border: '1px solid #3d3558', color: '#e2e8f0', cursor: 'pointer', flex: 1, borderRadius: '6px' }}>Fark Etmez</button>
                  </div>
                </div>
              )}

              {socialStep === 'belief-preference' && (
                <div>
                  <h4 style={{ color: '#e2e8f0', marginBottom: '15px', fontSize: '14px' }}>İnanç Filtresi</h4>
                  <div style={{ display: 'flex', gap: '15px' }}>
                    <button onClick={() => startMatching('similar')} style={{ padding: '12px', backgroundColor: '#171426', border: '1px solid #D4AF37', color: '#FFE699', cursor: 'pointer', flex: 1, borderRadius: '6px', fontWeight: 'bold' }}>Benzer İnanç Frekansı</button>
                    <button onClick={() => startMatching('opposite')} style={{ padding: '12px', backgroundColor: '#171426', border: '1px solid #3d3558', color: '#e2e8f0', cursor: 'pointer', flex: 1, borderRadius: '6px' }}>Zıt Kutuplar</button>
                  </div>
                </div>
              )}

              {socialStep === 'matching' && (
                <div style={{ backgroundColor: '#07060b', padding: '28px 20px', borderRadius: '10px', border: '1px dashed rgba(214, 180, 108, 0.45)', textAlign: 'center' }}>
                  <div style={{ width: '38px', height: '38px', border: '3px solid #d6b46c', borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 14px auto', animation: 'spin 1s linear infinite' }}></div>
                  <h4 style={{ color: '#ead29c', marginBottom: '6px' }}>Canlı Kuyrukta Gerçek İnsan Aranıyor...</h4>
                  <p style={{ color: '#9e99a8', fontSize: '12.5px', margin: '0 0 8px 0' }}>
                    Kalan süre: <strong style={{ color: '#ead29c' }}>{queueSecondsLeft} sn</strong> · Şu an kuyrukta <strong style={{ color: '#f2efe9' }}>{queueCount}</strong> kişi var
                  </p>
                  <p style={{ color: '#6e6a78', fontSize: '11.5px', margin: '0 0 16px 0' }}>
                    Başka bir gerçek kullanıcı bağlandığı anda ikiniz doğrudan canlı odaya alınacaksınız.
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => {
                        leaveLiveQueue();
                        setSocialStep('belief-preference');
                      }}
                      style={{ padding: '8px 16px', backgroundColor: 'transparent', border: '1px solid rgba(242, 239, 233, 0.16)', color: '#9e99a8', borderRadius: '8px', cursor: 'pointer', fontSize: '12px' }}
                    >
                      Aramayı İptal Et
                    </button>
                  </div>
                </div>
              )}

              {socialStep === 'no-match' && (
                <div style={{ backgroundColor: '#07060b', padding: '26px 20px', borderRadius: '10px', border: '1px solid rgba(214, 180, 108, 0.34)', textAlign: 'center' }}>
                  <h4 style={{ color: '#ead29c', margin: '0 0 8px 0', fontSize: '16px' }}>
                    Şu An Çevrimiçi Gerçek Eşleşme Bulunamadı
                  </h4>
                  <p style={{ color: '#9e99a8', fontSize: '13px', lineHeight: 1.55, margin: '0 0 18px 0' }}>
                    Şu an senin filtrenle eşleşen başka bir çevrimiçi kullanıcı beklemiyor. İstersen 25 saniye daha bekleyebilir ya da şimdilik yapay sohbet arkadaşıyla konuşabilirsin.
                  </p>
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => startMatching(matchPref)}
                      style={{ padding: '11px 20px', backgroundColor: '#d6b46c', color: '#09080d', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', fontSize: '13px' }}
                    >
                      25 Saniye Daha Ara
                    </button>
                    <button
                      type="button"
                      onClick={startAiCompanionChat}
                      style={{ padding: '11px 18px', backgroundColor: '#181523', color: '#ead29c', border: '1px solid rgba(214, 180, 108, 0.34)', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}
                    >
                      Yapay Yolcuyla Sohbet Et
                    </button>
                    <button
                      type="button"
                      onClick={() => setSocialStep('none')}
                      style={{ padding: '11px 14px', backgroundColor: 'transparent', color: '#9e99a8', border: '1px solid rgba(242, 239, 233, 0.12)', borderRadius: '8px', cursor: 'pointer', fontSize: '12px' }}
                    >
                      Vazgeç
                    </button>
                  </div>
                </div>
              )}

              {socialStep === 'matched' && matchSession && (
                <div style={{ backgroundColor: '#07060b', padding: '25px', borderRadius: '8px', border: '1px solid #D4AF37', textAlign: 'center' }}>
                  <p style={{ color: matchSession.is_real_user ? '#6fa894' : '#ead29c', fontSize: '12.5px', marginBottom: '8px', fontWeight: 'bold', letterSpacing: '1px' }}>
                    {matchSession.is_real_user ? '✓ GERÇEK İNSANLA CANLI EŞLEŞME' : '✦ YAPAY SOHBET ARKADAŞI'}
                  </p>
                  <h3 style={{ color: '#f8fafc', fontSize: '20px', margin: '5px 0' }}>✦ Anonim Yolcu</h3>
                  <p style={{ color: '#94a3b8', fontSize: '12px', margin: '0 0 10px 0', fontStyle: 'italic' }}>
                    Kimliği gizli · İsterseniz sohbette karşılıklı onayla anonimliği kaldırabilirsiniz.
                  </p>
                  <p style={{ color: '#9ca3af', fontSize: '13px', marginBottom: '20px' }}>Teolojik Uyum Skoru: <span style={{ color: '#FFE699', fontSize: '18px', fontWeight: 'bold' }}>%{matchSession.compatibility}</span></p>
                  <button onClick={() => setSocialStep('chat')} style={{ padding: '12px 28px', backgroundColor: '#D4AF37', color: '#07060c', border: 'none', cursor: 'pointer', fontWeight: 'bold', borderRadius: '6px', fontSize: '14px' }}>
                    ✦ Sohbete Başla
                  </button>
                </div>
              )}

              {(socialStep === 'chat' || socialStep === 'revealed') && matchSession && (
                <ChatRoom
                  key={matchSession.session_id}
                  session={matchSession}
                  initialMessages={initialMessages}
                  soundEnabled={soundEnabled}
                  currentUsername={activeSocialUsername}
                  onOpenFriendsModal={(dmId) => {
                    setFriendsFocusDmId(dmId || null);
                    setShowFriendsModal(true);
                  }}
                  onFriendsUpdated={() => refreshFriendRequestsCount(activeSocialUsername)}
                  onFindNewMatch={(excludePartnerName) => {
                    const nextExcluded = excludePartnerName
                      ? Array.from(new Set([...excludedPartners, excludePartnerName])).slice(-20)
                      : excludedPartners;
                    setExcludedPartners(nextExcluded);
                    setMatchSession(null);
                    setInitialMessages([]);
                    startMatching(matchPref, nextExcluded);
                  }}
                  onLeaveChat={() => {
                    if (matchSession?.partner_name) {
                      setExcludedPartners((prev) =>
                        Array.from(new Set([...prev, matchSession.partner_name])).slice(-20)
                      );
                    }
                    setMatchSession(null);
                    setInitialMessages([]);
                    setSocialStep('belief-preference');
                  }}
                />
              )}
            </div>

            <button onClick={() => { setResult(null); setTestType(null); setDuoResult(null); setSocialStep('none'); }} style={{ marginTop: '40px', padding: '10px', background: 'transparent', border: 'none', color: '#6b7280', textDecoration: 'underline', cursor: 'pointer' }}>
              Başa Dön / Yeni Test
            </button>
          </div>
        )}


        {/* TEST SEÇİM EKRANI */}
        {!testType && !result ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center', marginTop: '6px' }}>
            <div data-motion="reveal" className="kozmo-test-grid">
              {/* Hızlı Keşif */}
              <SpotlightButton
                type="button"
                className="kozmo-test-card"
                onClick={() => handleTestSelection('short')}
                style={{
                  width: '100%',
                  padding: '15px 16px',
                  backgroundColor: 'transparent',
                  color: '#f2efe9',
                  cursor: 'pointer',
                  textAlign: 'left',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '6px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '6px' }}>
                  <span className="kozmo-serif" style={{ fontSize: 'clamp(17px, 3.8vw, 19px)', fontWeight: 600, color: '#f2efe9', lineHeight: 1.25 }}>
                    Hızlı Keşif · 2 Dakika
                  </span>
                  <span style={{ fontSize: '10px', color: '#9e99a8', padding: '2px 0', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                    Kısa
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '12px', color: '#9e99a8', lineHeight: '1.45' }}>
                  Kısa ve odaklanmış profil · 12 Soru ve 1 Hayati İkilem
                </p>
              </SpotlightButton>

              {/* Derinleşme Modu (Birincil Önerilen Odak) */}
              <SpotlightButton
                type="button"
                className="kozmo-test-card kozmo-test-card-featured"
                onClick={() => handleTestSelection('medium')}
                style={{
                  width: '100%',
                  padding: '15px 16px',
                  backgroundColor: 'transparent',
                  color: '#ead29c',
                  cursor: 'pointer',
                  textAlign: 'left',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '6px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '6px' }}>
                  <span className="kozmo-serif" style={{ fontSize: 'clamp(17px, 3.8vw, 19px)', fontWeight: 600, color: '#f2efe9', lineHeight: 1.25 }}>
                    Derinleşme · 24 Soru
                  </span>
                  <span style={{ fontSize: '10px', backgroundColor: 'rgba(214, 180, 108, 0.14)', border: '1px solid rgba(214, 180, 108, 0.38)', color: '#ead29c', padding: '2px 7px', borderRadius: '4px', fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                    Önerilen
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '12px', color: '#9e99a8', lineHeight: '1.45' }}>
                  Dengeli felsefi harita · 24 Soru ve 2 Hayati İkilem
                </p>
              </SpotlightButton>

              {/* Kapsamlı Analiz */}
              <SpotlightButton
                type="button"
                className="kozmo-test-card"
                onClick={() => handleTestSelection('long')}
                style={{
                  width: '100%',
                  padding: '15px 16px',
                  backgroundColor: 'transparent',
                  color: '#f2efe9',
                  cursor: 'pointer',
                  textAlign: 'left',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '6px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '6px' }}>
                  <span className="kozmo-serif" style={{ fontSize: 'clamp(17px, 3.8vw, 19px)', fontWeight: 600, color: '#f2efe9', lineHeight: 1.25 }}>
                    Kapsamlı Analiz · 36 Soru
                  </span>
                  <span style={{ fontSize: '10px', color: '#9e99a8', padding: '2px 0', whiteSpace: 'nowrap', flexShrink: 0, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                    Tam Profil
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '12px', color: '#9e99a8', lineHeight: '1.45' }}>
                  Tüm nüanslarıyla tam analiz · 36 Soru ve 3 Hayati İkilem
                </p>
              </SpotlightButton>
            </div>

            {/* En Çok Yankılanan Fısıltı Altyazı Şeridi */}
            {topWhisper && (
              <button
                type="button"
                className="kozmo-whisper-ticker"
                onClick={() => {
                  playTone(480, 'sine', 0.14, soundEnabled);
                  setShowConfessionWall(true);
                }}
                title="Tüm fısıltıları görmek için tıkla"
              >
                <span className="kozmo-whisper-ticker-badge">
                  En Çok Yankılanan
                </span>
                <div className="kozmo-whisper-ticker-viewport">
                  <div className="kozmo-whisper-ticker-track">
                    {[0, 1, 2, 3].map((dup) => (
                      <span key={dup} className="kozmo-whisper-ticker-item">
                        <span>&ldquo;{topWhisper.text}&rdquo;</span>
                        <span className="kozmo-whisper-ticker-meta">
                          · {topWhisper.echoCount} yankı · Fısıltılar
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            )}

            {/* Kozmos Stack — Mini Oyun Daveti */}
            <a
              href="https://coderuur.github.io/kozmos-stack/"
              target="_blank"
              rel="noopener noreferrer"
              className="kozmo-stack-banner"
              onClick={() => playTone(520, 'sine', 0.12, soundEnabled)}
              aria-label="Kozmos Stack mini oyununu yeni sekmede aç"
            >
              <div className="kozmo-stack-banner-left">
                <span className="kozmo-stack-banner-icon" aria-hidden="true">
                  <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
                    <polygon points="16,18 26,23 16,28 6,23" fill="#171424" stroke="rgba(214, 180, 108, 0.52)" strokeWidth="1.2" strokeLinejoin="round" />
                    <polygon points="16,12 24.5,16.2 16,20.5 7.5,16.2" fill="#1c1829" stroke="rgba(234, 210, 156, 0.78)" strokeWidth="1.2" strokeLinejoin="round" />
                    <polygon points="16,5 23,8.5 16,12 9,8.5" fill="rgba(214, 180, 108, 0.22)" stroke="#ead29c" strokeWidth="1.3" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="kozmo-stack-banner-copy">
                  <span className="kozmo-serif kozmo-stack-banner-title">
                    Kozmos Stack · Mini Oyunumuzu Dene
                  </span>
                  <span className="kozmo-stack-banner-sub">
                    Biraz mola ver — bakalım kozmik kuleni kurabilecek misin?
                  </span>
                </span>
              </div>
              <span className="kozmo-stack-banner-cta">Oyna ↗</span>
            </a>
          </div>
        ) : null}

        {/* TEST ÇÖZME EKRANI */}
        {testType && !result ? (
          <div>
            {/* 1. KART / STEPPER MODU (Mobil & Odaklanmış Görünüm) */}
            {viewMode === 'stepper' ? (
              <div className="kozmo-stepper-card" style={{ backgroundColor: 'rgba(17, 15, 28, 0.97)', padding: '35px 25px', borderRadius: '12px', border: '1px solid rgba(212, 175, 55, 0.4)', boxShadow: '0 10px 40px rgba(0,0,0,0.6)' }}>
                {/* Soru Sayacı */}
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', marginBottom: '14px', fontSize: '12px', color: '#FFE699', letterSpacing: '1px' }}>
                  <span>✦ {currentStep < currentQuestions.length ? `SORU ${currentStep + 1} / ${currentQuestions.length}` : 'HAYATİ İKİLEM'}</span>
                  <span style={{ color: '#94a3b8' }}>
                    {testType === 'short' ? 'HIZLI KEŞİF' : testType === 'medium' ? 'DERİNLEŞME' : 'KAPSAMLI ANALİZ'}
                  </span>
                </div>

                {/* Sıcak & Samimi İlerleme Fısıltısı */}
                <div style={{ fontSize: '12px', color: '#cbd5e1', marginBottom: '20px', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {(() => {
                    const ratio = currentStep / Math.max(1, currentQuestions.length);
                    if (ratio < 0.25) return 'İlk adımlar: Aklına gelen ilk içgüdüsel hisse güven.';
                    if (ratio < 0.55) return 'Derinleşiyoruz: Zihinsel desenlerin belirginleşmeye başlıyor.';
                    if (ratio < 0.85) return 'Derin sulardayız: Yanıtların dengeli bir felsefi portre çiziyor.';
                    return 'Son aşama: Arketipini ortaya çıkarmaya çok az kaldı.';
                  })()}
                </div>

                {/* Normal Soru */}
                {currentStep < currentQuestions.length ? (
                  <FadeSlideContent transitionKey={currentStep}>
                    <p style={{ fontSize: 'clamp(16px, 4.5vw, 20px)', lineHeight: '1.6', marginBottom: '24px', color: '#f8fafc', minHeight: '60px' }}>
                      {currentQuestions[currentStep]}
                    </p>

                    {/* Hızlı Seçim Butonları (Dinamik Ölçek) */}
                    <div className="kozmo-scale-grid" style={{ marginBottom: '25px' }}>
                      {activeScale.map((btn) => (
                        <button
                          key={btn.val}
                          onClick={() => {
                            handleSliderChange(currentStep, btn.val.toString());
                            playTone(400 + btn.val * 300, 'sine', 0.2, soundEnabled);
                          }}
                          style={{
                            padding: '10px 4px',
                            backgroundColor: vector[currentStep] === btn.val ? 'rgba(212, 175, 55, 0.25)' : '#0e0c18',
                            border: `1px solid ${vector[currentStep] === btn.val ? '#D4AF37' : '#2d2645'}`,
                            borderRadius: '8px',
                            color: vector[currentStep] === btn.val ? '#FFE699' : '#94a3b8',
                            fontSize: '12px',
                            cursor: 'pointer',
                            fontWeight: vector[currentStep] === btn.val ? 'bold' : 'normal',
                            transition: 'all 0.15s'
                          }}
                        >
                          <span style={{ fontSize: '11px', display: 'block', opacity: 0.7, marginBottom: '2px' }}>{btn.icon}</span>
                          {btn.label}
                        </button>
                      ))}
                    </div>

                    {/* Hassas Slider (-1 ile +1 arası) */}
                    <input
                      type="range"
                      min="-1"
                      max="1"
                      step="0.1"
                      value={Number(((vector[currentStep] ?? 0.5) * 2 - 1).toFixed(2))}
                      onChange={(e) => {
                        const signed = parseFloat(e.target.value);
                        handleSliderChange(currentStep, ((signed + 1) / 2).toFixed(2));
                      }}
                      style={{ width: '100%', cursor: 'pointer', accentColor: '#D4AF37' }}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', marginTop: '10px', fontSize: '12px', color: '#6b7280' }}>
                      <span style={{ textAlign: 'left' }}>Hiç Katılmıyorum (-1)</span>
                      <span style={{ color: '#FFE699', fontWeight: 'bold', fontSize: '14px', textAlign: 'center' }}>
                        {(() => {
                          const s = Math.round(((vector[currentStep] ?? 0.5) * 2 - 1) * 10) / 10;
                          return s > 0 ? `+${s}` : `${s}`;
                        })()}
                      </span>
                      <span style={{ textAlign: 'right' }}>Tamamen Katılıyorum (+1)</span>
                    </div>
                  </FadeSlideContent>
                ) : (
                  /* İkilem Senaryosu (Adım başına 1 ikilem — tek ekrana sığar) */
                  <FadeSlideContent transitionKey={`dilemma-${currentStep}`}>
                    {(() => {
                      const dIdx = Math.min(
                        Math.max(0, currentDilemmas.length - 1),
                        Math.max(0, currentStep - currentQuestions.length)
                      );
                      const d = currentDilemmas[dIdx];
                      if (!d) return null;
                      return (
                        <div>
                          <p style={{ fontSize: 'clamp(15px, 4vw, 18px)', lineHeight: '1.55', marginBottom: '18px', color: '#f8fafc' }}>
                            {d.text}
                          </p>
                          {d.options.map((opt: any, optIndex: number) => (
                            <label
                              key={optIndex}
                              style={{
                                display: 'block',
                                padding: '13px 14px',
                                border: `1px solid ${dilemmaVector[dIdx] === opt.val ? '#D4AF37' : '#332d4a'}`,
                                borderRadius: '8px',
                                marginBottom: '10px',
                                cursor: 'pointer',
                                backgroundColor: dilemmaVector[dIdx] === opt.val ? 'rgba(212, 175, 55, 0.15)' : '#0e0c18',
                                transition: 'all 0.2s'
                              }}
                            >
                              <input
                                type="radio"
                                name={`dilemma-${dIdx}`}
                                value={opt.val}
                                checked={dilemmaVector[dIdx] === opt.val}
                                onChange={() => {
                                  handleDilemmaChange(dIdx, opt.val);
                                  playTone(540, 'triangle', 0.3, soundEnabled);
                                }}
                                style={{ marginRight: '10px', accentColor: '#D4AF37' }}
                              />
                              <span style={{ fontSize: '13.5px', color: '#e2e8f0', lineHeight: '1.4' }}>{opt.label}</span>
                            </label>
                          ))}
                        </div>
                      );
                    })()}
                  </FadeSlideContent>
                )}

                {/* Gezinme Butonları (Önceki / Sonraki / Tamamla) */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', marginTop: '30px', gap: '10px' }}>
                  <button
                    onClick={() => {
                      if (currentStep > 0) {
                        setCurrentStep(currentStep - 1);
                        playTone(380, 'sine', 0.2, soundEnabled);
                      }
                    }}
                    disabled={currentStep === 0}
                    style={{
                      padding: '12px 16px',
                      backgroundColor: currentStep === 0 ? '#12101a' : '#181523',
                      border: '1px solid rgba(242, 239, 233, 0.12)',
                      color: currentStep === 0 ? '#6e6a78' : '#f2efe9',
                      borderRadius: '8px',
                      cursor: currentStep === 0 ? 'not-allowed' : 'pointer',
                      fontSize: '13px',
                      flexShrink: 0
                    }}
                  >
                    Önceki Soru
                  </button>

                  {currentStep < totalQuestions - 1 ? (
                    <MagneticButton
                      type="button"
                      onClick={() => {
                        setCurrentStep(currentStep + 1);
                        playTone(520, 'sine', 0.2, soundEnabled);
                      }}
                      style={{
                        padding: '12px 20px',
                        backgroundColor: '#d6b46c',
                        border: 'none',
                        color: '#09080d',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 700,
                        fontSize: '13px',
                        flexShrink: 0,
                        maxWidth: '100%'
                      }}
                    >
                      Sonraki Soru
                    </MagneticButton>
                  ) : (
                    <MagneticButton
                      type="button"
                      disabled={isCalculatingMatch}
                      onClick={calculateMatch}
                      style={{
                        padding: '12px 22px',
                        backgroundColor: isCalculatingMatch ? '#8b7644' : '#d6b46c',
                        border: 'none',
                        color: '#09080d',
                        borderRadius: '8px',
                        cursor: isCalculatingMatch ? 'wait' : 'pointer',
                        fontWeight: 700,
                        fontSize: '13.5px',
                        flexShrink: 0,
                        maxWidth: '100%'
                      }}
                    >
                      {isCalculatingMatch ? 'Analiz Hesaplanıyor...' : 'Analizimi Başlat'}
                    </MagneticButton>
                  )}
                </div>
              </div>
            ) : (
              /* 2. LİSTE MODU (Klasik Tümünü Alt Alta Görme) */
              <div style={{ backgroundColor: '#110f1c', padding: '35px 25px', borderRadius: '12px', border: '1px solid #2d2645' }}>
                <div style={{ textAlign: 'right', marginBottom: '20px', color: '#FFE699', fontSize: '13px' }}>
                  {currentQuestions.length} Soruluk Test
                </div>

                {currentQuestions.map((q, index) => (
                  <div key={index} style={{ marginBottom: '35px' }}>
                    <p style={{ fontSize: '17px', lineHeight: '1.5', marginBottom: '12px' }}>
                      <span style={{ color: '#FFE699', fontWeight: 'bold' }}>{index + 1}.</span> {q}
                    </p>
                    <input
                      type="range"
                      min="-1"
                      max="1"
                      step="0.1"
                      value={Number(((vector[index] ?? 0.5) * 2 - 1).toFixed(2))}
                      onChange={(e) => {
                        const signed = parseFloat(e.target.value);
                        handleSliderChange(index, ((signed + 1) / 2).toFixed(2));
                      }}
                      style={{ width: '100%', cursor: 'pointer', accentColor: '#D4AF37' }}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', marginTop: '8px', fontSize: '12px', color: '#6b7280' }}>
                      <span style={{ textAlign: 'left' }}>Hiç Katılmıyorum (-1)</span>
                      <span style={{ color: '#FFE699', textAlign: 'center' }}>
                        {(() => {
                          const s = Math.round(((vector[index] ?? 0.5) * 2 - 1) * 10) / 10;
                          return s > 0 ? `+${s}` : `${s}`;
                        })()}
                      </span>
                      <span style={{ textAlign: 'right' }}>Tamamen Katılıyorum (+1)</span>
                    </div>
                  </div>
                ))}

                {currentDilemmas.map((d, index) => (
                  <div key={`dilemma-${index}`} style={{ marginBottom: '35px', padding: '20px', backgroundColor: '#171426', border: '1px dashed #e0245e', borderRadius: '8px' }}>
                    <p style={{ fontSize: '17px', lineHeight: '1.5', marginBottom: '18px', color: '#e5e7eb' }}>{d.text}</p>
                    {d.options.map((opt: any, optIndex: number) => (
                      <label key={optIndex} style={{ display: 'block', padding: '14px', border: '1px solid #3d3558', borderRadius: '4px', marginBottom: '10px', cursor: 'pointer', backgroundColor: dilemmaVector[index] === opt.val ? 'rgba(214, 175, 55, 0.15)' : 'transparent' }}>
                        <input type="radio" name={`dilemma-${index}`} value={opt.val} checked={dilemmaVector[index] === opt.val} onChange={() => handleDilemmaChange(index, opt.val)} style={{ marginRight: '10px', accentColor: '#D4AF37' }} />
                        <span style={{ fontSize: '14px', color: '#d1d5db' }}>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                ))}

                <button disabled={isCalculatingMatch} onClick={calculateMatch} style={{ width: '100%', padding: '16px', backgroundColor: isCalculatingMatch ? '#8b7644' : '#d6b46c', color: '#09080d', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: isCalculatingMatch ? 'wait' : 'pointer', fontWeight: 700 }}>
                  {isCalculatingMatch ? 'ANALİZ HESAPLANIYOR...' : 'RUHSAL UYUMUMU HESAPLA'}
                </button>
              </div>
            )}
          </div>
        ) : null}

        {/* ALT BİLGİ (FOOTER — Yalnızca Sonuç Ekranında, Soru Ekranında Kaydırma Yapmasın Diye Gizli) */}
        {Boolean(result) && (
          <footer style={{ marginTop: '70px', padding: '30px 10px', textAlign: 'center', borderTop: '1px solid rgba(255, 230, 153, 0.1)' }}>
            <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 8px 0', letterSpacing: '1px' }}>
              ✦ KOZMOS · Bilinçaltı Felsefi Harita Platformu
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', flexWrap: 'wrap', fontSize: '11px', color: '#94a3b8', marginBottom: '10px' }}>
              <a href="https://kozmoss.vercel.app" target="_blank" rel="noopener noreferrer" style={{ color: '#ead29c', textDecoration: 'none' }}>
                kozmoss.vercel.app
              </a>
              <span aria-hidden="true" style={{ opacity: 0.4 }}>·</span>
              <a href="https://coderuur.github.io/kozmos-stack/" target="_blank" rel="noopener noreferrer" style={{ color: '#ead29c', textDecoration: 'none' }}>
                Kozmos Stack Mini Oyun ↗
              </a>
            </div>
            <button
              type="button"
              onClick={() => setShowPolicy(true)}
              style={{ background: 'transparent', border: 'none', color: '#64748b', fontSize: '11px', textDecoration: 'underline', cursor: 'pointer' }}
            >
              Felsefi Gizlilik ve Güvenlik İlkeleri · KVKK
            </button>
          </footer>
        )}
        </div>

        {/* SAĞ YAN PANEL: TAROT FALI & KAHVE FALI (Yalnızca Ana Menüde) */}
        {!testType && !result && (
          <aside className="kozmo-side-rail kozmo-side-rail-right" aria-label="Tarot ve Kahve Falı">
            <SidePortalCard
              kind="tarot"
              title="Tarot Falı"
              subtitle="Tamamen rastgele kart açılımı"
              onClick={() => setActivePortalIntro('tarot')}
            />
            <SidePortalCard
              kind="coffee"
              title="Kahve Falı"
              subtitle="Fincan fotoğrafı telve analizi"
              onClick={() => setActivePortalIntro('coffee')}
            />
          </aside>
        )}
      </div>

      {/* EVRENSEL MODALLAR (Stacking context bağımsız - Z-Index 99999) */}
      {showArchetype && result && (
        <ArchetypeModal
          result={result}
          soundEnabled={soundEnabled}
          onClose={() => setShowArchetype(false)}
        />
      )}

      {showModal && result && (
        <BeliefDetailModal
          result={result}
          onClose={() => setShowModal(false)}
        />
      )}

      {showAuth && (
        <AuthModal
          soundEnabled={soundEnabled}
          onClose={() => setShowAuth(false)}
          onSuccess={(user, token) => {
            setCurrentUser(user);
            setAuthToken(token);
            if (result) {
              handleSaveResultToPassport(token, user);
            }
          }}
        />
      )}

      {showProfile && authToken && (
        <ProfileModal
          token={authToken}
          soundEnabled={soundEnabled}
          onClose={() => setShowProfile(false)}
          onLogout={handleLogout}
        />
      )}

      {showPolicy && (
        <FooterPolicyModal onClose={() => setShowPolicy(false)} />
      )}

      {showOracle && (
        <DailyOracle
          soundEnabled={soundEnabled}
          onClose={() => setShowOracle(false)}
        />
      )}

      {showConstellation && (
        <ConstellationModal
          soundEnabled={soundEnabled}
          userArchetype={result?.archetype}
          onClose={() => setShowConstellation(false)}
        />
      )}

      {/* 8. KOZMİK İLİŞKİ & ÇATIŞMA RAPORU (DUO 2.0) */}
      {showDuoReport && result && (
        <DuoReportModal
          userResult={result}
          partnerName={duoInvite?.archetype ? 'Arkadaşın' : 'Partner'}
          partnerArchetype={duoInvite?.archetype || 'Gelenek Muhafızı'}
          partnerPercentage={duoInvite?.percentage || 85}
          soundEnabled={soundEnabled}
          onClose={() => setShowDuoReport(false)}
        />
      )}

      {/* 9. BENİ NE KADAR TANIYORSUN? MEYDAN OKUMA (OLUŞTURUCU) */}
      {showDuelModal && (
        <SoulDuelModal
          mode="create"
          userName={currentUser?.username || 'Gezgin'}
          userArchetype={result?.archetype || 'Kozmik Yolcu'}
          soundEnabled={soundEnabled}
          onClose={() => setShowDuelModal(false)}
        />
      )}

      {/* 10. BENİ NE KADAR TANIYORSUN? MEYDAN OKUMA (MİSAFİR TAHMİN EDER) */}
      {activeDuel && (
        <SoulDuelModal
          mode="play"
          duelData={activeDuel}
          soundEnabled={soundEnabled}
          onClose={() => setActiveDuel(null)}
          onTakeTest={() => {
            setActiveDuel(null);
            handleTestSelection('short');
          }}
        />
      )}

      {/* 11. KOZMİK GECE FISILTILARI & İTİRAF DUVARI */}
      {showConfessionWall && (
        <ConfessionWallModal
          userArchetype={result?.archetype}
          soundEnabled={soundEnabled}
          onClose={() => setShowConfessionWall(false)}
        />
      )}

      {/* ===== v2.0 YENİ KOMPLEKS KATMANLAR ===== */}

      {/* 12. FELSEFİ EVRİM HARİTASI */}
      {showEvolution && (
        <EvolutionModal onClose={() => setShowEvolution(false)} />
      )}

      {/* 13. GÖLGE BENLİK ANALİZİ */}
      {showShadowSelf && result && (
        <ShadowSelfModal
          vector5d={compressVectorTo5D(vector, categoryMap)}
          primaryBelief={result.belief_name}
          primaryArchetype={result.archetype}
          soundEnabled={soundEnabled}
          onClose={() => setShowShadowSelf(false)}
        />
      )}

      {/* 14. KÖR NOKTA SKORU */}
      {showBlindSpot && result && (
        <BlindSpotModal
          vector5d={compressVectorTo5D(vector, categoryMap)}
          archetype={result.archetype}
          soundEnabled={soundEnabled}
          onRefinedVector={(newVec) => {
            // Yeni rafine vektörü kaydet
            localStorage.setItem('kozmo_past_vector', JSON.stringify(newVec));
          }}
          onClose={() => setShowBlindSpot(false)}
        />
      )}

      {/* 15. RÜYA ARŞİVİ (Test Öncesi & Sonrası Doğrudan Açılır) */}
      {showDreamArchive && (
        <DreamArchiveModal
          archetype={result?.archetype || 'KEŞİF YOLCUSU'}
          vector5d={result ? compressVectorTo5D(vector, categoryMap) : [0.5, 0.5, 0.5, 0.5, 0.5]}
          soundEnabled={soundEnabled}
          hasCompletedTest={Boolean(result)}
          onStartBlendTest={() => {
            setShowDreamArchive(false);
            handleTestSelection('short');
          }}
          onClose={() => setShowDreamArchive(false)}
        />
      )}

      {/* 16. KOZMİK MAHKEME */}
      {showCosmicCourt && result && (
        <CosmicCourtModal
          archetype={result.archetype}
          vector5d={compressVectorTo5D(vector, categoryMap)}
          soundEnabled={soundEnabled}
          onClose={() => setShowCosmicCourt(false)}
        />
      )}

      {/* 18. ZIT FİLOZOFLA 3 TUR SOKRATİK DÜELLO */}
      {showOppositeDuel && result && (
        <OppositeDuelModal
          vector5d={compressVectorTo5D(vector, categoryMap)}
          beliefName={result.belief_name}
          soundEnabled={soundEnabled}
          onClose={() => setShowOppositeDuel(false)}
        />
      )}

      {/* 19. FELSEFİ BURÇ MİZAÇ OKUMASI (Test Öncesi Huni) */}
      {showZodiacModal && (
        <ZodiacPhilosophyModal
          soundEnabled={soundEnabled}
          onClose={() => setShowZodiacModal(false)}
          onStartBlendTest={(signName) => {
            setSelectedZodiac(signName);
            setShowZodiacModal(false);
            handleTestSelection('short');
          }}
        />
      )}

      {/* 20. TAROT FALI (Tamamen Rastgele 22 Büyük Arkana Çekimi) */}
      {showTarotModal && (
        <TarotCardModal
          soundEnabled={soundEnabled}
          onClose={() => setShowTarotModal(false)}
          onStartBlendTest={(label) => {
            setSelectedZodiac(label);
            setShowTarotModal(false);
            handleTestSelection('short');
          }}
        />
      )}

      {/* 21. KAHVE FALI (Sıkı Fincan Doğrulamalı Gerçek Görsel Analiz) */}
      {showCoffeeModal && (
        <CoffeeFortuneModal
          soundEnabled={soundEnabled}
          onClose={() => setShowCoffeeModal(false)}
          onStartBlendTest={(label) => {
            setSelectedZodiac(label);
            setShowCoffeeModal(false);
            handleTestSelection('short');
          }}
        />
      )}

      {/* 22. PORTAL AÇILIŞ RİTÜEL ANİMASYONU (Rüya / Burç / Kahve / Tarot) */}
      {activePortalIntro && (
        <PortalTransitionOverlay
          kind={activePortalIntro}
          soundEnabled={soundEnabled}
          onComplete={() => {
            const finished = activePortalIntro;
            setActivePortalIntro(null);
            if (finished === 'dream') setShowDreamArchive(true);
            else if (finished === 'zodiac') setShowZodiacModal(true);
            else if (finished === 'coffee') setShowCoffeeModal(true);
            else if (finished === 'tarot') setShowTarotModal(true);
          }}
        />
      )}

      {/* 23. ARKADAŞLARIM & ÖZEL SOHBET (DM) MODALI */}
      {showFriendsModal && (
        <FriendsModal
          currentUsername={activeSocialUsername}
          soundEnabled={soundEnabled}
          initialFocusDmSessionId={friendsFocusDmId}
          onPendingCountChange={(cnt) => setPendingFriendCount(cnt)}
          onClose={() => {
            setShowFriendsModal(false);
            setFriendsFocusDmId(null);
          }}
        />
      )}

      {/* 23B. HINGE TARZI ANONİM AĞ & EŞLEŞME UYGULAMASI */}
      {showHingeHub && (
        <HingeDatingHub
          vector5d={compressVectorTo5D(vector, categoryMap)}
          archetype={result?.archetype || currentUser?.archetype || 'KOZMİK YOLCU'}
          beliefName={result?.belief_name || ''}
          currentUsername={activeSocialUsername}
          soundEnabled={soundEnabled}
          onClose={() => setShowHingeHub(false)}
          onOpenFriendsModal={(dmId) => {
            setShowHingeHub(false);
            setFriendsFocusDmId(dmId || null);
            setShowFriendsModal(true);
          }}
          onFriendsUpdated={() => refreshFriendRequestsCount(activeSocialUsername)}
        />
      )}

      {/* 24. @UGUR MODERASYON & GÜVENLİK PANELİ */}
      {showModerationModal && isUgurModerator && authToken && (
        <ModerationModal
          token={authToken}
          soundEnabled={soundEnabled}
          onOpenCountChange={(cnt) => setModerationOpenCount(cnt)}
          onRelogin={() => {
            setShowModerationModal(false);
            handleLogout();
            setShowAuth(true);
          }}
          onClose={() => setShowModerationModal(false)}
        />
      )}

      {/* Test Ortası Anlık Zihin Sinyali */}
      {midTestSignal && testType && !result && (
        <div style={{
          position: 'fixed',
          bottom: '22px',
          left: '50%',
          transform: midSignalFading ? 'translate(-50%, 10px)' : 'translate(-50%, 0)',
          opacity: midSignalFading ? 0 : 1,
          transition: 'opacity 0.3s ease, transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
          pointerEvents: midSignalFading ? 'none' : 'auto',
          maxWidth: '92vw',
          width: '460px',
          backgroundColor: '#12111a',
          border: '1px solid rgba(212, 175, 55, 0.55)',
          borderRadius: '12px',
          padding: '12px 16px',
          zIndex: 9998,
          boxShadow: '0 12px 35px rgba(0, 0, 0, 0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px'
        }}>
          <span style={{ fontSize: '12.5px', color: '#FFE699', lineHeight: 1.45 }}>
            ✦ {midTestSignal}
          </span>
          <button
            type="button"
            onClick={() => setMidTestSignal(null)}
            aria-label="Kapat"
            style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '16px', cursor: 'pointer', lineHeight: 1 }}
          >
            ✕
          </button>
        </div>
      )}
      {/* Mobil Native Alt Sekme Çubuğu & Portallar Alt Çekmecesi (Yalnızca <= 768px) */}
      <MobileBottomNav
        isLoggedIn={Boolean(currentUser)}
        username={currentUser?.username}
        pendingFriendCount={pendingFriendCount}
        activeView={result ? 'result' : testType ? 'quiz' : 'home'}
        soundEnabled={soundEnabled}
        onGoHome={() => {
          setTestType(null);
          setResult(null);
          setDuoResult(null);
          setSocialStep('none');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenPortal={(kind) => setActivePortalIntro(kind)}
        onOpenConfessions={() => setShowConfessionWall(true)}
        onOpenFriends={() => {
          setFriendsFocusDmId(null);
          setShowFriendsModal(true);
        }}
        onOpenProfileOrAuth={() => {
          if (currentUser) setShowProfile(true);
          else setShowAuth(true);
        }}
      />
    </div>
  );
}
