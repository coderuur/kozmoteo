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

// Daire masanın etrafında 12 eşit açı (saat 12 yönünden başlayarak saat yönünde)
const CIRCLE_CARD_COUNT = 12;
function getTableSlotCoords(index: number, radiusPct = 36.5) {
  const angleDeg = -90 + index * (360 / CIRCLE_CARD_COUNT);
  const rad = (angleDeg * Math.PI) / 180;
  const x = 50 + Math.cos(rad) * radiusPct;
  const y = 50 + Math.sin(rad) * radiusPct;
  const tangentDeg = angleDeg + 90;
  return { x, y, angleDeg, tangentDeg };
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

/* Daire Masa Üstünde Kartları Yavaş Yavaş Dağıtan Bilge Yaşlı Falcı / Büyücü Eli */
const TableMysticHand: React.FC<{ xPct: number; yPct: number; rotateDeg: number; isDealing: boolean }> = ({
  xPct,
  yPct,
  rotateDeg,
  isDealing,
}) => (
  <div
    aria-hidden="true"
    style={{
      position: 'absolute',
      left: `${xPct}%`,
      top: `${yPct}%`,
      transform: `translate(-50%, -50%) rotate(${rotateDeg}deg) scale(${isDealing ? 1.03 : 0.92})`,
      transition: 'left 0.25s cubic-bezier(0.22, 1, 0.36, 1), top 0.25s cubic-bezier(0.22, 1, 0.36, 1), transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
      pointerEvents: 'none',
      zIndex: 24,
      filter: 'drop-shadow(0 10px 18px rgba(0, 0, 0, 0.78))',
    }}
  >
    <svg width="96" height="62" viewBox="0 0 116 70" fill="none">
      <defs>
        <radialGradient id="tableHandAura" cx="65%" cy="55%" r="50%">
          <stop offset="0%" stopColor="rgba(214, 180, 108, 0.36)" />
          <stop offset="100%" stopColor="rgba(214, 180, 108, 0)" />
        </radialGradient>
      </defs>
      <ellipse cx="66" cy="40" rx="44" ry="22" fill="url(#tableHandAura)" />
      {/* Kadife Büyücü Kolu */}
      <path d="M2 10 C14 8, 28 11, 36 18 L24 40 C14 36, 6 31, 2 27 Z" fill="#211635" stroke="#d6b46c" strokeWidth="1.2" />
      <path d="M22 13 L14 34" stroke="rgba(234, 210, 156, 0.48)" strokeWidth="0.9" strokeDasharray="2 2" />
      {/* Hilal Bilezik */}
      <path d="M31 17 C36 24, 33 34, 25 38" stroke="#ead29c" strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="33" cy="26" r="2.2" fill="#ead29c" />
      {/* Yaşlı Bilge Falcı Eli */}
      <path
        d="M32 20 C42 18, 53 20, 62 25 L82 32 C86 33.5, 86 38, 81 38.5 L64 36 L89 42 C93 43.5, 92 48, 86 48 L62 44 L80 51 C83 52.5, 82 56.5, 77 56 L55 50 L67 57 C70 59, 68 62.5, 64 61.5 L42 52 C34 48, 28 43, 26 37 Z"
        fill="#d9c3ad"
        fillOpacity="0.94"
        stroke="#6a523f"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path d="M40 30 C46 31, 52 33, 56 35" stroke="#8a6f5a" strokeWidth="0.8" strokeLinecap="round" />
      <path d="M38 37 C45 38, 51 40, 55 42" stroke="#8a6f5a" strokeWidth="0.8" strokeLinecap="round" />
      {/* Astroloji Yüzükleri */}
      <ellipse cx="73" cy="35" rx="2.2" ry="3.2" transform="rotate(18 73 35)" fill="#d6b46c" stroke="#4a3712" strokeWidth="0.6" />
      <circle cx="73" cy="34.5" r="1.1" fill="#fff5d6" />
      <ellipse cx="76" cy="46" rx="2" ry="3" transform="rotate(12 76 46)" fill="#c97a63" stroke="#4a2117" strokeWidth="0.6" />
      {/* Parmak Ucu Kıvılcımı */}
      <path d="M98 44 L100 48 L104 50 L100 52 L98 56 L96 52 L92 50 L96 48 Z" fill="#ead29c" />
    </svg>
  </div>
);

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
  const [handTarget, setHandTarget] = useState<{ x: number; y: number; deg: number }>({ x: 50, y: 50, deg: -20 });
  const [pickedSlots, setPickedSlots] = useState<Record<number, { card: TarotCardDef; reversed: boolean }>>({});
  const [pickedOrder, setPickedOrder] = useState<number[]>([]);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [pendingDrawn, setPendingDrawn] = useState<DrawnCard[] | null>(null);
  const [isInterpreting, setIsInterpreting] = useState<boolean>(false);
  const [interpretStep, setInterpretStep] = useState<number>(0);
  const [drawn, setDrawn] = useState<DrawnCard[]>([]);
  const sequenceTimersRef = useRef<number[]>([]);
  const dealingTimersRef = useRef<number[]>([]);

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
  const isDealing = dealtCount < CIRCLE_CARD_COUNT;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // El, daire masanın ortasından her karta tek tek yavaşça uzanıp kartları yerleştirir (~260ms arayla)
  useEffect(() => {
    clearDealingTimers();
    setDealtCount(0);
    setHandTarget({ x: 50, y: 50, deg: -15 });
    const timers: number[] = [];

    for (let i = 0; i < CIRCLE_CARD_COUNT; i++) {
      const pos = getTableSlotCoords(i, 31);
      timers.push(
        window.setTimeout(() => {
          setHandTarget({
            x: 50 + (pos.x - 50) * 0.78,
            y: 50 + (pos.y - 50) * 0.78,
            deg: pos.angleDeg,
          });
        }, 180 + i * 260)
      );
      timers.push(
        window.setTimeout(() => {
          setDealtCount(i + 1);
          playTone(320 + i * 22, 'triangle', 0.07, soundEnabled);
        }, 280 + i * 260)
      );
    }

    timers.push(
      window.setTimeout(() => {
        setHandTarget({ x: 50, y: 50, deg: -18 });
      }, 360 + CIRCLE_CARD_COUNT * 260)
    );

    dealingTimersRef.current = timers;
    return () => clearDealingTimers();
  }, [dealSeed, soundEnabled]);

  const resetDeck = (nextSpread?: 'single' | 'three') => {
    clearSequenceTimers();
    if (nextSpread) setSpread(nextSpread);
    setPickedSlots({});
    setPickedOrder([]);
    setPendingDrawn(null);
    setIsInterpreting(false);
    setInterpretStep(0);
    setDrawn([]);
    setHoveredSlot(null);
    setDeckOrder(createShuffledDeck());
    setDealSeed((prev) => prev + 1);
  };

  const finalizeSelection = (order: number[], slotMap: Record<number, { card: TarotCardDef; reversed: boolean }>) => {
    clearSequenceTimers();
    const labels = neededCount === 1 ? ['Günün İşareti'] : ['Geçmiş İz', 'Şu Anki Hal', 'Yakın Yol'];
    const result: DrawnCard[] = order.map((sIdx, pos) => ({
      card: slotMap[sIdx].card,
      reversed: slotMap[sIdx].reversed,
      positionLabel: labels[pos],
    }));

    // 1) Önce masadaki 3D kart dönüşü görünsün (650ms)
    const t1 = window.setTimeout(() => {
      setPendingDrawn(result);
      setIsInterpreting(true);
      setInterpretStep(0);
      playTone(432, 'sine', 0.4, soundEnabled);
    }, 650);

    // 2) Ara sekans 2. aşama (1.6sn)
    const t2 = window.setTimeout(() => {
      setInterpretStep(1);
      playTone(500, 'triangle', 0.22, soundEnabled);
    }, 1600);

    // 3) Ara sekans 3. aşama (2.55sn)
    const t3 = window.setTimeout(() => {
      setInterpretStep(2);
      playTone(580, 'triangle', 0.22, soundEnabled);
    }, 2550);

    // 4) Tam 2.8 saniyelik "Tarotuna Bakılıyor" ara sekansı bitince yorum açılsın
    const t4 = window.setTimeout(() => {
      setIsInterpreting(false);
      setPendingDrawn(null);
      setDrawn(result);
      playCosmicChime(soundEnabled);
    }, 3450);

    sequenceTimersRef.current = [t1, t2, t3, t4];
  };

  const handlePickSlot = (slotIdx: number) => {
    if (isDealing || pickedSlots[slotIdx] || pickedOrder.length >= neededCount) return;
    const card = MAJOR_ARCANA[deckOrder[slotIdx]];
    const reversed = cryptoRandomInt(100) < 28;
    const nextMap = { ...pickedSlots, [slotIdx]: { card, reversed } };
    const nextOrder = [...pickedOrder, slotIdx];
    const pos = getTableSlotCoords(slotIdx, 30);
    setHandTarget({ x: 50 + (pos.x - 50) * 0.65, y: 50 + (pos.y - 50) * 0.65, deg: pos.angleDeg });
    setPickedSlots(nextMap);
    setPickedOrder(nextOrder);
    playTone(540 + nextOrder.length * 85, 'sine', 0.24, soundEnabled);

    if (nextOrder.length === neededCount) {
      finalizeSelection(nextOrder, nextMap);
    }
  };

  const handleInstantRandomDraw = () => {
    if (pickedOrder.length >= neededCount) return;
    clearDealingTimers();
    const slots: number[] = [];
    while (slots.length < neededCount) {
      const idx = cryptoRandomInt(CIRCLE_CARD_COUNT);
      if (!slots.includes(idx)) slots.push(idx);
    }
    const nextMap: Record<number, { card: TarotCardDef; reversed: boolean }> = {};
    slots.forEach((sIdx) => {
      nextMap[sIdx] = {
        card: MAJOR_ARCANA[deckOrder[sIdx]],
        reversed: cryptoRandomInt(100) < 28,
      };
    });
    setDealtCount(CIRCLE_CARD_COUNT);
    setPickedSlots(nextMap);
    setPickedOrder(slots);
    playTone(580, 'triangle', 0.22, soundEnabled);
    finalizeSelection(slots, nextMap);
  };

  const activeHand = (() => {
    if (isDealing) return handTarget;
    if (hoveredSlot !== null) {
      const p = getTableSlotCoords(hoveredSlot, 26);
      return { x: 50 + (p.x - 50) * 0.55, y: 50 + (p.y - 50) * 0.55, deg: p.angleDeg };
    }
    return handTarget;
  })();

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
        padding: '14px',
        boxSizing: 'border-box',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent=""
        style={{
          width: '100%',
          maxWidth: '660px',
          maxHeight: '92vh',
          overflowY: 'auto',
          overflowX: 'hidden',
          background: 'radial-gradient(circle at 50% 18%, rgba(88, 18, 30, 0.36) 0%, #100b14 55%, #09070d 100%)',
          border: '1px solid rgba(212, 175, 55, 0.48)',
          borderRadius: '16px',
          padding: '22px 18px',
          boxShadow: '0 25px 65px rgba(0, 0, 0, 0.9), inset 0 0 42px rgba(72, 12, 22, 0.35)',
          position: 'relative',
          boxSizing: 'border-box',
        }}
      >
        {/* Sirk Çadırı Kızıl Kadife Köşe Perdeleri + Titreyen Viktoryen Mum + Alttan Süzülen Gri Sis */}
        <div className="kozmo-modal-ambient" style={{ bottom: 0 }} aria-hidden="true">
          <svg width="100%" height="220" viewBox="0 0 660 220" fill="none" preserveAspectRatio="none">
            {/* Sol Kızıl Kadife Perde Kıvrımı */}
            <path d="M0 0 H148 C116 56, 74 114, 0 158 Z" fill="rgba(76, 14, 26, 0.72)" />
            <path d="M148 0 C116 56, 74 114, 0 158" stroke="rgba(214, 180, 108, 0.45)" strokeWidth="1.4" />
            <path d="M108 0 C82 48, 48 92, 0 124" stroke="rgba(34, 6, 12, 0.75)" strokeWidth="2" />
            {/* Sağ Kızıl Kadife Perde Kıvrımı */}
            <path d="M660 0 H512 C544 56, 586 114, 660 158 Z" fill="rgba(76, 14, 26, 0.72)" />
            <path d="M512 0 C544 56, 586 114, 660 158" stroke="rgba(214, 180, 108, 0.45)" strokeWidth="1.4" />
            <path d="M552 0 C578 48, 612 92, 660 124" stroke="rgba(34, 6, 12, 0.75)" strokeWidth="2" />
            {/* Sol Üstte Titreyen Viktoryen Mum & Sıcak Gaz Lambası Işığı */}
            <g className="kozmo-lotm-candle-flicker" style={{ transformOrigin: '38px 34px' }}>
              <circle cx="38" cy="34" r="24" fill="rgba(255, 198, 102, 0.14)" />
              <path d="M38 18 C43 26, 42 35, 38 38 C34 35, 33 26, 38 18 Z" fill="#ffd98a" />
              <path d="M38 24 C40 28, 40 33, 38 35 C36 33, 36 28, 38 24 Z" fill="#fff7dd" />
            </g>
            <rect x="33" y="38" width="10" height="22" rx="2" fill="#e8dcc8" fillOpacity="0.72" />
            <path d="M28 60 H48" stroke="#d6b46c" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <div className="kozmo-lotm-fog-layer" />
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
            top: '14px',
            right: '16px',
            zIndex: 5,
            background: 'transparent',
            border: 'none',
            color: '#cbd5e1',
            fontSize: '20px',
            cursor: 'pointer',
            padding: '4px 8px',
            lineHeight: 1,
          }}
        >
          ✕
        </button>

        <div style={{ position: 'relative', zIndex: 2 }}>
        <div style={{ textAlign: 'center', marginBottom: '12px', padding: '0 24px' }}>
          <span style={{ fontSize: '10.5px', color: '#D4AF37', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 600 }}>
            KIZIL ÇADIR · 22 BÜYÜK ARKANA
          </span>
          <h3 className="kozmo-serif" style={{ color: '#FFE699', fontSize: 'clamp(20px, 5vw, 24px)', margin: '4px 0 3px 0', fontWeight: 500 }}>
            Kozmos Tarot Falı
          </h3>
          <p style={{ color: '#cbd5e1', fontSize: '12px', margin: 0, lineHeight: 1.45, fontStyle: 'italic' }}>
            {isDealing
              ? `Falcı mum ışığında kartları masaya yavaş yavaş diziyor (${dealtCount}/${CIRCLE_CARD_COUNT})...`
              : spread === 'three' && pickedOrder.length < 3
              ? `${pickedOrder.length + 1}. Kartını seç: ${['Geçmişin', 'Şu Anki Halin', 'Yakın Geleceğin'][pickedOrder.length]} (${pickedOrder.length}/3)`
              : `Kartlar hazır — masadan içinden geçen kartı seç (${pickedOrder.length}/${neededCount}).`}
          </p>
        </div>

        {/* Açılım Modu */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '8px',
            marginBottom: '12px',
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

        {isInterpreting && pendingDrawn ? (
          /* 2.8 SANİYELİK LORD OF THE MYSTERIES GRİ SİS & TAROT OKUMASI ARA SEKANSI */
          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              minHeight: '340px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '28px 14px',
              borderRadius: '14px',
              background: 'radial-gradient(circle at 50% 45%, rgba(164, 174, 198, 0.2) 0%, rgba(42, 14, 24, 0.55) 48%, rgba(10, 9, 15, 0.96) 80%)',
              border: '1px solid rgba(214, 180, 108, 0.42)',
            }}
          >
            {/* Yükselen Gri Sis (Gray Fog) Dalgası */}
            <div className="kozmo-lotm-gray-fog-surge" aria-hidden="true" />

            {/* Dönen Viktoryen Okült Mühür + Seçilen Kart(lar) */}
            <div style={{ position: 'relative', zIndex: 2, width: '176px', height: '176px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <svg
                width="176"
                height="176"
                viewBox="0 0 176 176"
                fill="none"
                aria-hidden="true"
                className="kozmo-anim-spiral-ccw"
                style={{ position: 'absolute', inset: 0 }}
              >
                <circle cx="88" cy="88" r="80" stroke="rgba(214, 180, 108, 0.52)" strokeWidth="1.2" strokeDasharray="5 4" />
                <circle cx="88" cy="88" r="62" stroke="rgba(200, 208, 224, 0.35)" strokeWidth="0.9" />
                <polygon points="88,12 106,70 164,88 106,106 88,164 70,106 12,88 70,70" stroke="rgba(214, 180, 108, 0.22)" strokeWidth="0.9" />
                <circle cx="88" cy="8" r="3" fill="#ead29c" />
                <circle cx="168" cy="88" r="2.4" fill="#c97a63" />
                <circle cx="8" cy="88" r="2.4" fill="#d6b46c" />
              </svg>

              <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                {pendingDrawn.map((item, idx) => (
                  <div
                    key={idx}
                    className="kozmo-tarot-reading-card-pill"
                    style={{
                      padding: '10px 8px',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(26, 12, 20, 0.95)',
                      border: '1.5px solid rgba(234, 210, 156, 0.72)',
                      boxShadow: '0 10px 26px rgba(0, 0, 0, 0.65), 0 0 22px rgba(214, 180, 108, 0.22)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                      animationDelay: `${idx * 140}ms`,
                    }}
                  >
                    <div style={{ transform: item.reversed ? 'rotate(180deg)' : 'none' }}>
                      <TarotSigil symbol={item.card.symbol} size={pendingDrawn.length === 1 ? 42 : 28} />
                    </div>
                    <span style={{ fontSize: '9.5px', color: '#ead29c', fontWeight: 600, maxWidth: '72px', lineHeight: 1.2 }}>
                      {item.card.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="kozmo-serif" style={{ position: 'relative', zIndex: 2, color: '#FFE699', fontSize: '21px', marginBottom: '6px', letterSpacing: '0.5px' }}>
              Tarotuna Bakılıyor...
            </div>
            <p style={{ position: 'relative', zIndex: 2, color: '#e2e8f0', fontSize: '13px', fontStyle: 'italic', margin: '0 0 18px 0', minHeight: '20px' }}>
              {interpretStep === 0
                ? pendingDrawn.length === 1
                  ? `Kızıl çadırın sessizliğinde ${pendingDrawn[0].card.name} kartının mührü açılıyor...`
                  : 'Kızıl çadırın sessizliğinde seçtiğin 3 kartın mührü açılıyor...'
                : interpretStep === 1
                ? 'Gri sisin ardındaki kadim semboller belirginleşiyor...'
                : 'Kaderin işareti okundu, yorumun hazırlanıyor...'}
            </p>

            {/* 2.8 Saniyelik Altın İlerleme Şeridi */}
            <div style={{ position: 'relative', zIndex: 2, width: 'min(260px, 82%)', height: '4px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '999px', overflow: 'hidden' }}>
              <div className="kozmo-tarot-interpret-bar" />
            </div>
          </div>
        ) : drawn.length === 0 ? (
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
                  padding: '9px 13px',
                  backgroundColor: '#09080f',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '10px',
                  color: '#f2efe9',
                  fontSize: '12.5px',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* ORTA DAİRE KADİFE TAROT MASASI */}
            <div className="kozmo-tarot-table-wrap">
              <div className="kozmo-tarot-round-table" key={dealSeed}>
                {/* Masa Üzeri İnce Altın Çemberler ve Astrolab Pusula İşlemeleri */}
                <svg
                  viewBox="0 0 400 400"
                  fill="none"
                  aria-hidden="true"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
                >
                  <circle cx="200" cy="200" r="190" stroke="rgba(214, 180, 108, 0.36)" strokeWidth="1.2" />
                  <circle cx="200" cy="200" r="181" stroke="rgba(214, 180, 108, 0.16)" strokeWidth="0.9" strokeDasharray="4 5" />
                  <circle cx="200" cy="200" r="102" stroke="rgba(214, 180, 108, 0.2)" strokeWidth="0.9" />
                  <circle cx="200" cy="200" r="56" stroke="rgba(214, 180, 108, 0.16)" strokeWidth="0.8" strokeDasharray="2 4" />
                  <line x1="200" y1="20" x2="200" y2="380" stroke="rgba(214, 180, 108, 0.08)" strokeWidth="0.8" />
                  <line x1="20" y1="200" x2="380" y2="200" stroke="rgba(214, 180, 108, 0.08)" strokeWidth="0.8" />
                </svg>

                {/* Merkezdeki Kapalı Ana Deste (Dağıtım devam ederken azalır) */}
                {isDealing && (
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: '42px',
                      height: '62px',
                      borderRadius: '7px',
                      backgroundColor: '#161124',
                      border: '1px solid rgba(214, 180, 108, 0.55)',
                      boxShadow: '0 4px 0 #100c1b, 0 8px 18px rgba(0,0,0,0.6)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ead29c',
                      fontSize: '14px',
                      zIndex: 6,
                    }}
                  >
                    ◇
                  </div>
                )}

                {/* Masa Etrafına Yavaş Yavaş Dizilen 12 Adet 3D Tarot Kartı */}
                {deckOrder.slice(0, CIRCLE_CARD_COUNT).map((_, slotIdx) => {
                  const isDealt = slotIdx < dealtCount;
                  const pos = getTableSlotCoords(slotIdx, 36.5);
                  const picked = pickedSlots[slotIdx];
                  const isFlipped = Boolean(picked);
                  const isHovered = hoveredSlot === slotIdx && !isFlipped && !isDealing;

                  return (
                    <button
                      key={`${dealSeed}-${slotIdx}`}
                      type="button"
                      disabled={!isDealt || isDealing}
                      onMouseEnter={() => !isDealing && setHoveredSlot(slotIdx)}
                      onMouseLeave={() => setHoveredSlot(null)}
                      onClick={() => handlePickSlot(slotIdx)}
                      className={`kozmo-tarot-circle-card ${isDealt ? 'is-dealt' : ''} ${isFlipped ? 'is-flipped' : ''}`}
                      style={{
                        left: isDealt ? `${pos.x}%` : '50%',
                        top: isDealt ? `${pos.y}%` : '50%',
                        zIndex: isFlipped ? 22 : isHovered ? 20 : 10 + slotIdx,
                        transform: isFlipped
                          ? 'translate(-50%, -50%) rotate(0deg) scale(1.26)'
                          : isHovered
                          ? `translate(-50%, -50%) rotate(${pos.tangentDeg}deg) translateY(-10px) scale(1.16)`
                          : isDealt
                          ? `translate(-50%, -50%) rotate(${pos.tangentDeg}deg) scale(1)`
                          : 'translate(-50%, -50%) rotate(0deg) scale(0.55)',
                        cursor: isDealing || isFlipped ? 'default' : 'pointer',
                      }}
                    >
                      <div className="kozmo-tarot-3d-inner">
                        <div className="kozmo-tarot-3d-face kozmo-tarot-3d-back">
                          <div className="kozmo-tarot-back-border">
                            <span style={{ fontSize: '15px', color: '#ead29c' }}>◇</span>
                          </div>
                        </div>

                        <div className="kozmo-tarot-3d-face kozmo-tarot-3d-front">
                          {picked && (
                            <>
                              <span style={{ fontSize: '8px', color: '#d6b46c', fontWeight: 700 }}>{picked.card.numeral}</span>
                              <div style={{ transform: picked.reversed ? 'rotate(180deg)' : 'none' }}>
                                <TarotSigil symbol={picked.card.symbol} size={24} />
                              </div>
                              <span style={{ fontSize: '8px', color: '#FFE699', fontWeight: 600, lineHeight: 1.15, textAlign: 'center' }}>
                                {picked.card.name}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}

                {/* Kartları Daire Masaya Yavaş Yavaş Dağıtan Bilge Kadın Eli */}
                <TableMysticHand
                  xPct={activeHand.x}
                  yPct={activeHand.y}
                  rotateDeg={activeHand.deg}
                  isDealing={isDealing}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
              <button
                type="button"
                onClick={handleInstantRandomDraw}
                style={{
                  flex: '1 1 200px',
                  padding: '11px 14px',
                  backgroundColor: '#d6b46c',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#09080d',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                {spread === 'single' ? 'Tamamen Rastgele 1 Kart Seç' : 'Tamamen Rastgele 3 Kart Seç'}
              </button>
              <button
                type="button"
                onClick={() => resetDeck()}
                style={{
                  padding: '11px 14px',
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(214, 180, 108, 0.3)',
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
                className="kozmo-tarot-reveal-card"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(214, 180, 108, 0.35)',
                  borderRadius: '12px',
                  padding: '16px',
                  animationDelay: `${idx * 100}ms`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ transform: item.reversed ? 'rotate(180deg)' : 'none' }}>
                      <TarotSigil symbol={item.card.symbol} />
                    </div>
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
              Masaya Yeniden Kart Dağıt
            </button>
          </div>
        )}
        </div>
      </div>
    </div>
  );
};
