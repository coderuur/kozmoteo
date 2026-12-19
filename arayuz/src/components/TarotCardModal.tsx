'use client';

import React, { useEffect, useRef, useState } from 'react';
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

// Yarım ay (yarım dolunay) masa üzerinde hafif üst üste binen 13 kartlık gerçekçi yelpaze yayılımı
const FAN_CARD_COUNT = 13;
function getHalfMoonFanCoords(index: number) {
  const t = FAN_CARD_COUNT > 1 ? index / (FAN_CARD_COUNT - 1) : 0.5;
  // -62° (sol) ile +62° (sağ) arasında üst üste binen yarım ay yayı
  const fanDeg = -62 + t * 124;
  const rad = ((fanDeg - 90) * Math.PI) / 180;
  // Yatay elips yarıçapı (x: %14..%86), dikey yay (y: alt merkezden yukarı)
  const x = 50 + Math.cos(rad) * 41.5;
  const y = 96 + Math.sin(rad) * 63;
  return { x, y, fanDeg };
}

/* Gerçekçi Dağıtan ve Kartı Açan Kadın / Büyücü Eli (İmleci Takip Etmez) */
const FortuneTellerHandSvg: React.FC<{ mirrored?: boolean; size?: number }> = ({
  mirrored = false,
  size = 112,
}) => (
  <svg
    width={size}
    height={Math.round(size * 0.64)}
    viewBox="0 0 132 84"
    fill="none"
    aria-hidden="true"
    style={{ transform: mirrored ? 'scaleX(-1)' : undefined }}
  >
    <defs>
      <linearGradient id="velvetSleeveGrad" x1="0%" y1="50%" x2="100%" y2="50%">
        <stop offset="0%" stopColor="#260912" />
        <stop offset="55%" stopColor="#4c1121" />
        <stop offset="100%" stopColor="#320b17" />
      </linearGradient>
      <linearGradient id="handSkinGrad" x1="15%" y1="20%" x2="90%" y2="85%">
        <stop offset="0%" stopColor="#e5cbb3" />
        <stop offset="55%" stopColor="#d1b094" />
        <stop offset="100%" stopColor="#ae886c" />
      </linearGradient>
    </defs>
    {/* Koyu Kızıl Kadife Kol & Altın Manşet */}
    <path
      d="M2 24 C16 20, 32 21, 44 26 L36 58 C23 56, 10 53, 2 49 Z"
      fill="url(#velvetSleeveGrad)"
      stroke="#d6b46c"
      strokeWidth="1.2"
    />
    <path d="M37 25 L30 57" stroke="#ead29c" strokeWidth="1.7" strokeLinecap="round" />
    <path d="M31 24 L24 55" stroke="rgba(234, 210, 156, 0.45)" strokeWidth="0.9" strokeDasharray="2 3" />
    {/* Bilekte İnce Altın Hilal Bileklik */}
    <path d="M42 27 C46 37, 44 49, 36 57" stroke="#f0d79c" strokeWidth="2.1" strokeLinecap="round" />
    <circle cx="43.5" cy="40" r="2.2" fill="#FFE699" />
    {/* Zarif Kadın Eli ve Kartı Süpüren İnce Parmaklar */}
    <path
      d="M41 28 C53 25, 66 26, 77 31 L106 34 C112 34.8, 113 40, 106 41 L82 41 L115 45 C121 46, 120 51.5, 113 51.5 L81 50 L106 56 C111 57.5, 110 62.5, 103 62 L74 56 L92 64 C96 66, 94 70.5, 88 69.5 L57 60 C46 57, 39 51, 38 43 Z"
      fill="url(#handSkinGrad)"
      stroke="#6d4f3b"
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
    {/* İnce Tırnak & Parmak Eklem Çizgileri */}
    <path d="M56 38 C64 38.5, 72 39.5, 77 41" stroke="rgba(109, 79, 59, 0.42)" strokeWidth="0.85" strokeLinecap="round" />
    <path d="M54 46 C62 47, 70 48, 76 49.5" stroke="rgba(109, 79, 59, 0.42)" strokeWidth="0.85" strokeLinecap="round" />
    <ellipse cx="107" cy="37.5" rx="3.4" ry="1.8" fill="#f3e1d0" opacity="0.85" />
    <ellipse cx="114.5" cy="48.2" rx="3.4" ry="1.8" fill="#f3e1d0" opacity="0.85" />
    {/* Antika Yüzükler */}
    <ellipse cx="90" cy="38" rx="2.3" ry="3.5" transform="rotate(14 90 38)" fill="#d6b46c" stroke="#533c12" strokeWidth="0.7" />
    <circle cx="90" cy="37.4" r="1.15" fill="#fff4d1" />
    <ellipse cx="93" cy="49.5" rx="2.2" ry="3.3" transform="rotate(10 93 49.5)" fill="#8e1d30" stroke="#ead29c" strokeWidth="0.85" />
  </svg>
);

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

