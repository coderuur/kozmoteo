'use client';

import React, { useEffect, useState } from 'react';
import { playCosmicChime, playTone } from '../lib/audio';

interface TarotCardDef {
  numeral: string;
  name: string;
  archetype: string;
  upright: string;
  reversed: string;
  love: string;
  path: string;
  question: string;
  symbol: 'sun' | 'moon' | 'star' | 'wheel' | 'eye' | 'scales' | 'tower' | 'key';
}

const MAJOR_ARCANA: TarotCardDef[] = [
  {
    numeral: '0',
    name: 'Deli (Yolcu)',
    archetype: 'Cesur Başlangıç',
    upright: 'Elinde kesin bir harita olmadan yola çıkma cesareti. Bilmediğin bir kapıyı aralamak için sandığından çok daha hazırsın.',
    reversed: 'Fazla düşünmek ya da plansız acele seni yerinde saydırıyor olabilir; küçük ama bilinçli bir adım atmak yeter.',
    love: 'Önyargıları bıraktığında beklenmedik, doğal ve taze bir yakınlık kapını çalabilir.',
    path: 'Yeni bir fikir, proje ya da yön değişikliği için mükemmel bir başlangıç enerjisi.',
    question: 'Hangi konuda fazla düşünmeyi bırakıp ilk adımı atsan her şey hafifler?',
    symbol: 'star',
  },
  {
    numeral: 'I',
    name: 'Büyücü',
    archetype: 'İrade ve Beceri',
    upright: 'İhtiyacın olan malzeme dışarıda değil, zaten elinde. Fikrini somut bir eyleme dönüştürme gücü bugün sende toplanıyor.',
    reversed: 'Potansiyelini dağıtmamaya dikkat et; aynı anda her şeye yetişmek yerine tek bir işe odaklan.',
    love: 'Açık iletişim ve özgüvenli bir ilk adım, aradaki belirsizliği hızla çözecek.',
    path: 'Yeteneklerini sergilemek ve yarım kalan bir işi bitirmek için çok güçlü bir dönem.',
    question: 'Elindeki hangi yeteneği küçümsediğin için kenarda bekletiyorsun?',
    symbol: 'key',
  },
  {
    numeral: 'II',
    name: 'Azize',
    archetype: 'Sessiz Sezgi',
    upright: 'Görünenin ardındaki gerçeği mantıktan önce kalbin fark ediyor. Bugün konuşmaktan çok gözlemlemek sana çok şey kazandırır.',
    reversed: 'İç sesini bastırıp sadece başkalarının gürültülü fikirlerine kulak veriyorsun; biraz sessizliğe çekil.',
    love: 'Söylenmeyenlerin ardındaki hissi okuyorsun; acele etmeden zaman tanı.',
    path: 'Henüz tüm taşlar yerine oturmadı; bir-iki gün daha gözlem yapmak seni hatadan korur.',
    question: 'Zaten içten içe cevabını bildiğin ama kabul etmekte zorlandığın şey ne?',
    symbol: 'moon',
  },
  {
    numeral: 'III',
    name: 'İmparatoriçe',
    archetype: 'Bereket ve Özen',
    upright: 'Üretkenlik, sıcaklık ve büyüme dönemi. Emek verdiğin bir iş ya da ilişki doğal bir olgunluğa ulaşıyor.',
    reversed: 'Başkalarını beslerken kendi enerjini ihmal etmiş olabilirsin; kendine özen göstermek bencillik değildir.',
    love: 'Şefkat, sıcaklık ve karşılıklı değer görme duygusu belirgin şekilde güçleniyor.',
    path: 'Sabırla büyüttüğün bir çalışmadan somut ve keyifli bir karşılık alma zamanı.',
    question: 'Bugün hayatında neye biraz daha sabır ve şefkat versen yeşerir?',
    symbol: 'sun',
  },
  {
    numeral: 'IV',
    name: 'İmparator',
    archetype: 'Düzen ve Sınır',
    upright: 'Sağlam bir omurga, net sınırlar ve kararlı duruş zamanı. Dağınık kalan bir meseleyi kendi kuralınla düzene sokabilirsin.',
    reversed: 'Her şeyi katı bir kontrol altında tutma isteği ilişkilerini ya da zihnini gereksiz yere sertleştirebilir.',
    love: 'Güven veren, sözünün arkasında duran net bir tavır bağını sağlamlaştırır.',
    path: 'Planlı hareket etmek ve dağınık işleri sıraya koymak sana büyük rahatlık getirir.',
    question: 'Nerede sağlam bir sınır çizmen, nerede biraz esnemen gerekiyor?',
    symbol: 'scales',
  },
  {
    numeral: 'V',
    name: 'Aziz',
    archetype: 'Kadim Bilgi ve Rehberlik',
    upright: 'Bir öğretmenden, güvendiğin bir dosttan ya da köklü bir deneyimden alacağın fikir yolunu aydınlatacak.',
    reversed: 'Sırf herkes öyle yapıyor diye sürdürdüğün bir alışkanlığı sorgulama vakti gelmiş olabilir.',
    love: 'Ortak değerler ve uzun vadeli güven, geçici heyecandan daha fazla önem kazanıyor.',
    path: 'Bir bilene danışmak ya da köklü bir yönteme dönmek işini hızlandıracak.',
    question: 'Sana ait olan değer hangisi, yalnızca alışkanlıktan taşıdığın hangisi?',
    symbol: 'key',
  },
  {
    numeral: 'VI',
    name: 'Aşıklar',
    archetype: 'Gönül Seçimi',
    upright: 'Yalnızca romantik bir yakınlık değil, kalbinle aklının aynı yönde buluştuğu dürüst bir seçim anı.',
    reversed: 'İki seçenek arasında kararsız kalmak enerjini bölüyor; neyi istediğin kadar neyi istemediğini de netleştir.',
    love: 'Karşılıklı çekim, samimi bir konuşma veya ilişkide önemli bir netleşme kapıda.',
    path: 'İki yol arasında kaldığında sadece mantıklı olanı değil, içine sineni de hesaba kat.',
    question: 'Korku yerine samimiyetle seçsen bugün hangi yöne dönerdin?',
    symbol: 'sun',
  },
  {
    numeral: 'VII',
    name: 'Savaş Arabası',
    archetype: 'Kararlı İlerleyiş',
    upright: 'Zıt duyguları aynı dizginde toplayıp ileri gitme gücü. Kararsızlığı geride bıraktığın an hızla yol alacaksın.',
    reversed: 'Hızlanmak isterken yönü kaçırma; önce nereye gitmek istediğinden emin ol, sonra gaza bas.',
    love: 'İlişkide durgunluk bitiyor; ortak bir karar ya da net bir adım öne çıkıyor.',
    path: 'Ertelediğin hedefe odaklandığında engeller beklediğinden hızlı aşılacak.',
    question: 'Seni ileri taşıyacak net karar hangisi?',
    symbol: 'wheel',
  },
  {
    numeral: 'VIII',
    name: 'Güç',
    archetype: 'Yumuşak Cesaret',
    upright: 'Gerçek güç bağırmak değil, fırtınanın ortasında sakin kalabilmektir. Nazik ama sarsılmaz tavrın her kapıyı açacak.',
    reversed: 'Kendine olan güvenin geçici olarak yorulmuş olabilir; bugüne kadar aştığın zorlukları hatırla.',
    love: 'Sabır ve anlayış, gergin bir anı sıcak bir yakınlığa çevirebilir.',
    path: 'Zor bir görevde panik yerine sakin soğukkanlılığınla fark yaratacaksın.',
    question: 'Zorlandığın bir durumda sertleşmek yerine sakin kalsan ne değişir?',
    symbol: 'sun',
  },
  {
    numeral: 'IX',
    name: 'Ermiş',
    archetype: 'İçsel Fener',
    upright: 'Kalabalıktan kısa bir mola alıp kendi fenerinin ışığında düşünme zamanı. Aradığın cevap dışarıdaki onayda değil.',
    reversed: 'Kendini fazla izole edip güvendiğin insanlardan uzaklaşma; yalnızlık dinlendirir ama duvar örmesin.',
    love: 'Kendi duygularını netleştirmek için kısa bir içe dönüş sana çok iyi gelecek.',
    path: 'Gürültüden uzaklaşıp tek başına derinlemesine çalıştığında en iyi fikrini bulacaksın.',
    question: 'Kendi başına kaldığında zihninde en çok hangi soru beliriyor?',
    symbol: 'eye',
  },
  {
    numeral: 'X',
    name: 'Kader Çarkı',
    archetype: 'Döngü ve Fırsat',
    upright: 'Hayatın rüzgârı yön değiştiriyor. Beklenmedik bir rastlantı ya da zamanlama lehine işleyebilir; esnek kal.',
    reversed: 'Aynı döngüyü tekrar ettiğini hissediyorsan, bu kez küçük de olsa farklı bir tepki vererek çarkı kırabilirsin.',
    love: 'Sürpriz bir karşılaşma ya da akışta beklenmedik bir dönüm noktası yaşanabilir.',
    path: 'Önüne çıkan beklenmedik bir fırsatı "şimdi sırası değil" diye hemen eleme.',
    question: 'Değişime direnmek yerine onu fırsat gibi görsen önüne ne açılır?',
    symbol: 'wheel',
  },
  {
    numeral: 'XI',
    name: 'Adalet',
    archetype: 'Dürüst Denge',
    upright: 'Neden-sonuç dengesi yerini buluyor. Kendine ve karşındakine karşı tamamen dürüst olduğunda ferahlayacaksın.',
    reversed: 'Bir konuda kendini ya fazla suçluyorsun ya da payına düşen sorumluluğu erteliyorsun; teraziyi dengele.',
    love: 'Emek ve ilgi dengesini açıkça konuşmak ilişkinize ferahlık getirecek.',
    path: 'Resmî bir karar, sözleşme ya da değerlendirmede hakkaniyetli bir sonuç yakın.',
    question: 'Şu an kendine karşı tam anlamıyla dürüst müsün?',
    symbol: 'scales',
  },
  {
    numeral: 'XII',
    name: 'Asılan Adam',
    archetype: 'Ters Açıdan Bakış',
    upright: 'Zorlamak yerine kısa bir duraklama ve olaylara bambaşka bir açıdan bakma zamanı. Beklemek bazen en akıllı hamledir.',
    reversed: 'Artık işlevi bitmiş bir bekleyişi uzatıyorsun; küçük bir hamleyle düğümü çözebilirsin.',
    love: 'Karşındakinin penceresinden bakmayı denediğinde kilitli bir konu kendiliğinden yumuşar.',
    path: 'Şu an zorla itmek yerine stratejini tazelemek sana zaman kazandırır.',
    question: 'Bu olaya tam tersi bir pencereden baksan ne görürsün?',
    symbol: 'eye',
  },
  {
    numeral: 'XIII',
    name: 'Dönüşüm',
    archetype: 'Eski Kabuğu Bırakmak',
    upright: 'Bir dönem doğal olarak kapanıyor ki yenisine yer açılsın. Korkutucu görünen bitiş, aslında büyük bir tazelenmedir.',
    reversed: 'Zamanı dolmuş bir alışkanlığa ya da hatıraya tutunmak yeni başlangıcı geciktiriyor.',
    love: 'Eski kalıpları geride bırakıp daha sahici ve olgun bir faza geçiş zamanı.',
    path: 'Sana artık dar gelen bir düzeni yenilemekten çekinme; arkası ferah.',
    question: 'Artık sana dar gelen hangi eski kabuğu bırakmaya hazırsın?',
    symbol: 'moon',
  },
  {
    numeral: 'XIV',
    name: 'Denge',
    archetype: 'Orta Yol ve Simya',
    upright: 'Aşırılıkların yatıştığı, zıt yanlarının uyum bulduğu sakin bir dönem. Sabır ve ölçülülük en büyük müttefikin.',
    reversed: 'Ritim biraz kaymış; uyku, çalışma ya da duygusal yük tarafında ölçüyü yeniden kurma zamanı.',
    love: 'Sakin, uyumlu ve birbirini yormayan bir ritim yakalamaya çok yakınsın.',
    path: 'İki farklı fikri ya da becerini birleştirerek çok özgün bir sonuç çıkarabilirsin.',
    question: 'Hayatında hangi iki uç arasında sağlıklı bir orta nokta kurabilirsin?',
    symbol: 'scales',
  },
  {
    numeral: 'XV',
    name: 'Gölge Bağ',
    archetype: 'Bağımlılıkla Yüzleşme',
    upright: 'Seni içeriden bağlayan bir alışkanlığı, korkuyu ya da sağlıksız beklentiyi fark etme anı. Fark etmek özgürlüğün yarısıdır.',
    reversed: 'Eski bir zinciri kırmaya çok yakınsın; seni küçülten bir kalıptan sessizce uzaklaşıyorsun.',
    love: 'Kıskançlık, inat veya kontrol refleksi yerine açık güveni seçmek bağı kurtarır.',
    path: 'Sırf konfor ya da korku yüzünden katlandığın bir yükü yeniden değerlendir.',
    question: 'Seni özgürleştirmek yerine tüketen hangi alışkanlığa "yeter" diyebilirsin?',
    symbol: 'tower',
  },
  {
    numeral: 'XVI',
    name: 'Kule',
    archetype: 'Ani Aydınlanma',
    upright: 'Sağlam olmayan bir varsayım yıkılıyor ama arkasından berrak bir gökyüzü açılıyor. Gerçek, sahte konfordan iyidir.',
    reversed: 'Kaçınılmaz bir değişikliği ertelemek gerginliği artırıyor; küçük adımlarla kendin yenile.',
    love: 'Halı altına süpürülen bir gerçek ortaya çıkabilir — kısa süreli sarsıntı uzun vadeli rahatlık getirir.',
    path: 'Eski plan bozulursa panikleme; yeni kurulacak zemin çok daha sağlam olacak.',
    question: 'Yıkılmasından korktuğun şey gerçekten seni koruyor mu, yoksa sıkıştırıyor mu?',
    symbol: 'tower',
  },
  {
    numeral: 'XVII',
    name: 'Yıldız',
    archetype: 'Umut ve Şifa',
    upright: 'Yorucu bir sürecin ardından gelen duru nefes, ilham ve sessiz umut. Yönün doğru; kalbin yeniden ferahlıyor.',
    reversed: 'İnancın biraz yorulmuş ama ışık sönmedi; küçük bir güzelliğe tutunmak enerjini hızla toplar.',
    love: 'Kalbindeki kırgınlıklar iyileşiyor; samimi ve huzurlu bir bağ güçleniyor.',
    path: 'İlhamın yüksek — uzun vadeli bir hayalin için umut verici bir işaret geliyor.',
    question: 'Seni yeniden heyecanlandıran ve iyileştiren o küçük umut ne?',
    symbol: 'star',
  },
  {
    numeral: 'XVIII',
    name: 'Ay',
    archetype: 'Bilinçaltı ve Sis',
    upright: 'Her şey henüz tam net değil; gölgeleri olduğundan büyük görme. Sezgin güçlü ama kesin yargı için sabahı bekle.',
    reversed: 'Kafandaki sis dağılmaya başlıyor; belirsiz kalan bir detay yakında aydınlanacak.',
    love: 'Varsayımlar yerine açıkça sormak, gereksiz kuruntuların önüne geçecek.',
    path: 'Eksik bilgiyle acele imza veya karar verme; birkaç gün içinde tablo netleşir.',
    question: 'Şu an hissettiğin şey gerçek bir işaret mi, yoksa yorgun bir kuruntu mu?',
    symbol: 'moon',
  },
  {
    numeral: 'XIX',
    name: 'Güneş',
    archetype: 'Berraklık ve Neşe',
    upright: 'Açıklık, samimiyet ve canlı bir ferahlama. Gizli kalan şeyler gün ışığına çıkıyor; kendin olmanın tadını çıkar.',
    reversed: 'Güzel gelişmeleri küçümseme eğilimine dikkat et; küçük başarılarını da kutlamayı hak ediyorsun.',
    love: 'Sıcak, neşeli ve içini açan çok güzel bir dönemdesin.',
    path: 'Emeğinin görünür olduğu, yüz güldüren net bir başarı ya da güzel haber yakın.',
    question: 'Bugün yüzünü güldüren en sade şey ne?',
    symbol: 'sun',
  },
  {
    numeral: 'XX',
    name: 'Uyanış',
    archetype: 'İçsel Çağrı',
    upright: 'Geçmişi affedip yeni bir sayfaya geçme çağrısı. Artık seni büyüten seçimlere yöneliyorsun.',
    reversed: 'Kendini eski hatalarınla yargılamayı bırak; öğrendiğin ders sana yeter, yükü bırak.',
    love: 'Geçmişten gelen bir konu ya da his nihayet barışçıl biçimde çözüme kavuşuyor.',
    path: 'Kendini yeniden konumlandıracağın, taze bir yön belirleyeceğin uyanış anı.',
    question: 'Eski bir defteri huzurla kapatsan enerjin nereye akardı?',
    symbol: 'eye',
  },
  {
    numeral: 'XXI',
    name: 'Dünya',
    archetype: 'Tamamlanma ve Bütünlük',
    upright: 'Uzun bir döngünün olgunlukla tamamlanması. Emeğinin birleştiği, kendini daha bütün hissettiğin bir eşik.',
    reversed: 'Son bir küçük ayrıntı tamamlanmayı bekliyor; yarım kalan o son adımı atınca ferahlayacaksın.',
    love: 'İlişkinde ya da kendi içinde derin bir tamamlanma ve huzur hissi yerleşiyor.',
    path: 'Başladığın bir süreci başarıyla kapatıp daha geniş bir ufka geçme zamanı.',
    question: 'Tamamlamaya çok yaklaştığın ama son dokunuşu bekleyen konu ne?',
    symbol: 'wheel',
  },
];

