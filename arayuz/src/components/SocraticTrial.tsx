'use client';

import React, { useState } from 'react';
import { playTone, playCosmicChime } from '../lib/audio';
import { getApiUrl } from '../lib/api';

interface SocraticTrialProps {
  archetype: string;
  beliefName: string;
  soundEnabled: boolean;
}

interface OpponentPhilosopher {
  name: string;
  title: string;
  avatarIcon: string;
  challenge: string;
}

interface SocraticVerdict {
  stance: 'respect' | 'challenge' | 'playful_push';
  verdict: string;
  follow_up: string;
  userAnswer: string;
}

const getOpponent = (archetype: string, beliefName: string): OpponentPhilosopher => {
  const norm = (archetype + ' ' + beliefName).toLowerCase();

  if (norm.includes('hiçlik') || norm.includes('nihil')) {
    return {
      name: 'Mevlânâ Celâleddîn-i Rûmî',
      title: 'Aşkın ve Varlığın Şairi',
      avatarIcon: '🕯️',
      challenge: 'Madem her şey anlamsız bir boşluktan ibaretti dostum; bu testi çözerken kalbinde parlayan o hakikati anlama telaşı ve merak ateşi neyin nesiydi?'
    };
  }

  if (norm.includes('stoa') || norm.includes('kale') || norm.includes('akıl')) {
    return {
      name: 'Friedrich Nietzsche',
      title: 'Putların Kırıcısı',
      avatarIcon: '⚡',
      challenge: 'Duygularını demir bir zırhla bastırmak sence erdem mi, yoksa hayattan, trajediden ve tutkunun fırtınasından korkmanın korkakça bir maskesi mi?'
    };
  }

  if (norm.includes('akış') || norm.includes('pante') || norm.includes('doğa') || norm.includes('tao')) {
    return {
      name: 'Arthur Schopenhauer',
      title: 'Karanlık İradenin Filozofu',
      avatarIcon: '🥀',
      challenge: 'Doğayı tanrı sayıp her şeyin kutsal bir ahenk olduğunu söylüyorsun; peki doğadaki acımasız vahşet, avlanan ceylanın feryadı ve dinmeyen ıstırap da bu ilahi ahengin bir parçası mı?'
    };
  }

  if (norm.includes('deis') || norm.includes('mimar') || norm.includes('rasyon')) {
    return {
      name: 'Søren Kierkegaard',
      title: 'Varoluşsal Kaygının Savaşçısı',
      avatarIcon: '📜',
      challenge: 'Soğuk bir mimar evreni çizip kenara çekildi diyorsun; peki ölüm karşısında kalbinde hissettiğin o açıklanamaz varoluşsal kaygıyı hangi matematiksel formül dindirecek?'
    };
  }

  return {
    name: 'Sokrates',
    title: "Atina'nın At Sineği",
    avatarIcon: '🏛️',
    challenge: 'Bunca soruya yanıt verdin ve kendine bir inanç ismi seçtin; peki gerçekten biliyor musun, yoksa sadece bildiğini mi sanıyorsun?'
  };
};