const TarotSigil: React.FC<{ symbol: TarotCardDef['symbol']; size?: number }> = ({ symbol, size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <circle cx="20" cy="20" r="17" stroke="rgba(214, 180, 108, 0.38)" strokeWidth="1" />
    {symbol === 'sun' && (
      <>
        <circle cx="20" cy="20" r="6" stroke="#ead29c" strokeWidth="1.2" />
        <path d="M20 7V11M20 29V33M7 20H11M29 20H33M11 11L14 14M26 26L29 29M29 11L26 14M14 26L11 29" stroke="#d6b46c" strokeWidth="1.1" />
      </>
    )}
    {symbol === 'moon' && <path d="M24 11A9 9 0 1 0 24 29A7 7 0 1 1 24 11Z" stroke="#ead29c" strokeWidth="1.3" />}
    {symbol === 'star' && <polygon points="20,8 22.8,17.2 32,20 22.8,22.8 20,32 17.2,22.8 8,20 17.2,17.2" stroke="#ead29c" strokeWidth="1.2" />}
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
    {symbol === 'scales' && <path d="M20 10V29M12 15H28M12 15L9 22H15L12 15ZM28 15L25 22H31L28 15ZM15 29H25" stroke="#ead29c" strokeWidth="1.1" />}
    {symbol === 'tower' && <path d="M15 30V14L20 10L25 14V30M12 30H28M17 19H23" stroke="#ead29c" strokeWidth="1.2" />}
    {symbol === 'key' && (
      <>
        <circle cx="15" cy="20" r="4.5" stroke="#ead29c" strokeWidth="1.2" />
        <path d="M19.5 20H30M26 20V24M29 20V23" stroke="#ead29c" strokeWidth="1.2" />
      </>
    )}
  </svg>
);

/* Altın Yaldızlı Gerçekçi Tarot Kartı Sırtı Motifi */
const TarotBackArtwork: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <svg
    width={compact ? '36' : '92'}
    height={compact ? '58' : '152'}
    viewBox="0 0 92 152"
    fill="none"
    aria-hidden="true"
    style={{ width: '100%', height: '100%' }}
  >
    <rect x="2" y="2" width="88" height="148" rx="6" stroke="rgba(214, 180, 108, 0.45)" strokeWidth="1" />
    <rect x="7" y="7" width="78" height="138" rx="4" stroke="rgba(214, 180, 108, 0.24)" strokeWidth="0.8" strokeDasharray="2 3" />
    {/* Köşe Kıvrımları */}
    <path d="M12 18 C12 13, 15 12, 20 12 M72 12 C77 12, 80 13, 80 18 M12 134 C12 139, 15 140, 20 140 M72 140 C77 140, 80 139, 80 134" stroke="rgba(234, 210, 156, 0.55)" strokeWidth="1" strokeLinecap="round" />
    {/* Üst & Alt İnce Yıldız */}
    <path d="M46 20 L48 25 L53 27 L48 29 L46 34 L44 29 L39 27 L44 25 Z" fill="rgba(214, 180, 108, 0.55)" />
    <path d="M46 118 L48 123 L53 125 L48 127 L46 132 L44 127 L39 125 L44 123 Z" fill="rgba(214, 180, 108, 0.55)" />
    {/* Merkez Okült Pusula & Hilal */}
    <circle cx="46" cy="76" r="24" stroke="rgba(214, 180, 108, 0.42)" strokeWidth="1" />
    <circle cx="46" cy="76" r="16" stroke="rgba(214, 180, 108, 0.24)" strokeWidth="0.8" strokeDasharray="3 3" />
    <polygon points="46,56 50.5,71.5 66,76 50.5,80.5 46,96 41.5,80.5 26,76 41.5,71.5" stroke="#ead29c" strokeWidth="1.1" fill="rgba(214, 180, 108, 0.08)" />
    <circle cx="46" cy="76" r="3" fill="#ead29c" />
  </svg>
);

const POSITION_META_THREE = [
  { roman: 'I', label: 'Geçmiş', buttonText: 'Geçmişi Gör' },
  { roman: 'II', label: 'Şimdi', buttonText: 'Şimdiyi Gör' },
  { roman: 'III', label: 'Gelecek', buttonText: 'Geleceği Gör' },
] as const;