function cryptoRandomInt(maxExclusive: number): number {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    return buf[0] % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

function createShuffledDeck(): number[] {
  const arr = MAJOR_ARCANA.map((_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = cryptoRandomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface DrawnCard {
  card: TarotCardDef;
  reversed: boolean;
  positionLabel: string;
}

interface TarotCardModalProps {
  soundEnabled: boolean;
  onClose: () => void;
  onStartBlendTest: (contextLabel: string) => void;
}

const TarotSigil: React.FC<{ symbol: TarotCardDef['symbol'] }> = ({ symbol }) => {
  return (
    <svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="17" stroke="rgba(214, 180, 108, 0.35)" strokeWidth="1" />
      {symbol === 'sun' && (
        <>
          <circle cx="20" cy="20" r="6" stroke="#ead29c" strokeWidth="1.2" />
          <path d="M20 7V11M20 29V33M7 20H11M29 20H33M11 11L14 14M26 26L29 29M29 11L26 14M14 26L11 29" stroke="#d6b46c" strokeWidth="1.1" />
        </>
      )}
      {symbol === 'moon' && (
        <path d="M24 11A9 9 0 1 0 24 29A7 7 0 1 1 24 11Z" stroke="#ead29c" strokeWidth="1.3" />
      )}
      {symbol === 'star' && (
        <polygon points="20,8 22.8,17.2 32,20 22.8,22.8 20,32 17.2,22.8 8,20 17.2,17.2" stroke="#ead29c" strokeWidth="1.2" />
      )}
      {symbol === 'wheel' && (
        <>
          <circle cx="20" cy="20" r="10" stroke="#ead29c" strokeWidth="1.2" />
          <path d="M20 10V30M10 20H30M13 13L27 27M27 13L13 27" stroke="#d6b46c" strokeWidth="0.9" />
        </>
      )}
      {symbol === 'eye' && (
        <>
          <path d="M8 20C11.5 14 28.5 14 32 20C28.5 26 11.5 26 8 20Z" stroke="#ead29c" strokeWidth="1.2" />
          <circle cx="20" cy="20" r="3.5" fill="#d6b46c" />
        </>
      )}
      {symbol === 'scales' && (
        <path d="M20 10V29M12 15H28M12 15L9 22H15L12 15ZM28 15L25 22H31L28 15ZM15 29H25" stroke="#ead29c" strokeWidth="1.1" />
      )}
      {symbol === 'tower' && (
        <path d="M15 30V14L20 10L25 14V30M12 30H28M17 19H23" stroke="#ead29c" strokeWidth="1.2" />
      )}
      {symbol === 'key' && (
        <>
          <circle cx="15" cy="20" r="4.5" stroke="#ead29c" strokeWidth="1.2" />
          <path d="M19.5 20H30M26 20V24M29 20V23" stroke="#ead29c" strokeWidth="1.2" />
        </>
      )}
    </svg>
  );
};

export const TarotCardModal: React.FC<TarotCardModalProps> = ({
  soundEnabled,
  onClose,
  onStartBlendTest,
}) => {
  const [spread, setSpread] = useState<'single' | 'three'>('single');
  const [intention, setIntention] = useState('');
  const [deckOrder, setDeckOrder] = useState<number[]>(() => createShuffledDeck());
  const [dealSeed, setDealSeed] = useState<number>(1);
  const [isShuffling, setIsShuffling] = useState<boolean>(false);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [drawn, setDrawn] = useState<DrawnCard[]>([]);

  const neededCount = spread === 'single' ? 1 : 3;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const revealFromSlots = (slots: number[], currentDeck: number[], count: number) => {
    const labels = count === 1 ? ['Günün İşareti'] : ['Geçmiş İz', 'Şu Anki Hal', 'Yakın Yol'];
    const result: DrawnCard[] = slots.map((sIdx, pos) => ({
      card: MAJOR_ARCANA[currentDeck[sIdx]],
      reversed: cryptoRandomInt(100) < 28,
      positionLabel: labels[pos],
    }));
    window.setTimeout(() => {
      setDrawn(result);
      playCosmicChime(soundEnabled);
    }, 220);
  };

  const resetDeck = (nextSpread?: 'single' | 'three') => {
    if (nextSpread) setSpread(nextSpread);
    setIsShuffling(true);
    setPickedIndices([]);
    setDrawn([]);
    playTone(420, 'triangle', 0.1, soundEnabled);
    window.setTimeout(() => playTone(500, 'triangle', 0.1, soundEnabled), 140);
    window.setTimeout(() => {
      setDeckOrder(createShuffledDeck());
      setDealSeed((prev) => prev + 1);
      setIsShuffling(false);
    }, 360);
  };

  const handlePickSlot = (slotIdx: number) => {
    if (pickedIndices.includes(slotIdx) || pickedIndices.length >= neededCount) return;
    const nextPicked = [...pickedIndices, slotIdx];
    setPickedIndices(nextPicked);
    playTone(520 + nextPicked.length * 70, 'sine', 0.16, soundEnabled);

    if (nextPicked.length === neededCount) {
      revealFromSlots(nextPicked, deckOrder, neededCount);
    }
  };

  const handleInstantRandomDraw = () => {
    const freshDeck = createShuffledDeck();
    setDeckOrder(freshDeck);
    const slots: number[] = [];
    while (slots.length < neededCount) {
      const idx = cryptoRandomInt(freshDeck.length);
      if (!slots.includes(idx)) slots.push(idx);
    }
    setPickedIndices(slots);
    playTone(560, 'triangle', 0.18, soundEnabled);
    revealFromSlots(slots, freshDeck, neededCount);
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(5, 5, 8, 0.88)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 99999,
        padding: '16px',
        boxSizing: 'border-box',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent=""
        style={{
          width: '100%',
          maxWidth: '660px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: '#0d0d12',
          border: '1px solid rgba(212, 175, 55, 0.42)',
          borderRadius: '16px',
          padding: '24px 18px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.85)',
          position: 'relative',
          boxSizing: 'border-box',
        }}
      >
        <button
          type="button"
          onClick={() => {
            playTone(420, 'sine', 0.15, soundEnabled);
            onClose();
          }}
          aria-label="Kapat"
          style={{
            position: 'absolute',
            top: '14px',
            right: '16px',
            background: 'transparent',
            border: 'none',
            color: '#94a3b8',
            fontSize: '20px',
            cursor: 'pointer',
            padding: '4px 8px',
            lineHeight: 1,
          }}
        >
          ✕
        </button>

        <div style={{ textAlign: 'center', marginBottom: '16px', paddingRight: '20px' }}>
          <span style={{ fontSize: '10.5px', color: '#D4AF37', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 600 }}>
            22 BÜYÜK ARKANA · RASTGELE AÇILIM
          </span>
          <h3 className="kozmo-serif" style={{ color: '#FFE699', fontSize: 'clamp(20px, 5vw, 24px)', margin: '6px 0 4px 0', fontWeight: 500 }}>
            Kozmos Tarot Falı
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '12.5px', margin: 0, lineHeight: 1.5 }}>
            Aklından bir soru geçir, tamamen rastgele kartını çek ve sana düşen yorumu gör.
          </p>
        </div>

        {/* Açılım Modu */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '8px',
            marginBottom: '16px',
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            padding: '4px',
            borderRadius: '10px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <button
            type="button"
            onClick={() => resetDeck('single')}
            style={{
              padding: '8px 10px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: spread === 'single' ? '#d6b46c' : 'transparent',
              color: spread === 'single' ? '#09080d' : '#cbd5e1',
              fontWeight: spread === 'single' ? 700 : 500,
              fontSize: '12.5px',
              cursor: 'pointer',
            }}
          >
            Tek Kart Çek
          </button>
          <button
            type="button"
            onClick={() => resetDeck('three')}
            style={{
              padding: '8px 10px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: spread === 'three' ? '#d6b46c' : 'transparent',
              color: spread === 'three' ? '#09080d' : '#cbd5e1',
              fontWeight: spread === 'three' ? 700 : 500,
              fontSize: '12.5px',
              cursor: 'pointer',
            }}
          >
            3 Kart (Geçmiş · Şimdi · Yol)
          </button>
        </div>

        {drawn.length === 0 ? (
          <div>
            <div style={{ marginBottom: '12px' }}>
              <input
                type="text"
                maxLength={200}
                value={intention}
                onChange={(e) => setIntention(e.target.value)}
                placeholder="Aklındaki soruyu veya niyetini yaz (isteğe bağlı)..."
                style={{
                  width: '100%',
                  minWidth: 0,
                  padding: '10px 13px',
                  backgroundColor: '#09080f',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '10px',
                  color: '#f2efe9',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Tek Tıkla Tamamen Rastgele Çek Butonu */}
            <button
              type="button"
              onClick={handleInstantRandomDraw}
              style={{
                width: '100%',
                padding: '12px 16px',
                backgroundColor: '#d6b46c',
                border: 'none',
                borderRadius: '10px',
                color: '#09080d',
                fontWeight: 700,
                fontSize: '13.5px',
                cursor: 'pointer',
                marginBottom: '14px',
              }}
            >
              {spread === 'single' ? 'Tamamen Rastgele 1 Kart Çek' : 'Tamamen Rastgele 3 Kart Çek'}
            </button>

            <div style={{ textAlign: 'center', fontSize: '11.5px', color: '#94a3b8', marginBottom: '10px' }}>
              ya da kapalı desteden içinden geçen {neededCount} kartı kendin seç ({pickedIndices.length} / {neededCount}):
            </div>

            {/* Kapalı Kart Destesi (Karışıp Sırayla Dizilir) */}
            {isShuffling ? (
              <div style={{ height: '140px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#ead29c', fontSize: '12.5px', fontStyle: 'italic' }}>
                <div style={{ fontSize: '22px', letterSpacing: '6px' }}>◇ ◇ ◇</div>
                <span>Kartlar karıştırılıyor...</span>
              </div>
            ) : (
              <div
                key={dealSeed}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(84px, 100%), 1fr))',
                  gap: '8px',
                  marginBottom: '12px',
                }}
              >
                {deckOrder.slice(0, 12).map((_, slotIdx) => {
                  const isPicked = pickedIndices.includes(slotIdx);
                  return (
                    <button
                      key={`${dealSeed}-${slotIdx}`}
                      type="button"
                      className="kozmo-tarot-deal-card"
                      onClick={() => handlePickSlot(slotIdx)}
                      style={{
                        height: '96px',
                        borderRadius: '10px',
                        border: isPicked ? '1.5px solid #d6b46c' : '1px solid rgba(214, 180, 108, 0.28)',
                        backgroundColor: isPicked ? 'rgba(214, 180, 108, 0.22)' : '#12101a',
                        color: isPicked ? '#FFE699' : '#d6b46c',
                        cursor: isPicked ? 'default' : 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        animationDelay: `${slotIdx * 42}ms`,
                        transform: isPicked ? 'translateY(-4px)' : undefined,
                      }}
                    >
                      <span style={{ fontSize: '16px', opacity: isPicked ? 1 : 0.7 }}>◇</span>
                      <span style={{ fontSize: '9.5px', letterSpacing: '1px', textTransform: 'uppercase', opacity: 0.85 }}>
                        {isPicked ? 'Seçildi' : 'Kart'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div style={{ textAlign: 'center' }}>
              <button
                type="button"
                onClick={() => resetDeck()}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94a3b8',
                  fontSize: '12px',
                  textDecoration: 'underline',
                  cursor: 'pointer',
                }}
              >
                Desteyi Yeniden Karıştır
              </button>
            </div>
          </div>
        ) : (
          /* AÇILAN KARTLAR VE DETAYLI YORUM */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {intention.trim() && (
              <div style={{ fontSize: '12px', color: '#94a3b8', textAlign: 'center', fontStyle: 'italic' }}>
                Niyetin: &ldquo;{intention.trim()}&rdquo;
              </div>
            )}

            {drawn.map((item, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(214, 180, 108, 0.35)',
                  borderRadius: '12px',
                  padding: '16px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <TarotSigil symbol={item.card.symbol} />
                    <div>
                      <div style={{ fontSize: '10.5px', color: '#d6b46c', letterSpacing: '1px', textTransform: 'uppercase', fontWeight: 600 }}>
                        {item.positionLabel} · Arkana {item.card.numeral}
                      </div>
                      <h4 className="kozmo-serif" style={{ margin: '2px 0 0 0', fontSize: '19px', color: '#FFE699' }}>
                        {item.card.name}
                      </h4>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '10.5px',
                      color: item.reversed ? '#fda4af' : '#6fa894',
                      border: `1px solid ${item.reversed ? 'rgba(253, 164, 175, 0.35)' : 'rgba(111, 168, 148, 0.35)'}`,
                      padding: '3px 9px',
                      borderRadius: '999px',
                    }}
                  >
                    {item.reversed ? 'Ters · İçsel Uyarı' : `Düz · ${item.card.archetype}`}
                  </span>
                </div>

                <p style={{ margin: '0 0 10px 0', fontSize: '13.5px', color: '#f2efe9', lineHeight: 1.65 }}>
                  {item.reversed ? item.card.reversed : item.card.upright}
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(210px, 100%), 1fr))', gap: '8px', marginBottom: '10px' }}>
                  <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '8px', padding: '9px 11px' }}>
                    <div style={{ fontSize: '10px', color: '#c97a63', fontWeight: 600, textTransform: 'uppercase', marginBottom: '3px' }}>Gönül & İlişki</div>
                    <div style={{ fontSize: '12px', color: '#cbd5e1', lineHeight: 1.5 }}>{item.card.love}</div>
                  </div>
                  <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '8px', padding: '9px 11px' }}>
                    <div style={{ fontSize: '10px', color: '#6fa894', fontWeight: 600, textTransform: 'uppercase', marginBottom: '3px' }}>Yol & Karar</div>
                    <div style={{ fontSize: '12px', color: '#cbd5e1', lineHeight: 1.5 }}>{item.card.path}</div>
                  </div>
                </div>

                <div style={{ backgroundColor: 'rgba(242, 239, 233, 0.03)', borderLeft: '2px solid #d6b46c', padding: '8px 11px', borderRadius: '0 8px 8px 0', fontSize: '12px', color: '#cbd5e1' }}>
                  <strong style={{ color: '#ead29c' }}>Kartın Sana Sorusu: </strong>
                  {item.card.question}
                </div>
              </div>
            ))}

            {/* Test Yönlendirme Köprüsü */}
            <div
              style={{
                backgroundColor: 'rgba(212, 175, 55, 0.08)',
                border: '1px solid rgba(212, 175, 55, 0.3)',
                borderRadius: '12px',
                padding: '14px',
                textAlign: 'center',
              }}
            >
              <p style={{ color: '#FFE699', fontSize: '12.5px', lineHeight: 1.5, margin: '0 0 11px 0' }}>
                Tarot kartın sana bugünün işaretini verdi. Şimdi kendi inanç ve dünya görüşünü de öğrenip bu ikisini harmanlamak ister misin?
              </p>
              <button
                type="button"
                onClick={() => {
                  const first = drawn[0]?.card.name || 'Tarot Kartı';
                  playTone(580, 'triangle', 0.2, soundEnabled);
                  onStartBlendTest(`${first} Kartı`);
                  onClose();
                }}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  backgroundColor: '#d6b46c',
                  border: 'none',
                  borderRadius: '999px',
                  color: '#09080d',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Tarot Kartını Kendi İnancınla Harmanla · 12 Soruluk Hızlı Keşif
              </button>
            </div>

            <button
              type="button"
              onClick={() => resetDeck()}
              style={{
                width: '100%',
                padding: '9px',
                backgroundColor: 'transparent',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: '999px',
                color: '#cbd5e1',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              Yeni Kart Çek
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
