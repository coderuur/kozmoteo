'use client';

import React, { useEffect, useRef, useState } from 'react';
import { getApiUrl } from '../lib/api';
import { playCosmicChime, playTone } from '../lib/audio';

interface TarotAiReading {
  main_reading: string;
  love: string;
  path: string;
  action_advice: string;
  question: string;
  ai_generated?: boolean;
}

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

// Müşteri bakış açısıyla (bize doğru kavislenen ters yarım daire) hafif üst üste binen 13 kartlık yelpaze yayılımı
const FAN_CARD_COUNT = 13;
function getHalfMoonFanCoords(index: number) {
  const t = FAN_CARD_COUNT > 1 ? index / (FAN_CARD_COUNT - 1) : 0.5;
  // -60° (sol) ile +60° (sağ) arasında müşteriye dönük alt yarım ay yayı
  const spreadDeg = -60 + t * 120;
  const rad = (spreadDeg * Math.PI) / 180;
  const x = 50 + Math.sin(rad) * 41.5;
  const y = 8 + Math.cos(rad) * 64;
  // Kartlar üst merkezden müşteriye (dışa/aşağıya) doğru radyal açılır
  const fanDeg = -spreadDeg;
  return { x, y, fanDeg };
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

  // Aşama: 'picking' (masadan kapalı kart seç) -> 'sealing' (seçim sonrası mühürleme ara animasyonu) -> 'reveal_stage' (tek tek gizemli açma)
  const [phase, setPhase] = useState<'picking' | 'sealing' | 'reveal_stage'>('picking');
  const [selectedCards, setSelectedCards] = useState<DrawnCard[]>([]);

  // reveal_stage durumları (her kart tek tek çevrilir ve ara sekanstan geçer)
  const [flippedSlots, setFlippedSlots] = useState<Record<number, boolean>>({});
  const [revealedSlots, setRevealedSlots] = useState<Record<number, boolean>>({});
  const [cardReadings, setCardReadings] = useState<Record<number, TarotAiReading>>({});
  const [readingSlot, setReadingSlot] = useState<number | null>(null);
  const [readingStep, setReadingStep] = useState<number>(0);
  const [activeDetailSlot, setActiveDetailSlot] = useState<number | null>(null);

  const sequenceTimersRef = useRef<number[]>([]);
  const dealingTimersRef = useRef<number[]>([]);
  const detailPanelRef = useRef<HTMLDivElement | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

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

  // Kartlar karşıdan müşterinin önüne yarım ay yayı boyunca üst üste yelpaze gibi açılır
  useEffect(() => {
    clearDealingTimers();
    setDealtCount(0);
    const timers: number[] = [];

    for (let i = 0; i < FAN_CARD_COUNT; i++) {
      timers.push(
        window.setTimeout(() => {
          setDealtCount(i + 1);
          playTone(300 + i * 16, 'triangle', 0.055, soundEnabled);
        }, 120 + i * 115)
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
    setRevealedSlots({});
    setCardReadings({});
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

    // 1) Kartlar önce yelpazeden öne kayar (360ms), sonra mühürlenme ara animasyonuna geçer
    const tSeal = window.setTimeout(() => {
      if (!mountedRef.current) return;
      setSelectedCards(sealedCards);
      setFlippedSlots({});
      setRevealedSlots({});
      setCardReadings({});
      setReadingSlot(null);
      setReadingStep(0);
      setActiveDetailSlot(null);
      setPhase('sealing');
      playTone(432, 'sine', 0.28, soundEnabled);
    }, 360);

    const tChime = window.setTimeout(() => {
      if (!mountedRef.current) return;
      playTone(528, 'triangle', 0.24, soundEnabled);
    }, 1020);

    // 2) Mühürleme animasyonu tamamlanınca açılım sahnesine geçilir
    const tReveal = window.setTimeout(() => {
      if (!mountedRef.current) return;
      setPhase('reveal_stage');
      playTone(468, 'sine', 0.24, soundEnabled);
    }, 1740);

    sequenceTimersRef.current = [tSeal, tChime, tReveal];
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

  // Mühürlü kartlardan birini seçip yavaş 3D dönüş + "Kartına Bakılıyor..." ara sekansı + Gerçek AI Yorumu ile tek tek aç
  const handleRevealOneCard = (slotIdx: number) => {
    if (readingSlot !== null) return;

    // Zaten açılmış bir karta tıklandıysa onun yorumunu göster
    if (revealedSlots[slotIdx]) {
      setActiveDetailSlot(slotIdx);
      playTone(480, 'sine', 0.14, soundEnabled);
      return;
    }

    if (flippedSlots[slotIdx]) return;
    const targetItem = selectedCards[slotIdx];
    if (!targetItem) return;

    clearSequenceTimers();

    // 1) Kart ağır, gerçekçi 3D dönüşle yüzünü açar (1.15s)
    setFlippedSlots((prev) => ({ ...prev, [slotIdx]: true }));
    setActiveDetailSlot(null);
    playTone(420, 'sine', 0.36, soundEnabled);

    // 2) Ara sekans oynarken paralel olarak sunucudan niyet + konum + yayılıma özel gerçek Tarot yorumu çek
    const otherCards = selectedCards
      .map((c, idx) => ({ c, idx }))
      .filter(({ idx }) => idx !== slotIdx)
      .map(({ c }) => ({
        name: c.card.name,
        reversed: c.reversed,
        position_label: c.positionLabel,
      }));

    const aiFetchPromise: Promise<TarotAiReading | null> = (async () => {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 9000);
      try {
        const res = await fetch(`${getApiUrl()}/api/tarot-interpret`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            spread,
            intention: intention.trim(),
            card_name: targetItem.card.name,
            card_numeral: targetItem.card.numeral,
            archetype: targetItem.card.archetype,
            reversed: targetItem.reversed,
            position_label: targetItem.positionLabel,
            base_meaning: targetItem.reversed ? targetItem.card.reversed : targetItem.card.upright,
            other_cards: otherCards,
          }),
          signal: controller.signal,
        });
        if (!res.ok) return null;
        const data = await res.json().catch(() => null);
        if (data && typeof data.main_reading === 'string' && data.main_reading.trim()) {
          return {
            main_reading: String(data.main_reading),
            love: String(data.love || targetItem.card.love),
            path: String(data.path || targetItem.card.path),
            action_advice: String(data.action_advice || ''),
            question: String(data.question || targetItem.card.question),
            ai_generated: Boolean(data.ai_generated),
          };
        }
        return null;
      } catch {
        return null;
      } finally {
        window.clearTimeout(timeoutId);
      }
    })();

    // 3) Dönüş yerleşirken "Kartına bakılıyor..." gizemli ara sekansı başlar
    const t1 = window.setTimeout(() => {
      if (!mountedRef.current) return;
      setReadingSlot(slotIdx);
      setReadingStep(0);
      playTone(392, 'triangle', 0.24, soundEnabled);
    }, 1050);

    const t2 = window.setTimeout(() => {
      if (!mountedRef.current) return;
      setReadingStep(1);
      playTone(494, 'triangle', 0.22, soundEnabled);
    }, 1950);

    const t3 = window.setTimeout(() => {
      if (!mountedRef.current) return;
      setReadingStep(2);
      playTone(587, 'sine', 0.22, soundEnabled);
    }, 2800);

    // 4) Minimum 3.45s gizemli sekans + AI yorumu hazır olduğunda kartın derin yorumu açılır
    const t4 = window.setTimeout(async () => {
      const aiResult = await aiFetchPromise;
      if (!mountedRef.current) return;
      if (aiResult) {
        setCardReadings((prev) => ({ ...prev, [slotIdx]: aiResult }));
      }
      setReadingSlot(null);
      setRevealedSlots((prev) => ({ ...prev, [slotIdx]: true }));
      setActiveDetailSlot(slotIdx);
      playCosmicChime(soundEnabled);
      window.setTimeout(() => {
        detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 80);
    }, 3450);

    sequenceTimersRef.current = [t1, t2, t3, t4];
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
        return `Kartlar karşıdan önüne yarım ay şeklinde açılıyor (${dealtCount}/${FAN_CARD_COUNT})...`;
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

    if (phase === 'sealing') {
      return spread === 'three'
        ? 'Seçtiğin üç kart kadife masaya mühürleniyor...'
        : 'Seçtiğin kart kadife masaya mühürleniyor...';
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
        style={{
          width: '100%',
          maxWidth: '700px',
          maxHeight: '94dvh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          backgroundColor: '#0c0a13',
          background: 'linear-gradient(180deg, #160c14 0%, #0e0a14 48%, #09080f 100%)',
          border: '1px solid rgba(214, 180, 108, 0.48)',
          borderRadius: '16px',
          padding: 0,
          boxShadow: '0 28px 70px rgba(0, 0, 0, 0.96)',
          position: 'relative',
          boxSizing: 'border-box',
        }}
      >
        {/* Sadece Tarot Modalına Özel Sabit, Simetrik Sol & Sağ Kızıl Kadife Perdeler */}
        <div className="kozmo-tarot-side-curtain left" aria-hidden="true">
          <svg width="100%" height="100%" viewBox="0 0 56 600" fill="none" preserveAspectRatio="none">
            <defs>
              <linearGradient id="tarotCurtainLeftGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#2c0812" />
                <stop offset="55%" stopColor="#4c1021" />
                <stop offset="100%" stopColor="#260710" />
              </linearGradient>
            </defs>
            <path
              d="M0 0 H52 C44 120, 26 210, 14 275 C28 360, 44 475, 50 600 H0 Z"
              fill="url(#tarotCurtainLeftGrad)"
            />
            <path d="M16 0 C14 140, 8 220, 6 275 C12 360, 18 470, 20 600" stroke="rgba(16, 4, 8, 0.5)" strokeWidth="4" />
            <path d="M34 0 C28 130, 16 215, 10 275 C20 360, 32 475, 36 600" stroke="rgba(116, 28, 52, 0.35)" strokeWidth="2.5" />
            <path
              d="M52 0 C44 120, 26 210, 14 275 C28 360, 44 475, 50 600"
              stroke="rgba(214, 180, 108, 0.56)"
              strokeWidth="1.5"
              fill="none"
            />
            {/* Altın Perde Bağlama Kordonu */}
            <path d="M0 268 Q12 276 16 275" stroke="#ead29c" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="15" cy="276" r="3" fill="#FFE699" />
          </svg>
        </div>

        <div className="kozmo-tarot-side-curtain right" aria-hidden="true">
          <svg width="100%" height="100%" viewBox="0 0 56 600" fill="none" preserveAspectRatio="none">
            <defs>
              <linearGradient id="tarotCurtainRightGrad" x1="100%" y1="0%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#2c0812" />
                <stop offset="55%" stopColor="#4c1021" />
                <stop offset="100%" stopColor="#260710" />
              </linearGradient>
            </defs>
            <path
              d="M56 0 H4 C12 120, 30 210, 42 275 C28 360, 12 475, 6 600 H56 Z"
              fill="url(#tarotCurtainRightGrad)"
            />
            <path d="M40 0 C42 140, 48 220, 50 275 C44 360, 38 470, 36 600" stroke="rgba(16, 4, 8, 0.5)" strokeWidth="4" />
            <path d="M22 0 C28 130, 40 215, 46 275 C36 360, 24 475, 20 600" stroke="rgba(116, 28, 52, 0.35)" strokeWidth="2.5" />
            <path
              d="M4 0 C12 120, 30 210, 42 275 C28 360, 12 475, 6 600"
              stroke="rgba(214, 180, 108, 0.56)"
              strokeWidth="1.5"
              fill="none"
            />
            {/* Altın Perde Bağlama Kordonu */}
            <path d="M56 268 Q44 276 40 275" stroke="#ead29c" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="41" cy="276" r="3" fill="#FFE699" />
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

        <div
          data-lenis-prevent=""
          style={{
            position: 'relative',
            zIndex: 2,
            flex: 1,
            overflowY: phase === 'picking' || phase === 'sealing' ? 'hidden' : 'auto',
            overflowX: 'hidden',
            padding: phase === 'picking' || phase === 'sealing' ? '18px 22px 16px' : '22px 28px',
            boxSizing: 'border-box',
          }}
        >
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
              disabled={readingSlot !== null || phase === 'sealing'}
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
              disabled={readingSlot !== null || phase === 'sealing'}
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

              {/* MÜŞTERİ BAKIŞ AÇISIYLA TERS YARIM DAİRE KADİFE MASA */}
              <div className="kozmo-tarot-table-wrap">
                <div className="kozmo-tarot-halfmoon-table" key={dealSeed}>
                  {/* Müşteriye Dönük Ters Yarım Dolunay Altın Yay İşlemeleri */}
                  <svg
                    viewBox="0 0 560 280"
                    fill="none"
                    aria-hidden="true"
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
                  >
                    <path d="M18 2 A262 262 0 0 0 542 2" stroke="rgba(214, 180, 108, 0.34)" strokeWidth="1.2" />
                    <path d="M52 2 A228 228 0 0 0 508 2" stroke="rgba(214, 180, 108, 0.16)" strokeWidth="0.9" strokeDasharray="4 6" />
                    <path d="M158 2 A122 122 0 0 0 402 2" stroke="rgba(214, 180, 108, 0.24)" strokeWidth="1" />
                    {/* Karşı (Üst Merkez) Yarım Dolunay Arması */}
                    <path d="M254 12 A26 26 0 0 0 306 12" stroke="rgba(234, 210, 156, 0.45)" strokeWidth="1.1" fill="rgba(214, 180, 108, 0.08)" />
                  </svg>

                  {/* Üst Merkez Seçim Sayacı (Müşterinin Karşısında) */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '14px',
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
                      {isDealing ? 'Kartlar Açılıyor' : pickedOrder.length < neededCount ? 'Önünden Kart Seç' : 'Mühürlendi'}
                    </div>
                  </div>

                  {/* Müşteriye Dönük Ters Yarım Ay Yayında Hafif Üst Üste Binen 13 Kapalı Tarot Kartı */}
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
                          left: isDealt ? `${pos.x}%` : '50%',
                          top: isDealt ? `${pos.y}%` : '14%',
                          zIndex: isSealed ? 36 : isHovered ? 34 : 10 + slotIdx,
                          transform: isSealed
                            ? `translate(-50%, -50%) rotate(${pos.fanDeg}deg) translateY(18px) scale(1.12)`
                            : isHovered
                            ? `translate(-50%, -50%) rotate(${pos.fanDeg}deg) translateY(14px) scale(1.09)`
                            : isDealt
                            ? `translate(-50%, -50%) rotate(${pos.fanDeg}deg) scale(1)`
                            : 'translate(-50%, -50%) rotate(0deg) scale(0.72)',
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
          ) : phase === 'sealing' ? (
            /* ARA AŞAMA: SEÇİLEN KARTLARIN KADİFE MASAYA MÜHÜRLENME ANİMASYONU */
            <div
              role="status"
              aria-live="polite"
              style={{
                position: 'relative',
                minHeight: '295px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '16px',
                borderRadius: '14px',
                backgroundColor: '#100d19',
                border: '1px solid rgba(214, 180, 108, 0.34)',
                padding: '26px 18px',
                overflow: 'hidden',
              }}
            >
              {/* Çizilen Altın Geometrik Mühür Halkası */}
              <svg
                width="220"
                height="220"
                viewBox="0 0 220 220"
                fill="none"
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -54%)',
                  pointerEvents: 'none',
                  opacity: 0.72,
                }}
              >
                <circle
                  className="kozmo-tarot-seal-ring"
                  cx="110"
                  cy="110"
                  r="92"
                  stroke="#d6b46c"
                  strokeWidth="1.2"
                />
                <circle
                  cx="110"
                  cy="110"
                  r="76"
                  stroke="rgba(234, 210, 156, 0.24)"
                  strokeWidth="0.9"
                  strokeDasharray="3 5"
                />
              </svg>

              {/* Masaya Süzülen Kapalı Kart(lar) */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: spread === 'three' ? '14px' : '0px',
                }}
              >
                {selectedCards.map((item, idx) => (
                  <div
                    key={idx}
                    className="kozmo-tarot-seal-card"
                    style={
                      {
                        width: spread === 'single' ? '104px' : '82px',
                        aspectRatio: '5 / 8',
                        animationDelay: `${idx * 130}ms`,
                        '--seal-tilt': spread === 'three' ? `${(idx - 1) * 10}deg` : '0deg',
                      } as React.CSSProperties
                    }
                  >
                    <div
                      className="kozmo-tarot-3d-back"
                      style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: '10px',
                        padding: '5px',
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <TarotBackArtwork compact />
                      <span
                        className="kozmo-tarot-seal-stamp"
                        style={{
                          position: 'absolute',
                          bottom: '7px',
                          backgroundColor: '#d6b46c',
                          color: '#09080d',
                          fontSize: '8.5px',
                          fontWeight: 800,
                          padding: '2px 7px',
                          borderRadius: '999px',
                          letterSpacing: '0.5px',
                        }}
                      >
                        {spread === 'three' ? POSITION_META_THREE[idx].roman : 'MÜHÜRLENDİ'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
                <div className="kozmo-serif" style={{ color: '#FFE699', fontSize: '16px', fontWeight: 500 }}>
                  {spread === 'three' ? 'Üç Kartın Mühürleniyor...' : 'Kartın Mühürleniyor...'}
                </div>
                <div style={{ color: '#9e99a8', fontSize: '11.5px', marginTop: '4px' }}>
                  {spread === 'three'
                    ? 'Geçmiş, Şimdi ve Gelecek sırası açılım masasına yerleştiriliyor'
                    : 'Kapalı kartın açılım masasına yerleştiriliyor'}
                </div>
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

                        {/* Gerçekçi 3D Kart */}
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

                  {(() => {
                    const aiReading = activeDetailSlot !== null ? cardReadings[activeDetailSlot] : undefined;
                    const mainText = aiReading?.main_reading || (activeDetailCard.reversed ? activeDetailCard.card.reversed : activeDetailCard.card.upright);
                    const loveText = aiReading?.love || activeDetailCard.card.love;
                    const pathText = aiReading?.path || activeDetailCard.card.path;
                    const actionText = aiReading?.action_advice || '';
                    const questionText = aiReading?.question || activeDetailCard.card.question;

                    return (
                      <>
                        <p style={{ margin: '0 0 12px 0', fontSize: '13.5px', color: '#f2efe9', lineHeight: 1.72, whiteSpace: 'pre-line' }}>
                          {mainText}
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
                            <div style={{ fontSize: '12.5px', color: '#cbd5e1', lineHeight: 1.58 }}>
                              {loveText}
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
                            <div style={{ fontSize: '12.5px', color: '#cbd5e1', lineHeight: 1.58 }}>
                              {pathText}
                            </div>
                          </div>
                        </div>

                        {actionText && (
                          <div
                            style={{
                              backgroundColor: 'rgba(214, 180, 108, 0.08)',
                              border: '1px solid rgba(214, 180, 108, 0.28)',
                              borderRadius: '9px',
                              padding: '10px 12px',
                              marginBottom: '10px',
                              fontSize: '12.5px',
                              color: '#e2e8f0',
                              lineHeight: 1.58,
                            }}
                          >
                            <div style={{ fontSize: '10px', color: '#FFE699', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '4px' }}>
                              Önümüzdeki 48 Saat İçin Somut Tavsiye
                            </div>
                            {actionText}
                          </div>
                        )}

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
                          {questionText}
                        </div>
                      </>
                    );
                  })()}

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