export const TarotCardModal: React.FC<TarotCardModalProps> = ({
  soundEnabled,
  onClose,
  onStartBlendTest,
}) => {
  const [spread, setSpread] = useState<'single' | 'three'>('single');
  const [intention, setIntention] = useState('');
  const [deckOrder, setDeckOrder] = useState<number[]>(() => createShuffledDeck());
  const [dealSeed, setDealSeed] = useState<number>(1);
  const [dealtCount, setDealtCount] = useState<number>(0);

  // Masa seçim aşaması (kartlar seçilince HEMEN AÇILMAZ, kapalı mühürlenir)
  const [pickedOrder, setPickedOrder] = useState<number[]>([]);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);

  // Aşama: 'picking' (masadan kapalı kart seç) -> 'reveal_stage' (tek tek gizemli açma)
  const [phase, setPhase] = useState<'picking' | 'reveal_stage'>('picking');
  const [selectedCards, setSelectedCards] = useState<DrawnCard[]>([]);

  // reveal_stage durumları (her kart tek tek çevrilir ve ara sekanstan geçer)
  const [flippedSlots, setFlippedSlots] = useState<Record<number, boolean>>({});
  const [flippingHandSlot, setFlippingHandSlot] = useState<number | null>(null);
  const [revealedSlots, setRevealedSlots] = useState<Record<number, boolean>>({});
  const [readingSlot, setReadingSlot] = useState<number | null>(null);
  const [readingStep, setReadingStep] = useState<number>(0);
  const [activeDetailSlot, setActiveDetailSlot] = useState<number | null>(null);

  const sequenceTimersRef = useRef<number[]>([]);
  const dealingTimersRef = useRef<number[]>([]);
  const detailPanelRef = useRef<HTMLDivElement | null>(null);

  const clearSequenceTimers = () => {
    sequenceTimersRef.current.forEach((t) => window.clearTimeout(t));
    sequenceTimersRef.current = [];
  };

  const clearDealingTimers = () => {
    dealingTimersRef.current.forEach((t) => window.clearTimeout(t));
    dealingTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearSequenceTimers();
      clearDealingTimers();
    };
  }, []);

  const neededCount = spread === 'single' ? 1 : 3;
  const isDealing = dealtCount < FAN_CARD_COUNT;
  const revealedCount = Object.values(revealedSlots).filter(Boolean).length;
  const allRevealed = selectedCards.length > 0 && revealedCount === selectedCards.length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Kadın/büyücü eli soldan sağa yarım ay yayı boyunca kartları üst üste yelpaze gibi açar
  useEffect(() => {
    clearDealingTimers();
    setDealtCount(0);
    const timers: number[] = [];

    for (let i = 0; i < FAN_CARD_COUNT; i++) {
      timers.push(
        window.setTimeout(() => {
          setDealtCount(i + 1);
          playTone(300 + i * 16, 'triangle', 0.055, soundEnabled);
        }, 140 + i * 135)
      );
    }

    dealingTimersRef.current = timers;
    return () => clearDealingTimers();
  }, [dealSeed, soundEnabled]);

  const resetDeck = (nextSpread?: 'single' | 'three') => {
    clearSequenceTimers();
    if (nextSpread) setSpread(nextSpread);
    setPickedOrder([]);
    setHoveredSlot(null);
    setPhase('picking');
    setSelectedCards([]);
    setFlippedSlots({});
    setFlippingHandSlot(null);
    setRevealedSlots({});
    setReadingSlot(null);
    setReadingStep(0);
    setActiveDetailSlot(null);
    setDeckOrder(createShuffledDeck());
    setDealSeed((prev) => prev + 1);
  };

  const proceedToRevealStage = (order: number[], currentSpread: 'single' | 'three') => {
    clearSequenceTimers();
    const labels = currentSpread === 'single' ? ['Günün İşareti'] : ['Geçmiş', 'Şimdi', 'Gelecek'];
    const sealedCards: DrawnCard[] = order.map((sIdx, pos) => ({
      card: MAJOR_ARCANA[deckOrder[sIdx]],
      reversed: cryptoRandomInt(100) < 28,
      positionLabel: labels[pos],
    }));

    const t = window.setTimeout(() => {
      setSelectedCards(sealedCards);
      setFlippedSlots({});
      setRevealedSlots({});
      setReadingSlot(null);
      setReadingStep(0);
      setActiveDetailSlot(null);
      setPhase('reveal_stage');
      playTone(432, 'sine', 0.3, soundEnabled);
    }, 520);

    sequenceTimersRef.current = [t];
  };

  // Masadan kapalı kart seç (kart HEMEN AÇILMAZ, kapalı mühürlenir)
  const handlePickTableSlot = (slotIdx: number) => {
    if (isDealing || pickedOrder.includes(slotIdx) || pickedOrder.length >= neededCount) return;
    const nextOrder = [...pickedOrder, slotIdx];
    setPickedOrder(nextOrder);
    playTone(460 + nextOrder.length * 70, 'sine', 0.2, soundEnabled);

    if (nextOrder.length === neededCount) {
      proceedToRevealStage(nextOrder, spread);
    }
  };

  // Rastgele seç (yine kapalı olarak mühürleyip gizemli açma aşamasına geçirir)
  const handleInstantRandomDraw = () => {
    if (pickedOrder.length >= neededCount) return;
    clearDealingTimers();
    const slots: number[] = [];
    while (slots.length < neededCount) {
      const idx = cryptoRandomInt(FAN_CARD_COUNT);
      if (!slots.includes(idx)) slots.push(idx);
    }
    setDealtCount(FAN_CARD_COUNT);
    setPickedOrder(slots);
    playTone(520, 'triangle', 0.22, soundEnabled);
    proceedToRevealStage(slots, spread);
  };

  // Mühürlü kartlardan birini seçip yavaş 3D dönüş + "Kartına Bakılıyor..." ara sekansıyla tek tek aç
  const handleRevealOneCard = (slotIdx: number) => {
    if (readingSlot !== null) return;

    // Zaten açılmış bir karta tıklandıysa onun yorumunu göster
    if (revealedSlots[slotIdx]) {
      setActiveDetailSlot(slotIdx);
      playTone(480, 'sine', 0.14, soundEnabled);
      return;
    }

    if (flippedSlots[slotIdx]) return;
    clearSequenceTimers();

    // 1) Kadın eli karta uzanır ve kart ağır, gerçekçi 3D dönüşle yüzünü açar (1.15s)
    setFlippingHandSlot(slotIdx);
    setFlippedSlots((prev) => ({ ...prev, [slotIdx]: true }));
    setActiveDetailSlot(null);
    playTone(420, 'sine', 0.36, soundEnabled);

    const tHandDone = window.setTimeout(() => {
      setFlippingHandSlot(null);
    }, 1250);

    // 2) Dönüş yerleşirken "Kartına bakılıyor..." gizemli ara sekansı başlar
    const t1 = window.setTimeout(() => {
      setReadingSlot(slotIdx);
      setReadingStep(0);
      playTone(392, 'triangle', 0.24, soundEnabled);
    }, 1050);

    const t2 = window.setTimeout(() => {
      setReadingStep(1);
      playTone(494, 'triangle', 0.22, soundEnabled);
    }, 1950);

    const t3 = window.setTimeout(() => {
      setReadingStep(2);
      playTone(587, 'sine', 0.22, soundEnabled);
    }, 2800);

    // 3) Sekans bitince bu kartın derin yorumu açılır
    const t4 = window.setTimeout(() => {
      setReadingSlot(null);
      setRevealedSlots((prev) => ({ ...prev, [slotIdx]: true }));
      setActiveDetailSlot(slotIdx);
      playCosmicChime(soundEnabled);
      window.setTimeout(() => {
        detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 80);
    }, 3450);

    sequenceTimersRef.current = [tHandDone, t1, t2, t3, t4];
  };

  const unrevealedIndices = selectedCards
    .map((_, idx) => idx)
    .filter((idx) => !revealedSlots[idx]);

  const activeDetailCard =
    activeDetailSlot !== null && revealedSlots[activeDetailSlot]
      ? selectedCards[activeDetailSlot]
      : null;

  const readingCardItem = readingSlot !== null ? selectedCards[readingSlot] : null;

  const stagePrompt = (() => {
    if (phase === 'picking') {
      if (isDealing) {
        return `Falcı kartları yarım ay masaya üst üste yelpaze gibi seriyor (${dealtCount}/${FAN_CARD_COUNT})...`;
      }
      if (spread === 'three') {
        if (pickedOrder.length < 3) {
          return `${pickedOrder.length + 1}. kapalı kartını seç: ${POSITION_META_THREE[pickedOrder.length].label} (${pickedOrder.length}/3)`;
        }
        return 'Üç kartın mühürlendi, açılım masasına geçiliyor...';
      }
      return pickedOrder.length === 0
        ? 'Yarım ay masasından tek bir kapalı kart seç — henüz açılmayacak.'
        : 'Kartın mühürlendi, açılım masasına geçiliyor...';
    }

    if (readingCardItem) {
      return `${readingCardItem.positionLabel} kartının mührü çözülüyor, sessizce bekle...`;
    }

    if (spread === 'single') {
      return allRevealed
        ? 'Kartın açıldı ve yorumlandı.'
        : 'Kartın seçildi ve mühürlendi. Hazır olduğunda kartını çevir.';
    }

    if (revealedCount === 0) return 'Üç kartın da kapalı mühürlendi. İlk hangisini görmek istiyorsun?';
    if (revealedCount === 1) return 'İlk kart açıldı. Sıradaki hangi kapalı kartı görmek istersin?';
    if (revealedCount === 2) return 'Son bir kapalı kart kaldı. Açmak için üzerine dokun.';
    return 'Tüm mühürler açıldı · Kartlara dokunarak yorumlar arasında gezebilirsin.';
  })();

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: '#06050a',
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
          maxWidth: '700px',
          maxHeight: '94dvh',
          overflowY: phase === 'picking' ? 'hidden' : 'auto',
          overflowX: 'hidden',
          backgroundColor: '#0c0a13',
          background: 'linear-gradient(180deg, #160c14 0%, #0e0a14 48%, #09080f 100%)',
          border: '1px solid rgba(214, 180, 108, 0.48)',
          borderRadius: '16px',
          padding: phase === 'picking' ? '18px 16px 16px' : '22px 18px',
          boxShadow: '0 28px 70px rgba(0, 0, 0, 0.96)',
          position: 'relative',
          boxSizing: 'border-box',
        }}
      >
        {/* Sabit Kızıl Kadife Çadır Tavan Şeridi (Simetrik, Temiz, Karartısız) */}
        <div className="kozmo-tent-canopy-modal" aria-hidden="true">
          <svg width="100%" height="44" viewBox="0 0 700 44" fill="none" preserveAspectRatio="none">
            <path
              d="M0 0 H700 V14 Q641 36 583 14 Q525 36 466 14 Q408 36 350 14 Q291 36 233 14 Q175 36 116 14 Q58 36 0 14 Z"
              fill="#3d0d1a"
            />
            <path
              d="M0 14 Q58 36 116 14 Q175 36 233 14 Q291 36 350 14 Q408 36 466 14 Q525 36 583 14 Q641 36 700 14"
              stroke="rgba(214, 180, 108, 0.52)"
              strokeWidth="1.2"
              fill="none"
            />
          </svg>
        </div>

        <button
          type="button"
          onClick={() => {
            playTone(420, 'sine', 0.15, soundEnabled);
            onClose();
          }}
          aria-label="Kapat"
          style={{
            position: 'absolute',
            top: '12px',
            right: '14px',
            zIndex: 5,
            background: 'transparent',
            border: 'none',
            color: '#cbd5e1',
            fontSize: '19px',
            cursor: 'pointer',
            padding: '4px 8px',
            lineHeight: 1,
          }}
        >
          ✕
        </button>

        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ textAlign: 'center', marginBottom: phase === 'picking' ? '10px' : '14px', padding: '8px 24px 0' }}>
            <span
              style={{
                fontSize: '10px',
                color: '#d6b46c',
                letterSpacing: '2px',
                textTransform: 'uppercase',
                fontWeight: 600,
              }}
            >
              KIZIL ÇADIR · 22 BÜYÜK ARKANA
            </span>
            <h3
              className="kozmo-serif"
              style={{
                color: '#FFE699',
                fontSize: 'clamp(19px, 4.6vw, 23px)',
                margin: '3px 0 3px 0',
                fontWeight: 500,
              }}
            >
              Kozmos Tarot Falı
            </h3>
            <p style={{ color: '#cbd5e1', fontSize: '12px', margin: 0, lineHeight: 1.4, fontStyle: 'italic' }}>
              {stagePrompt}
            </p>
          </div>

          {/* Açılım Modu Seçici */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '6px',
              marginBottom: phase === 'picking' ? '10px' : '14px',
              backgroundColor: '#120f1c',
              padding: '3px',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <button
              type="button"
              disabled={readingSlot !== null}
              onClick={() => resetDeck('single')}
              style={{
                padding: '7px 10px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: spread === 'single' ? '#d6b46c' : 'transparent',
                color: spread === 'single' ? '#09080d' : '#cbd5e1',
                fontWeight: spread === 'single' ? 700 : 500,
                fontSize: '12px',
                cursor: readingSlot !== null ? 'not-allowed' : 'pointer',
              }}
            >
              Tek Kart Çek
            </button>
            <button
              type="button"
              disabled={readingSlot !== null}
              onClick={() => resetDeck('three')}
              style={{
                padding: '7px 10px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: spread === 'three' ? '#d6b46c' : 'transparent',
                color: spread === 'three' ? '#09080d' : '#cbd5e1',
                fontWeight: spread === 'three' ? 700 : 500,
                fontSize: '12px',
                cursor: readingSlot !== null ? 'not-allowed' : 'pointer',
              }}
            >
              3 Kart (Geçmiş · Şimdi · Gelecek)
            </button>
          </div>

          {phase === 'picking' ? (
            /* AŞAMA 1: TEK SAYFA KAYDIRMASIZ YARIM AY (YARIM DOLUNAY) TAROT MASASI */
            <div>
              <div style={{ marginBottom: '10px' }}>
                <input
                  type="text"
                  maxLength={200}
                  value={intention}
                  onChange={(e) => setIntention(e.target.value)}
                  placeholder="Aklındaki soruyu veya niyetini yaz (isteğe bağlı)..."
                  style={{
                    width: '100%',
                    minWidth: 0,
                    padding: '8px 12px',
                    backgroundColor: '#09080f',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: '9px',
                    color: '#f2efe9',
                    fontSize: '12px',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              {/* YARIM AY (YARIM DOLUNAY) KADİFE MASA */}
              <div className="kozmo-tarot-table-wrap">
                <div className="kozmo-tarot-halfmoon-table" key={dealSeed}>
                  {/* Yarım Dolunay Altın Yay İşlemeleri */}
                  <svg
                    viewBox="0 0 560 280"
                    fill="none"
                    aria-hidden="true"
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
                  >
                    <path d="M18 278 A262 262 0 0 1 542 278" stroke="rgba(214, 180, 108, 0.34)" strokeWidth="1.2" />
                    <path d="M52 278 A228 228 0 0 1 508 278" stroke="rgba(214, 180, 108, 0.16)" strokeWidth="0.9" strokeDasharray="4 6" />
                    <path d="M158 278 A122 122 0 0 1 402 278" stroke="rgba(214, 180, 108, 0.24)" strokeWidth="1" />
                    {/* Alt Merkezdeki Yarım Dolunay Arması */}
                    <path d="M254 268 A26 26 0 0 1 306 268" stroke="rgba(234, 210, 156, 0.45)" strokeWidth="1.1" fill="rgba(214, 180, 108, 0.08)" />
                  </svg>

                  {/* Alt Merkez Seçim Sayacı */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: '50%',
                      bottom: '12px',
                      transform: 'translateX(-50%)',
                      zIndex: 4,
                      textAlign: 'center',
                      pointerEvents: 'none',
                    }}
                  >
                    <div className="kozmo-serif" style={{ fontSize: '18px', color: '#FFE699', fontWeight: 600, lineHeight: 1 }}>
                      {pickedOrder.length} / {neededCount}
                    </div>
                    <div style={{ fontSize: '9px', color: '#cbd5e1', letterSpacing: '1px', textTransform: 'uppercase', marginTop: '3px' }}>
                      {isDealing ? 'Yelpaze Açılıyor' : pickedOrder.length < neededCount ? 'Kapalı Kart Seç' : 'Mühürlendi'}
                    </div>
                  </div>

                  {/* Yarım Ay Yayında Hafif Üst Üste Binen 13 Kapalı Tarot Kartı */}
                  {deckOrder.slice(0, FAN_CARD_COUNT).map((_, slotIdx) => {
                    const isDealt = slotIdx < dealtCount;
                    const pos = getHalfMoonFanCoords(slotIdx);
                    const sealIdx = pickedOrder.indexOf(slotIdx);
                    const isSealed = sealIdx !== -1;
                    const isHovered = hoveredSlot === slotIdx && !isSealed && !isDealing;

                    return (
                      <button
                        key={`${dealSeed}-${slotIdx}`}
                        type="button"
                        disabled={!isDealt || isDealing || isSealed}
                        onMouseEnter={() => !isDealing && !isSealed && setHoveredSlot(slotIdx)}
                        onMouseLeave={() => setHoveredSlot(null)}
                        onClick={() => handlePickTableSlot(slotIdx)}
                        className={`kozmo-tarot-fan-card ${isDealt ? 'is-dealt' : ''} ${isSealed ? 'is-sealed' : ''}`}
                        style={{
                          left: isDealt ? `${pos.x}%` : '14%',
                          top: isDealt ? `${pos.y}%` : '82%',
                          zIndex: isSealed ? 36 : isHovered ? 34 : 10 + slotIdx,
                          transform: isSealed
                            ? `translate(-50%, -50%) rotate(${pos.fanDeg}deg) translateY(-20px) scale(1.12)`
                            : isHovered
                            ? `translate(-50%, -50%) rotate(${pos.fanDeg}deg) translateY(-15px) scale(1.09)`
                            : isDealt
                            ? `translate(-50%, -50%) rotate(${pos.fanDeg}deg) scale(1)`
                            : 'translate(-50%, -50%) rotate(-58deg) scale(0.75)',
                          cursor: isDealing || isSealed ? 'default' : 'pointer',
                        }}
                      >
                        <div className="kozmo-tarot-3d-inner">
                          <div className="kozmo-tarot-3d-face kozmo-tarot-3d-back" style={{ padding: '4px' }}>
                            <TarotBackArtwork compact />
                            {isSealed && (
                              <span
                                style={{
                                  position: 'absolute',
                                  inset: 'auto 4px 5px 4px',
                                  backgroundColor: '#d6b46c',
                                  color: '#09080d',
                                  fontSize: '8.5px',
                                  fontWeight: 800,
                                  borderRadius: '4px',
                                  padding: '2px 3px',
                                  letterSpacing: '0.4px',
                                  textAlign: 'center',
                                }}
                              >
                                {spread === 'three' ? POSITION_META_THREE[sealIdx].roman : 'SEÇİLDİ'}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}

                  {/* Soldan Sağa Kartları Gerçekçi Yelpaze Gibi Dağıtan Kadın Eli (İmleci Takip Etmez, Bitince Çekilir) */}
                  {(() => {
                    const sweepIdx = Math.min(Math.max(0, dealtCount - 1), FAN_CARD_COUNT - 1);
                    const sweepPos = getHalfMoonFanCoords(sweepIdx);
                    return (
                      <div
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          left: `${sweepPos.x + 4}%`,
                          top: `${sweepPos.y + 12}%`,
                          transform: isDealing
                            ? `translate(-35%, -35%) rotate(${sweepPos.fanDeg * 0.45 - 8}deg)`
                            : 'translate(-35%, 36px) rotate(12deg) scale(0.9)',
                          opacity: isDealing && dealtCount > 0 ? 1 : 0,
                          transition:
                            'left 0.16s linear, top 0.16s linear, transform 0.35s ease, opacity 0.38s ease',
                          pointerEvents: 'none',
                          zIndex: 42,
                          filter: 'drop-shadow(0 12px 20px rgba(0, 0, 0, 0.85))',
                        }}
                      >
                        <FortuneTellerHandSvg size={116} />
                      </div>
                    );
                  })()}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
                <button
                  type="button"
                  onClick={handleInstantRandomDraw}
                  style={{
                    flex: '1 1 200px',
                    padding: '10px 14px',
                    backgroundColor: '#d6b46c',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#09080d',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                  }}
                >
                  {spread === 'single' ? 'Rastgele 1 Kapalı Kart Seç' : 'Rastgele 3 Kapalı Kart Seç'}
                </button>
                <button
                  type="button"
                  onClick={() => resetDeck()}
                  style={{
                    padding: '10px 14px',
                    backgroundColor: '#151221',
                    border: '1px solid rgba(214, 180, 108, 0.32)',
                    borderRadius: '10px',
                    color: '#ead29c',
                    fontSize: '12px',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  Tekrar Dağıt
                </button>
              </div>
            </div>
          ) : (
            /* AŞAMA 2: MÜHÜRLÜ KARTLARI TEK TEK GİZEMLE AÇMA SAHNESİ */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {intention.trim() && (
                <div style={{ fontSize: '12px', color: '#94a3b8', textAlign: 'center', fontStyle: 'italic' }}>
                  Niyetin: &ldquo;{intention.trim()}&rdquo;
                </div>
              )}

              {/* Kapalı / Yavaşça 3D Dönen Mühürlü Kartlar Alanı */}
              <div
                style={{
                  backgroundColor: '#100d19',
                  border: '1px solid rgba(214, 180, 108, 0.28)',
                  borderRadius: '14px',
                  padding: '20px 14px 18px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'stretch',
                    gap: spread === 'three' ? '14px' : '0px',
                    flexWrap: 'wrap',
                  }}
                >
                  {selectedCards.map((item, idx) => {
                    const isFlipped = Boolean(flippedSlots[idx]);
                    const isRevealed = Boolean(revealedSlots[idx]);
                    const isCurrentlyReading = readingSlot === idx;
                    const isSelectedDetail = activeDetailSlot === idx && isRevealed;
                    const metaThree = POSITION_META_THREE[idx];

                    return (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '9px',
                          width: spread === 'single' ? '176px' : 'clamp(112px, 28vw, 152px)',
                        }}
                      >
                        {/* Konum Etiketi (I · Geçmiş / II · Şimdi / III · Gelecek) */}
                        <div
                          style={{
                            fontSize: '10.5px',
                            fontWeight: 700,
                            letterSpacing: '1.2px',
                            textTransform: 'uppercase',
                            color: isSelectedDetail || isCurrentlyReading ? '#FFE699' : '#d6b46c',
                          }}
                        >
                          {spread === 'three' ? `${metaThree.roman} · ${metaThree.label}` : 'Mühürlü Kartın'}
                        </div>

                        {/* Gerçekçi 3D Kart + Kartı Çevirip Açan Kadın Eli */}
                        <div style={{ position: 'relative', width: '100%' }}>
                          <button
                            type="button"
                            disabled={readingSlot !== null && !isCurrentlyReading}
                            onClick={() => handleRevealOneCard(idx)}
                            className={`kozmo-tarot-stage-card ${isFlipped ? 'is-flipped' : ''}`}
                            style={{
                              width: '100%',
                              aspectRatio: '5 / 8',
                              opacity: readingSlot !== null && !isCurrentlyReading ? 0.52 : 1,
                              transform: isSelectedDetail ? 'translateY(-4px) scale(1.02)' : undefined,
                            }}
                          >
                            <div className="kozmo-tarot-3d-inner">
                              {/* Kapalı Yüz */}
                              <div className="kozmo-tarot-3d-face kozmo-tarot-3d-back" style={{ padding: '7px' }}>
                                <TarotBackArtwork />
                                <span
                                  style={{
                                    position: 'absolute',
                                    bottom: '12px',
                                    backgroundColor: 'rgba(12, 10, 19, 0.92)',
                                    border: '1px solid rgba(214, 180, 108, 0.55)',
                                    color: '#FFE699',
                                    fontSize: '10px',
                                    fontWeight: 700,
                                    padding: '3px 9px',
                                    borderRadius: '999px',
                                    letterSpacing: '0.6px',
                                  }}
                                >
                                  {spread === 'single' ? 'Çevirmek İçin Dokun' : 'Mühürlü'}
                                </span>
                              </div>

                              {/* Açık Yüz */}
                              <div
                                className="kozmo-tarot-3d-face kozmo-tarot-3d-front"
                                style={{
                                  borderColor: isSelectedDetail ? '#FFE699' : 'rgba(234, 210, 156, 0.72)',
                                  padding: '12px 8px',
                                }}
                              >
                                <span style={{ fontSize: '10.5px', color: '#d6b46c', fontWeight: 700, letterSpacing: '1.2px' }}>
                                  {item.card.numeral}
                                </span>
                                <div
                                  style={{
                                    margin: '6px 0',
                                    transform: item.reversed ? 'rotate(180deg)' : 'none',
                                  }}
                                >
                                  <TarotSigil symbol={item.card.symbol} size={spread === 'single' ? 54 : 42} />
                                </div>
                                <div
                                  className="kozmo-serif"
                                  style={{
                                    fontSize: spread === 'single' ? '16px' : '13px',
                                    color: '#FFE699',
                                    fontWeight: 600,
                                    textAlign: 'center',
                                    lineHeight: 1.2,
                                  }}
                                >
                                  {item.card.name}
                                </div>
                                <span
                                  style={{
                                    marginTop: '4px',
                                    fontSize: '9.5px',
                                    color: item.reversed ? '#fda4af' : '#8ec5b2',
                                    letterSpacing: '0.4px',
                                  }}
                                >
                                  {item.reversed ? 'Ters' : 'Düz'}
                                </span>
                              </div>
                            </div>
                          </button>
                          {flippingHandSlot === idx && (
                            <div className="kozmo-tarot-reveal-hand" aria-hidden="true">
                              <FortuneTellerHandSvg mirrored size={102} />
                            </div>
                          )}
                        </div>

                        {/* Kart Altı Aksiyon Düğmesi */}
                        {!isFlipped ? (
                          <button
                            type="button"
                            disabled={readingSlot !== null}
                            onClick={() => handleRevealOneCard(idx)}
                            style={{
                              width: '100%',
                              padding: '8px 10px',
                              borderRadius: '8px',
                              border: 'none',
                              backgroundColor: '#d6b46c',
                              color: '#09080d',
                              fontWeight: 700,
                              fontSize: '11.5px',
                              cursor: readingSlot !== null ? 'not-allowed' : 'pointer',
                              opacity: readingSlot !== null ? 0.5 : 1,
                            }}
                          >
                            {spread === 'single' ? 'Kartını Gör' : metaThree.buttonText}
                          </button>
                        ) : isCurrentlyReading ? (
                          <span style={{ fontSize: '11px', color: '#ead29c', fontStyle: 'italic' }}>
                            Okunuyor...
                          </span>
                        ) : isRevealed ? (
                          <button
                            type="button"
                            onClick={() => setActiveDetailSlot(idx)}
                            style={{
                              width: '100%',
                              padding: '6px 8px',
                              borderRadius: '8px',
                              border: isSelectedDetail
                                ? '1px solid #ead29c'
                                : '1px solid rgba(255, 255, 255, 0.14)',
                              backgroundColor: isSelectedDetail ? 'rgba(214, 180, 108, 0.16)' : '#151221',
                              color: isSelectedDetail ? '#FFE699' : '#cbd5e1',
                              fontWeight: isSelectedDetail ? 700 : 500,
                              fontSize: '11px',
                              cursor: 'pointer',
                            }}
                          >
                            {isSelectedDetail ? 'Yorumu Açık' : 'Yorumuna Bak'}
                          </button>
                        ) : (
                          <span style={{ fontSize: '11px', color: '#d6b46c', fontStyle: 'italic' }}>
                            Çevriliyor...
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* GİZEMLİ ARA SEKANS ("KARTINA BAKILIYOR...") */}
              {readingCardItem && (
                <div
                  role="status"
                  aria-live="polite"
                  className="kozmo-tarot-reveal-card"
                  style={{
                    backgroundColor: '#110e1b',
                    border: '1px solid rgba(214, 180, 108, 0.42)',
                    borderRadius: '14px',
                    padding: '22px 18px',
                    textAlign: 'center',
                  }}
                >
                  <div
                    style={{
                      width: '62px',
                      height: '62px',
                      margin: '0 auto 12px',
                      borderRadius: '50%',
                      border: '1px solid rgba(214, 180, 108, 0.45)',
                      backgroundColor: '#161224',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    className="kozmo-tarot-pulse-ring"
                  >
                    <div style={{ transform: readingCardItem.reversed ? 'rotate(180deg)' : 'none' }}>
                      <TarotSigil symbol={readingCardItem.card.symbol} size={34} />
                    </div>
                  </div>
                  <div
                    className="kozmo-serif"
                    style={{ color: '#FFE699', fontSize: '19px', marginBottom: '6px' }}
                  >
                    {spread === 'three'
                      ? `${readingCardItem.positionLabel} Kartına Bakılıyor...`
                      : 'Kartına Bakılıyor...'}
                  </div>
                  <p style={{ color: '#cbd5e1', fontSize: '12.5px', fontStyle: 'italic', margin: '0 0 14px 0', minHeight: '20px' }}>
                    {readingStep === 0
                      ? `${readingCardItem.card.name} kartının mührü çözüldü, semboller okunuyor...`
                      : readingStep === 1
                      ? `${readingCardItem.reversed ? 'Ters duruşundaki gizli uyarı' : 'Düz akışındaki derin işaret'} inceleniyor...`
                      : 'Kaderin mesajı netleşti, yorumun hazırlanıyor...'}
                  </p>
                  <div
                    style={{
                      width: 'min(260px, 84%)',
                      height: '4px',
                      margin: '0 auto',
                      borderRadius: '999px',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      overflow: 'hidden',
                    }}
                  >
                    <div key={`bar-${readingSlot}`} className="kozmo-tarot-interpret-bar" />
                  </div>
                </div>
              )}

              {/* AÇILAN SEÇİLİ KARTIN DERİN YORUMU */}
              {activeDetailCard && !readingCardItem && (
                <div
                  ref={detailPanelRef}
                  key={`detail-${activeDetailSlot}`}
                  className="kozmo-tarot-reveal-card"
                  style={{
                    backgroundColor: '#120f1c',
                    border: '1px solid rgba(214, 180, 108, 0.4)',
                    borderRadius: '14px',
                    padding: '18px 16px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '8px',
                      marginBottom: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ transform: activeDetailCard.reversed ? 'rotate(180deg)' : 'none' }}>
                        <TarotSigil symbol={activeDetailCard.card.symbol} size={38} />
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: '10.5px',
                            color: '#d6b46c',
                            letterSpacing: '1.1px',
                            textTransform: 'uppercase',
                            fontWeight: 700,
                          }}
                        >
                          {activeDetailCard.positionLabel} · Arkana {activeDetailCard.card.numeral}
                        </div>
                        <h4 className="kozmo-serif" style={{ margin: '2px 0 0 0', fontSize: '20px', color: '#FFE699' }}>
                          {activeDetailCard.card.name}
                        </h4>
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: '10.5px',
                        color: activeDetailCard.reversed ? '#fda4af' : '#7ec2ad',
                        border: `1px solid ${activeDetailCard.reversed ? 'rgba(253, 164, 175, 0.35)' : 'rgba(111, 168, 148, 0.38)'}`,
                        padding: '4px 10px',
                        borderRadius: '999px',
                      }}
                    >
                      {activeDetailCard.reversed ? 'Ters · İçsel Uyarı' : `Düz · ${activeDetailCard.card.archetype}`}
                    </span>
                  </div>

                  <p style={{ margin: '0 0 12px 0', fontSize: '13.5px', color: '#f2efe9', lineHeight: 1.68 }}>
                    {activeDetailCard.reversed ? activeDetailCard.card.reversed : activeDetailCard.card.upright}
                  </p>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(min(210px, 100%), 1fr))',
                      gap: '8px',
                      marginBottom: '12px',
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: '#161322',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '9px',
                        padding: '10px 12px',
                      }}
                    >
                      <div style={{ fontSize: '10px', color: '#d48770', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                        Gönül & İlişki
                      </div>
                      <div style={{ fontSize: '12.5px', color: '#cbd5e1', lineHeight: 1.55 }}>
                        {activeDetailCard.card.love}
                      </div>
                    </div>
                    <div
                      style={{
                        backgroundColor: '#161322',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '9px',
                        padding: '10px 12px',
                      }}
                    >
                      <div style={{ fontSize: '10px', color: '#7ec2ad', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                        Yol & Karar
                      </div>
                      <div style={{ fontSize: '12.5px', color: '#cbd5e1', lineHeight: 1.55 }}>
                        {activeDetailCard.card.path}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: '#171423',
                      borderLeft: '2px solid #d6b46c',
                      padding: '9px 12px',
                      borderRadius: '0 8px 8px 0',
                      fontSize: '12.5px',
                      color: '#cbd5e1',
                    }}
                  >
                    <strong style={{ color: '#ead29c' }}>Kartın Sana Sorusu: </strong>
                    {activeDetailCard.card.question}
                  </div>

                  {/* Üçlü Açılımda Hâlâ Kapalı Kart Varsa Sıradakini Seçme Daveti */}
                  {spread === 'three' && unrevealedIndices.length > 0 && (
                    <div
                      style={{
                        marginTop: '14px',
                        paddingTop: '12px',
                        borderTop: '1px solid rgba(214, 180, 108, 0.2)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      <div style={{ fontSize: '12px', color: '#ead29c', fontStyle: 'italic', textAlign: 'center' }}>
                        Sırada kapalı bekleyen kartını seç — şimdi hangisini açmak istersin?
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        {unrevealedIndices.map((nextIdx) => (
                          <button
                            key={nextIdx}
                            type="button"
                            onClick={() => handleRevealOneCard(nextIdx)}
                            style={{
                              padding: '9px 16px',
                              borderRadius: '999px',
                              border: 'none',
                              backgroundColor: '#d6b46c',
                              color: '#09080d',
                              fontWeight: 700,
                              fontSize: '12px',
                              cursor: 'pointer',
                            }}
                          >
                            {POSITION_META_THREE[nextIdx].roman} · {POSITION_META_THREE[nextIdx].buttonText}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TÜM KARTLAR AÇILDIĞINDA TEST KÖPRÜSÜ */}
              {allRevealed && !readingCardItem && (
                <div
                  className="kozmo-tarot-reveal-card"
                  style={{
                    backgroundColor: '#16131f',
                    border: '1px solid rgba(214, 180, 108, 0.36)',
                    borderRadius: '12px',
                    padding: '15px',
                    textAlign: 'center',
                  }}
                >
                  <p style={{ color: '#FFE699', fontSize: '12.5px', lineHeight: 1.55, margin: '0 0 11px 0' }}>
                    {spread === 'three'
                      ? 'Geçmiş, şimdi ve gelecek kartlarının tüm mühürleri açıldı. Şimdi bu işaretleri kendi inancınla harmanlamak ister misin?'
                      : 'Tarot kartın sana bugünün işaretini verdi. Şimdi kendi inanç ve dünya görüşünü de öğrenip bu ikisini harmanlamak ister misin?'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const first = selectedCards[0]?.card.name || 'Tarot Kartı';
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
                    Tarot Açılımını Kendi İnancınla Harmanla · 12 Soruluk Keşif
                  </button>
                </div>
              )}

              <button
                type="button"
                disabled={readingSlot !== null}
                onClick={() => resetDeck()}
                style={{
                  width: '100%',
                  padding: '9px',
                  backgroundColor: '#120f1c',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '999px',
                  color: '#cbd5e1',
                  fontSize: '12px',
                  cursor: readingSlot !== null ? 'not-allowed' : 'pointer',
                  opacity: readingSlot !== null ? 0.5 : 1,
                }}
              >
                Masaya Yeniden Kart Dağıt
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