const evaluateLocally = (philosopher: string, rawInput: string): Omit<SocraticVerdict, 'userAnswer'> => {
  const clean = rawInput.replace(/\s+/g, ' ').trim();
  const lower = clean.toLowerCase();
  const words = clean.split(' ').map((w) => w.replace(/[.,!?;:"'()\[\]]/g, '')).filter(Boolean);
  const quoted = clean.length > 90 ? `${clean.slice(0, 90)}...` : clean;
  const alphaOnly = lower.replace(/[^a-zçğıöşü]/g, '');

  const isGibberish =
    alphaOnly.length < 3 ||
    (alphaOnly.length >= 5 && new Set(alphaOnly.split('')).size <= 2) ||
    /(asdf|qwer|zxcv|jkl|1234)/.test(lower);

  const isEvasive = ['sanane', 'boşver', 'bosver', 'umrumda', 'banane', 'ne bileyim', 'hiçbi', 'hicbi'].some((k) =>
    lower.includes(k)
  );

  if (isGibberish) {
    return {
      stance: 'playful_push',
      verdict: `${philosopher} kaşlarını kaldırıp sana baktı: "${quoted}" bir savunma değil, sorudan kaçış. Kelimelerin arkasına saklanmadan gerçekten ne düşündüğünü tek bir dürüst cümleyle söyle.`,
      follow_up: 'Gerçekten tek bir cümleyle kendini savunmak zorunda kalsan ne derdin?'
    };
  }

  if (isEvasive && words.length <= 5) {
    return {
      stance: 'playful_push',
      verdict: `${philosopher} hafifçe gülümsedi: "${quoted}" diyerek kapıyı kapatıyorsun ama kayıtsızlık bile bir tercihtir. Soruyu geçiştirmek seni cevaptan kurtarmaz; sadece sessizce başka bir şey seçtiğini gösterir.`,
      follow_up: 'Bu soruyu ciddiye almaktan seni alıkoyan şey ne — yorgunluk mu, yoksa vereceğin cevaptan çekinmen mi?'
    };
  }

  if (lower.includes('bilmiyorum') || lower.includes('emin değil') || lower.includes('emin degil') || lower.includes('kararsız')) {
    return {
      stance: 'respect',
      verdict: `${philosopher} başını ağır ağır salladı: "${quoted}" demen, ezberden konuşan bin kişiden daha dürüst. Bilmediğini açıkça kabul etmek cehalet değil; gerçek felsefenin başladığı tam o eşiktir.`,
      follow_up: 'Peki bilmediğin bu karanlıkta kararlarını yine de neye dayanarak veriyorsun?'
    };
  }

  const themes: { keywords: string[]; verdict: string; follow_up: string }[] = [
    {
      keywords: ['kalp', 'his', 'duygu', 'sevgi', 'vicdan', 'sezgi', 'aşk', 'ask', 'merhamet', 'ruh'],
      verdict: `${philosopher} sözünü kesmeden dinledi: "${quoted}" diyerek pusulayı kalbe ve sezgiye çeviriyorsun. Bu samimi bir zemin; ancak hislerimiz zamanla değiştiğinde hakikat de onunla birlikte değişir mi?`,
      follow_up: 'Kalbini dinlediğin bir anda yanıldığını fark etsen, yine de aynı pusulaya güvenir miydin?'
    },
    {
      keywords: ['akıl', 'akil', 'mantık', 'mantik', 'bilim', 'kanıt', 'kanit', 'gerçek', 'gercek', 'deney', 'gözlem', 'gozlem', 'düşün', 'dusun'],
      verdict: `${philosopher} dikkatle not düştü: "${quoted}" sözün aklı ve sınanabilirliği merkeze koyuyor. Sağlam bir kale kuruyorsun; fakat sadece ölçülebilir olana sığmayan anlam, kayıp ve sevgi gibi alanları nereye koyacaksın?`,
      follow_up: 'Aklın açıklayamadığı ama bütün ağırlığıyla hissettiğin bir şeyi sırf kanıtlanamıyor diye yok sayabilir misin?'
    },
    {
      keywords: ['özgür', 'ozgur', 'kendi', 'seçim', 'secim', 'irade', 'anlam', 'yaşa', 'yasa', 'yarat', 'benim'],
      verdict: `${philosopher} gözlerinin içine baktı: "${quoted}" diyerek anlamı dışarıda aramak yerine kendi iradene yaslanıyorsun. Cesur bir duruş; ama kendi kurduğun bu anlamın yükünü yalnız başına ne kadar taşıyabilirsin?`,
      follow_up: 'Hiç kimse seni alkışlamasa ve kimse şahit olmasa, seçtiğin bu değer yine de aynı ağırlıkta kalır mı?'
    },
    {
      keywords: ['tanrı', 'tanri', 'allah', 'yaratıcı', 'yaratici', 'kader', 'inanç', 'inanc', 'iman', 'dua', 'kutsal'],
      verdict: `${philosopher} sakin bir sesle karşılık verdi: "${quoted}" diyerek kendini aşan daha büyük bir düzene yaslanıyorsun. Bu insana derin bir sükûnet verir; fakat inancın gerçekten kendi aradığın mı, yoksa sana hazır sunulan mı?`,
      follow_up: 'İnandığın şeyin en zorlu sorusuyla baş başa kaldığında cevabın hâlâ aynı netlikte mi?'
    },
    {
      keywords: ['acı', 'aci', 'ölüm', 'olum', 'zaman', 'doğa', 'doga', 'evren', 'döngü', 'dongu', 'denge', 'hayat', 'insan'],
      verdict: `${philosopher} başını hafifçe eğdi: "${quoted}" cümlen, hayatın kırılganlığını inkâr etmeden onunla yüzleştiğini gösteriyor. Süslü teselliler yerine gerçeğin ağırlığını taşımak az bulunur bir olgunluktur.`,
      follow_up: 'Bu kabul ediş seni hayattan geri mi çekiyor, yoksa yaşadığın anı daha mı kıymetli kılıyor?'
    }
  ];

  for (const t of themes) {
    if (t.keywords.some((k) => lower.includes(k))) {
      return {
        stance: words.length >= 5 ? 'respect' : 'challenge',
        verdict: t.verdict,
        follow_up: t.follow_up
      };
    }
  }

  if (words.length < 4) {
    return {
      stance: 'challenge',
      verdict: `${philosopher} kısa cevabını tarttı: "${quoted}" diyorsun ama bunun altını doldurmuyorsun. Tek birkaç kelimeyle hüküm vermek kolaydır; asıl mesele bu sözün arkasında hangi gerekçeyle durduğun.`,
      follow_up: `"${quoted}" düşünceni bir adım daha açsan, seni bu sonuca götüren deneyim neydi?`
    };
  }

  return {
    stance: 'respect',
    verdict: `${philosopher} cevabını dikkatle okudu: "${quoted}" derken kalıp bir yanıt vermek yerine kendi cümleni kurmuşsun. Ancak her iddianın görünmeyen bir karşıtı vardır; bu sözünü sarsabilecek en güçlü itirazı düşündün mü?`,
    follow_up: 'Kendi kurduğun bu savunmaya en sert eleştiriyi yine sen yapacak olsan ne söylerdin?'
  };
};

export const SocraticTrial: React.FC<SocraticTrialProps> = ({ archetype, beliefName, soundEnabled }) => {
  const opponent = getOpponent(archetype, beliefName);
  const [response, setResponse] = useState('');
  const [verdict, setVerdict] = useState<SocraticVerdict | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  const handleDefend = async () => {
    const clean = response.trim();
    if (!clean || isEvaluating) return;
    setIsEvaluating(true);
    playTone(460, 'sine', 0.4, soundEnabled);

    try {
      const res = await fetch(`${getApiUrl()}/api/socratic-trial`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          philosopher: opponent.name,
          challenge: opponent.challenge,
          user_response: clean,
          archetype,
          belief_name: beliefName
        })
      });
      if (!res.ok) throw new Error('api_error');
      const data = await res.json();
      if (!data?.verdict) throw new Error('empty_verdict');

      setVerdict({
        stance: data.stance || 'challenge',
        verdict: String(data.verdict),
        follow_up: String(data.follow_up || ''),
        userAnswer: clean
      });
    } catch {
      const local = evaluateLocally(opponent.name, clean);
      setVerdict({
        ...local,
        userAnswer: clean
      });
    } finally {
      setIsEvaluating(false);
      playCosmicChime(soundEnabled);
    }
  };

  const borderColor =
    verdict?.stance === 'respect'
      ? 'rgba(111, 168, 148, 0.55)'
      : verdict?.stance === 'playful_push'
        ? 'rgba(201, 122, 99, 0.55)'
        : 'rgba(214, 180, 108, 0.48)';

  return (
    <div style={{
      backgroundColor: '#110f1c',
      border: '1.5px solid #332d4a',
      borderRadius: '12px',
      padding: '25px',
      marginTop: '30px',
      textAlign: 'left',
      position: 'relative',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px', borderBottom: '1px solid #2d2645', paddingBottom: '14px' }}>
        <span style={{ fontSize: '28px' }}>{opponent.avatarIcon}</span>
        <div>
          <span style={{ fontSize: '11px', color: '#D4AF37', letterSpacing: '3px', textTransform: 'uppercase', fontWeight: 'bold' }}>
            ✦ SOKRATES&apos;İN MAHKEMESİ · FİLOZOFLA YÜZLEŞME
          </span>
          <h4 style={{ margin: '2px 0 0 0', color: '#f8fafc', fontSize: '17px' }}>
            {opponent.name} <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 'normal' }}>({opponent.title})</span>
          </h4>
        </div>
      </div>

      <p style={{
        fontSize: '15px',
        color: '#FFE699',
        fontStyle: 'italic',
        lineHeight: '1.6',
        backgroundColor: '#0a0912',
        padding: '16px 18px',
        borderRadius: '8px',
        borderLeft: '3px solid #D4AF37',
        margin: '0 0 18px 0'
      }}>
        &ldquo;{opponent.challenge}&rdquo;
      </p>

      {!verdict ? (
        <div>
          <label style={{ display: 'block', fontSize: '12px', color: '#9ca3af', marginBottom: '6px' }}>
            Filozofa Kendi Felsefi Savunmanı Yaz:
          </label>
          <div style={{ display: 'flex', gap: '8px', width: '100%', boxSizing: 'border-box' }}>
            <input
              type="text"
              placeholder="Cevabını tek bir cümleyle felsefeye haykır..."
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleDefend(); }}
              maxLength={500}
              style={{
                flex: 1,
                minWidth: 0,
                padding: '12px 14px',
                backgroundColor: '#0a0912',
                border: '1px solid #3d3558',
                color: '#f8fafc',
                borderRadius: '6px',
                fontSize: '13px',
                outline: 'none'
              }}
            />
            <button
              type="button"
              onClick={handleDefend}
              disabled={!response.trim() || isEvaluating}
              style={{
                padding: '0 16px',
                background: response.trim() && !isEvaluating ? '#d6b46c' : '#221f33',
                color: response.trim() && !isEvaluating ? '#07060c' : '#6b7280',
                border: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                cursor: response.trim() && !isEvaluating ? 'pointer' : 'default',
                fontSize: '13px',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              {isEvaluating ? 'Okuyor...' : 'Yüzleş'}
            </button>
          </div>
        </div>
      ) : (
        <div style={{
          backgroundColor: '#0a0912',
          border: `1px solid ${borderColor}`,
          borderRadius: '10px',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          <div style={{ fontSize: '12px', color: '#9e99a8', borderLeft: '2px solid rgba(242, 239, 233, 0.16)', paddingLeft: '10px', fontStyle: 'italic' }}>
            Senin savunman: &ldquo;{verdict.userAnswer}&rdquo;
          </div>

          <p style={{ color: '#f2efe9', fontSize: '13.5px', lineHeight: '1.65', margin: 0 }}>
            {verdict.verdict}
          </p>

          {verdict.follow_up && (
            <p style={{ color: '#ead29c', fontSize: '12.5px', lineHeight: '1.55', margin: 0, fontStyle: 'italic' }}>
              Karşı Soru: &ldquo;{verdict.follow_up}&rdquo;
            </p>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => {
                setVerdict(null);
                setResponse('');
              }}
              style={{
                background: 'transparent',
                border: '1px solid rgba(214, 180, 108, 0.3)',
                color: '#ead29c',
                borderRadius: '6px',
                padding: '5px 12px',
                fontSize: '11.5px',
                cursor: 'pointer'
              }}
            >
              Yeni Savunma Yaz
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
