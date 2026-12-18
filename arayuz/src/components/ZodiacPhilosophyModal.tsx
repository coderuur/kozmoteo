'use client';

import React, { useMemo, useState } from 'react';
import { playTone, playCosmicChime } from '../lib/audio';
import { ZodiacConstellation } from './ZodiacConstellation';

interface DailyZodiacReading {
  theme: string;
  insight: string;
  shadow: string;
  question: string;
}

interface ZodiacSignProfile {
  name: string;
  dates: string;
  element: string;
  philosopher: string;
  school: string;
  dailyReadings: DailyZodiacReading[];
}

const ZODIAC_PROFILES: ZodiacSignProfile[] = [
  {
    name: 'Koç',
    dates: '21 Mart – 19 Nisan',
    element: 'Ateş',
    philosopher: 'Friedrich Nietzsche',
    school: 'Yaşam İradesi ve Cesaret',
    dailyReadings: [
      {
        theme: 'İlk Adımın Gücü',
        insight: 'Bugün beklemek yerine küçük de olsa ilk hamleyi yapma enerjin yüksek. Başkalarının onayını aramadan kendi yönünü çizdiğinde zihnin hızla berraklaşacak.',
        shadow: 'Aceleyle verilen tepkiler, aslında senin yanında olan birini gereksiz yere uzaklaştırabilir.',
        question: 'Bugün ertelediğin hangi cesur adım, aslında düşündüğünden çok daha kolay?'
      },
      {
        theme: 'Sessiz İrade',
        insight: 'Gücünü her zaman yüksek sesle göstermek zorunda değilsin. Bugün sakin kalıp sadece eyleminle konuşmak seni çok daha etkili kılacak.',
        shadow: 'Sabırsızlık, olgunlaşmak üzere olan bir fikri erkenden bozabilir.',
        question: 'Hangi konuda hızlanmak yerine bir nefes durmak sana daha çok şey kazandırır?'
      },
      {
        theme: 'Özgün Yön',
        insight: 'Kalabalığın gittiği yol bugün sana dar gelebilir. Kendi doğrularına sadık kalmak, kısa vadede yalnız hissettirse de akşamına büyük bir iç huzuru getirecek.',
        shadow: 'Haklı olmak uğruna gereksiz bir güç savaşına girmek enerjini tüketebilir.',
        question: 'Şu an gerçekten istediğin için mi ilerliyorsun, yoksa sadece kazanmak için mi?'
      },
      {
        theme: 'Kıvılcım ve Odak',
        insight: 'Zihninde aynı anda birden fazla fikir parlıyor. Bugün hepsine yetişmek yerine tek bir kıvılcıma odaklanırsan somut bir sonuç alacaksın.',
        shadow: 'Aşırı dağılmak başlangıçtaki heyecanını hızla söndürebilir.',
        question: 'Bugün tek bir işe tüm dikkatini versen, o hangisi olurdu?'
      },
      {
        theme: 'Dürüst Yüzleşme',
        insight: 'İçinde tuttuğun bir düşünceyi bugün açık ama kırıcı olmadan dile getirmek ilişkilerinde yeni bir sayfa açabilir.',
        shadow: 'Duygunu saklayıp biriktirmek, beklenmedik bir anda sert çıkmana neden olabilir.',
        question: 'Söylemek isteyip de ertelediğin o net cümle hangisi?'
      },
      {
        theme: 'Yenilenme Ateşi',
        insight: 'Eski bir alışkanlığı bırakıp kendine yeni bir rutin kurmak için güçlü bir gün. Küçük bir değişiklik bile zihnindeki pası silecek.',
        shadow: 'Her şeyi bir günde kusursuz değiştirmeye çalışmak seni yorabilir.',
        question: 'Artık sana hizmet etmeyen hangi alışkanlığı bugün geride bırakabilirsin?'
      },
      {
        theme: 'Yol Açıcı Mizaç',
        insight: 'Çevrendekiler kararsız kalırken senin netliğin bir pusula gibi çalışacak. İçgüdüne güven ama karşındakini de dinlemeyi unutma.',
        shadow: 'Kendi hızını başkalarından beklemek hayal kırıklığı yaratabilir.',
        question: 'Bugün kime yol göstermek yerine sadece eşlik etmen gerekiyor?'
      }
    ]
  },
  {
    name: 'Boğa',
    dates: '20 Nisan – 20 Mayıs',
    element: 'Toprak',
    philosopher: 'Epiküros',
    school: 'Bahçe Felsefesi ve Sade Huzur',
    dailyReadings: [
      {
        theme: 'Sadeleşmenin Huzuru',
        insight: 'Bugün karmaşadan uzaklaşıp yalnızca gerçekten değerli olana tutunduğunda zihnin dinlenecek. Az ama öz olan, sana her zamankinden daha iyi gelecek.',
        shadow: 'Alışkanlıklarını değiştirmeme inadı, önüne gelen güzel bir fırsatı kaçırmana yol açabilir.',
        question: 'Hayatında seni gereksiz yere yoran ama sırf alıştığın için tuttuğun ne var?'
      },
      {
        theme: 'Somut Zemin',
        insight: 'Soyut kaygılar yerine elindeki gerçeklere baktığında durumun sandığından daha sağlam olduğunu göreceksin. Sabırlı adımların karşılığını almaya yakınsın.',
        shadow: 'Güvende kalma isteği, ufak ama gerekli bir riski ertelemene sebep olabilir.',
        question: 'Bugün somut olarak kontrol edebileceğin en küçük şey ne?'
      },
      {
        theme: 'Duyuların Bilgeliği',
        insight: 'Günün telaşı içinde iyi bir kahve, sakin bir yürüyüş ya da sevdiğin bir melodi zihnindeki düğümleri mantıktan daha hızlı çözecek.',
        shadow: 'Konfora fazla çekilmek, çözülmesi gereken bir konuşmayı geciktirebilir.',
        question: 'En son ne zaman hiçbir yere yetişmeden sadece anın tadını çıkardın?'
      },
      {
        theme: 'Köklü Sadakat',
        insight: 'Güvendiğin insanlarla kurduğun sessiz bağ bugün sana büyük güç verecek. Değer verdiğin kişilere küçük bir jest yapmak gününü güzelleştirebilir.',
        shadow: 'Aşırı sahiplenme duygusu, sevdiğin insanın alanını daraltabilir.',
        question: 'Kime duyduğun güveni bugün ona da hissettirebilirsin?'
      },
      {
        theme: 'Sabrın Meyvesi',
        insight: 'Uzun süredir emek verdiğin bir konuda bugün ufak ama umut verici bir işaret görebilirsin. Kendi ritminden şaşma.',
        shadow: 'Başkalarının hızlı sonuçlarıyla kendini kıyaslamak iç huzurunu bozabilir.',
        question: 'Kendi zamanlamanla barışık olduğunda hangi stresin kendiliğinden eriyor?'
      },
      {
        theme: 'İçsel Değer Ölçütü',
        insight: 'Bugün dışarıdan gelen gürültülü tavsiyeler yerine kendi sağduyuna yaslan. Neyin kalıcı, neyin geçici olduğunu sezgisel olarak ayırt edebiliyorsun.',
        shadow: 'İnatçılık ile kararlılık arasındaki ince çizgiyi kaçırmamaya dikkat et.',
        question: 'Bir fikre gerçekten doğru olduğu için mi, yoksa geri adım atmamak için mi tutunuyorsun?'
      },
      {
        theme: 'Dengeli Bırakış',
        insight: 'Kontrol edemediğin bir detayı bugün akışa bırakmak sana beklenmedik bir hafiflik getirecek. Esneklik, sağlamlığından hiçbir şey eksiltmez.',
        shadow: 'Değişimi tehdit gibi görmek omuzlarındaki yükü artırabilir.',
        question: 'Bugün neyi sıkı sıkıya tutmayı bırakırsan daha rahat nefes alırsın?'
      }
    ]
  },
  {
    name: 'İkizler',
    dates: '21 Mayıs – 20 Haziran',
    element: 'Hava',
    philosopher: 'Michel de Montaigne',
    school: 'Şüphe ve Çok Yönlü Merak',
    dailyReadings: [
      {
        theme: 'Merakın Işığı',
        insight: 'Bugün sıradan bir sohbet ya da rastgele okuduğun bir cümle zihninde yepyeni bir kapı açabilir. Sorular sormaktan çekinme; cevaplar seni şaşırtacak.',
        shadow: 'Aynı anda beş konuyu düşünmek, hiçbirini tam bitirememene yol açabilir.',
        question: 'Bugün zihninde dönüp duran sorulardan hangisi gerçekten cevaplanmayı hak ediyor?'
      },
      {
        theme: 'İki Yüzün Dengesi',
        insight: 'Bir olayın hem mantıklı hem duygusal tarafını aynı anda görebildiğin nadir bir berraklıktasın. Bu esneklik, çevrendeki bir gerilimi yumuşatabilir.',
        shadow: 'Her açıdan haklılık bulmak, net bir karar vermeni zorlaştırabilir.',
        question: 'Bugün "ikisi de olabilir" demek yerine hangi tarafta durmayı seçiyorsun?'
      },
      {
        theme: 'Kelimelerin Gücü',
        insight: 'Kendini ifade etme yeteneğin bugün çok keskin. Yazmak, anlatmak ya da uzun zamandır ertelediğin bir mesajı göndermek için harika bir gün.',
        shadow: 'Duyguları sadece zekice cümlelerle analiz etmek, onları gerçekten hissetmenin önüne geçebilir.',
        question: 'Düşünmek yerine sadece hissetmeye izin versen bugün içinde ne belirirdi?'
      },
      {
        theme: 'Taze Perspektif',
        insight: 'Tıkandığın bir meseleye bugün tamamen ters bir açıdan baktığında çözüm kendiliğinden görünecek. Zihnin kalıpların dışına çıkmaya hazır.',
        shadow: 'Sıkılganlık, tam sonuca yaklaşmış bir işi yarıda bırakmana sebep olabilir.',
        question: 'Biraz daha sabredersen hangi yarım kalmış konu seni mutlu edecek?'
      },
      {
        theme: 'Zihinsel Detoks',
        insight: 'Gün içinde gereksiz bilgi ve ekran kalabalığından biraz uzaklaşmak zihnini şaşırtıcı derecede keskinleştirecek. Sessizlik bugün en iyi arkadaşın.',
        shadow: 'Sürekli yeni bir uyaran aramak içsel yorgunluğunu gizleyebilir.',
        question: 'Bugün bir saatliğine dış dünyanın sesini kıssan, kendi iç sesin ne söyler?'
      },
      {
        theme: 'Oyuncu Bilgelik',
        insight: 'Hayatı biraz daha hafif ve meraklı bir gözle ele aldığında ciddiye aldığın bazı dertlerin aslında küçüldüğünü fark edeceksin.',
        shadow: 'Her şeyi şakaya vurmak, gerçekten kırıldığın bir noktayı örtbas edebilir.',
        question: 'Gülüp geçtiğin ama aslında içinde küçük bir iz bırakan o konu ne?'
      },
      {
        theme: 'Derinleşme Anı',
        insight: 'Bugün yüzeyde dolaşmak yerine ilgini çeken tek bir konunun köküne in. Derinleştiğinde aradığın o tatmin duygusunu yakalayacaksın.',
        shadow: 'Hızlı yargılara varmak, bir insanın saklı hikâyesini görmeni engelleyebilir.',
        question: 'Kimi ya da hangi fikri bugün biraz daha yakından tanımaya değer buluyorsun?'
      }
    ]
  },
  {
    name: 'Yengeç',
    dates: '21 Haziran – 22 Temmuz',
    element: 'Su',
    philosopher: 'Mevlana Celaleddin Rumi',
    school: 'Gönül Sezgisi ve Aidiyet',
    dailyReadings: [
      {
        theme: 'Kalbin Pusulası',
        insight: 'Bugün mantığın tereddüt ettiği bir yerde iç sezgilerin sana çok net bir işaret verecek. Bir insanın söylediklerinden çok hissettirdiklerine güven.',
        shadow: 'Geçmişteki bir kırgınlığı bugünkü insanlara yansıtmak yeni bağları gölgeleyebilir.',
        question: 'Şu an hissettiğin temkin, bugüne mi ait yoksa eski bir anıya mı?'
      },
      {
        theme: 'Şefkatli Sınır',
        insight: 'Başkalarını kollamak senin doğanda var ama bugün aynı özeni kendi kalbine de göstermen gerekiyor. "Hayır" demek sevgisizlik değil, öz saygıdır.',
        shadow: 'Herkesin yükünü sessizce sırtlanmak akşamına ağır bir yorgunluk getirebilir.',
        question: 'Bugün başkasının yerine taşıdığın hangi yükü nazikçe bırakabilirsin?'
      },
      {
        theme: 'Hafıza ve Şifa',
        insight: 'Eski bir hatıra ya da tanıdık bir his bugün kapını çalabilir. Ondan kaçmak yerine sana ne öğrettiğine bakarsan kalbin hafifleyecek.',
        shadow: 'Kabuğuna fazla çekilmek, seni anlamaya çalışan kişiyi dışarıda bırakabilir.',
        question: 'Geçmişten gelen hangi anı artık acı değil bilgelik olarak kalabilir?'
      },
      {
        theme: 'İçsel Yuva',
        insight: 'Huzuru dışarıdaki koşullarda aramak yerine kendi içinde kurduğunda günün ritmi bir anda yumuşayacak. Evin, güvende hissettiğin zihnindir.',
        shadow: 'Küçük bir ilgisizliği kişisel bir reddedilme gibi yorumlamaya yatkın olabilirsin.',
        question: 'Kendini güvende ve değerli hissetmek için bugün kendine nasıl bir alan açabilirsin?'
      },
      {
        theme: 'Sessiz Empati',
        insight: 'Çevrendeki birinin söyleyemediği bir derdi bugün kolayca fark edebilirsin. Çözüm üretmekten çok sadece samimiyetle dinlemek büyük etki yaratacak.',
        shadow: 'Başkasının hüznünü kendi duygunmuş gibi üstlenmemeye dikkat et.',
        question: 'Bugün kime sadece "yanındayım" hissi vermek ikinize de iyi gelir?'
      },
      {
        theme: 'Duygusal Cesaret',
        insight: 'Kırılmaktan korktuğun için sakladığın bir duyguyu bugün dürüstçe kabul etmek seni zayıflatmaz; tam tersine özgürleştirir.',
        shadow: 'Dolaylı imalar yerine açık konuşmayı seçmezsen yanlış anlaşılmalar büyüyebilir.',
        question: 'Açıkça ifade ettiğinde omzundan kalkacak o duygu hangisi?'
      },
      {
        theme: 'Akışla Barış',
        insight: 'Değişen şartlara direnmek yerine onları kalbinin esnekliğiyle karşıladığında yeni dönemin sana düşündüğünden daha iyi geldiğini göreceksin.',
        shadow: 'Tanıdık olanı sırf alışık olduğun için idealize etmek bugünü ıskalatabilir.',
        question: 'Bugünün sana getirdiği hangi küçük yeniliğe kapını aralayabilirsin?'
      }
    ]
  },
  {
    name: 'Aslan',
    dates: '23 Temmuz – 22 Ağustos',
    element: 'Ateş',
    philosopher: 'Aristoteles',
    school: 'Yüce Gönüllülük ve Erdem',
    dailyReadings: [
      {
        theme: 'Sıcak Cömertlik',
        insight: 'Bugün içten bir takdir ya da cömert bir yaklaşımınla çevrendeki havayı tamamen değiştirebilirsin. Gerçek büyüklük, başkalarının da parlamasına alan açmaktır.',
        shadow: 'Alkış veya onay beklentisi, yaptığın güzel şeyin saf tadını gölgeleyebilir.',
        question: 'Kimse bilmese de bugün sırf kendi onurun için neyi en güzel haliyle yapardın?'
      },
      {
        theme: 'Yaratıcı Kıvılcım',
        insight: 'İçinde üretme ve iz bırakma arzusu bugün canlı. Küçük de olsa kendi imzanı taşıyan bir işe vakit ayırmak sana büyük bir canlılık verecek.',
        shadow: 'Eleştiriyi kişisel saldırı gibi algılamak, işini geliştirecek değerli bir detayı kaçırtabilir.',
        question: 'Bugün hangi fikrine biraz daha cesurca sahip çıkabilirsin?'
      },
      {
        theme: 'Sessiz Öz Saygı',
        insight: 'Kendi değerini kanıtlamak için fazla çaba harcamana gerek yok. Bugün sakin ve kendinden emin duruşun her türlü açıklamadan daha ikna edici olacak.',
        shadow: 'Gurur, aslında özlediğin birine ilk adımı atmanı zorlaştırabilir.',
        question: 'Gururunu bir kenara bıraksan bugün kime içten bir selam verirdin?'
      },
      {
        theme: 'Kalpten Liderlik',
        insight: 'İnsanlar bugün senin enerjinden ve kararlılığından ilham alabilir. Yönetmekten çok ilham vererek ilerlediğinde herkes kendiliğinden yanında duracak.',
        shadow: 'Her detayın kendi istediğin gibi olmasını beklemek gereksiz gerginlik yaratabilir.',
        question: 'Bugün kontrolü biraz paylaşırsan kimin yeteneği parlayabilir?'
      },
      {
        theme: 'Erdemli Denge',
        insight: 'Aristoteles’in altın orta ilkesi bugün sana çok yakışıyor: ne geri planda kaybol ne de kendini yakacak kadar yüklen; tam kararında parılda.',
        shadow: 'Aşırı mükemmeliyetçi bir imaj kaygısı içindeki doğal neşeyi kısıtlayabilir.',
        question: 'Hiç rol yapmadan tamamen kendin olduğunda en çok hangi yanın parlıyor?'
      },
      {
        theme: 'Samimi Neşe',
        insight: 'Ciddi sorumlulukların arasında bugün kendine çocuksu bir keyif alanı açmak yaratıcılığını ve sabrını tazeleyecek.',
        shadow: 'Sürekli güçlü görünme ihtiyacı, dinlenmen gereken anı geciktirebilir.',
        question: 'Bugün sadece sana iyi geldiği için neye yarım saat ayırabilirsin?'
      },
      {
        theme: 'Büyük İdeal',
        insight: 'Gündelik küçük sürtüşmelerin üstüne çıkıp büyük hedefine baktığında, seni rahatsız eden bazı ayrıntıların ne kadar önemsiz kaldığını göreceksin.',
        shadow: 'Büyük tabloya bakarken yanındaki insanın küçük ihtiyacını gözden kaçırma.',
        question: 'Bir yıl sonra baktığında bugün neyi dert ettiğine gülüp geçeceksin?'
      }
    ]
  },
  {
    name: 'Başak',
    dates: '23 Ağustos – 22 Eylül',
    element: 'Toprak',
    philosopher: 'René Descartes',
    school: 'Yöntemli Analiz ve Berraklık',
    dailyReadings: [
      {
        theme: 'Zihinsel Berraklık',
        insight: 'Karmaşık görünen bir meseleyi bugün küçük parçalara ayırdığında çözümün ne kadar yalın olduğunu fark edeceksin. Netlik senin en büyük süper gücün.',
        shadow: 'Küçük bir kusura takılıp kalmak, genel olarak çok iyi giden bir işi değersizleştirebilir.',
        question: 'Bugün "kusursuz" olmasa da "yeterince iyi" deyip ilerleyebileceğin şey ne?'
      },
      {
        theme: 'İnce İşçilik',
        insight: 'Başkalarının gözden kaçırdığı ufak bir ayrıntıyı bugün fark edip büyük bir hatayı önleyebilirsin. Dikkatli gözün sana güven kazandıracak.',
        shadow: 'Kendine karşı aşırı eleştirel iç sesin bugün gereksiz yere sertleşebilir.',
        question: 'En yakın arkadaşına göstereceğin anlayışı bugün kendine de gösteriyor musun?'
      },
      {
        theme: 'Düzen ve Ferahlık',
        insight: 'Çalışma alanını, planını ya da zihnindeki yapılacaklar listesini sadeleştirmek bugün omuzlarından büyük bir yük kaldıracak.',
        shadow: 'Her şeyi kontrol listesine sığdırmaya çalışmak hayatın spontane güzelliklerini kaçırtabilir.',
        question: 'Bugün planının dışına çıkan küçük bir sürprize izin versen ne olur?'
      },
      {
        theme: 'Sağlıklı Şüphe',
        insight: 'Descartes gibi yüzeyde söyleneni hemen kabul etmek yerine nazikçe aslını araştırmak bugün seni yanlış bir adımdan koruyacak.',
        shadow: 'Fazla analiz etmek, aslında kalbinin çoktan bildiği bir kararı geciktirebilir.',
        question: 'Daha fazla bilgiye mi ihtiyacın var, yoksa bildiğinle adım atmaya mı?'
      },
      {
        theme: 'Faydalı Eylem',
        insight: 'Bugün somut bir işe el atmak ya da birinin pratik bir sorununu çözmek sana uzun düşüncelerden çok daha fazla huzur verecek.',
        shadow: 'Başkalarının eksiklerini düzeltmeye çalışırken kendi yorgunluğunu unutma.',
        question: 'Bugün kendin için yapabileceğin en pratik iyilik ne?'
      },
      {
        theme: 'Sessiz Ritim',
        insight: 'Bedeninin ve zihninin verdiği ufak sinyalleri bugün ciddiye al. Düzenli bir mola ve sakin bir tempo verimliliğini ikiye katlayacak.',
        shadow: 'Dinlenmeyi zaman kaybı gibi görmek uzun vadede enerjini tüketebilir.',
        question: 'Zihnini gerçekten dinlendiren şey ne — ve buna en son ne zaman yer açtın?'
      },
      {
        theme: 'Anlamlı Sadelik',
        insight: 'Gereksiz detayları elediğinde geriye kalan öz, bugün seni hem daha özgür hem daha kararlı hissettirecek.',
        shadow: 'Endişeyi "tedbir" sanarak zihninde kötü senaryolar kurmamaya dikkat et.',
        question: 'Korktuğun ihtimal yerine, işlerin yolunda gitme ihtimaline odaklansan günün nasıl değişir?'
      }
    ]
  },
  {
    name: 'Terazi',
    dates: '23 Eylül – 22 Ekim',
    element: 'Hava',
    philosopher: 'Konfüçyüs',
    school: 'Harmoni ve Adil Denge',
    dailyReadings: [
      {
        theme: 'Zarif Denge',
        insight: 'Bugün iki farklı görüş arasında köprü kurabilen tek kişi sen olabilirsin. Sakin ve adil üslubun, gergin bir ortamı kolayca yumuşatacak.',
        shadow: 'Herkesi memnun etme çabası, kendi gerçek isteğini geri plana itebilir.',
        question: 'Bugün kimseyi kırmamak uğruna kendinden hangi tavizi vermemelisin?'
      },
      {
        theme: 'Net Karar',
        insight: 'Uzun süredir terazide tarttığın bir konuda bugün içsel bir netlik doğuyor. Mükemmel seçenek yoktur; seçtiğin yolu güzelleştirmek senin elinde.',
        shadow: 'Kararsızlığı uzatmak, aslında pasif bir karar vermeye dönüşebilir.',
        question: 'Bugün tek bir küçük karar alıp onu tereddütsüz uygularsan ne hafifler?'
      },
      {
        theme: 'Estetik Nefes',
        insight: 'Güzel bir mekân, uyumlu bir müzik ya da özenli bir sohbet bugün ruhunu hızla dengeleyecek. Güzelliğe ayırdığın zaman lüks değil, zihinsel şifadır.',
        shadow: 'Yüzeydeki uyum bozulmasın diye alttaki gerçek sorunu konuşmaktan kaçınma.',
        question: 'Sahte bir barış mı, yoksa dürüst ama kısa süreli bir yüzleşme mi daha sağlıklı?'
      },
      {
        theme: 'Karşılıklı Adalet',
        insight: 'İlişkilerinde verdiğin emekle gördüğün değer arasındaki dengeyi bugün daha berrak göreceksin. Adil olmak, kendine karşı da adil olmayı içerir.',
        shadow: 'Başkasının beklentisini kendi ihtiyacından hep önde tutmak içten içe kırgınlık biriktirir.',
        question: 'Hangi ilişkinde dengeyi yeniden kurmak için açık bir cümleye ihtiyaç var?'
      },
      {
        theme: 'Sakin Diplomasi',
        insight: 'Sert tartışmalar yerine zarif ama kararlı bir duruş bugün sana çok daha fazla kapı açacak. Tatlı dilin arkasındaki net iradeni hissettir.',
        shadow: 'Çatışmadan kaçarken kendi sınırlarının aşılmasına göz yumma.',
        question: 'Nazik kalırken aynı zamanda nasıl "burası benim sınırım" diyebilirsin?'
      },
      {
        theme: 'Ortak Akıl',
        insight: 'Güvendiğin biriyle fikir alışverişi yapmak bugün tek başına göremediğin bir açıyı aydınlatacak. Paylaşılan düşünce çoğalır.',
        shadow: 'Çok fazla kişiye danışmak kendi iç sesini bastırabilir.',
        question: 'Herkesin fikrini dinledikten sonra senin kalbin hangisine daha yakın?'
      },
      {
        theme: 'İçsel Harmoni',
        insight: 'Dış dünyayı dengelemeye çalışmadan önce kendi nefesini ve hızını dengelediğinde, günün geri kalanı kendiliğinden düzene girecek.',
        shadow: 'Başkalarının ruh haline fazla uyumlanmak kendi merkezini kaybettirebilir.',
        question: 'Bugün yalnızca kendi ritminde kalsan günün nasıl akardı?'
      }
    ]
  },
  {
    name: 'Akrep',
    dates: '23 Ekim – 21 Kasım',
    element: 'Su',
    philosopher: 'Arthur Schopenhauer',
    school: 'Derinlik Psikolojisi ve Yüzleşme',
    dailyReadings: [
      {
        theme: 'Maskelerin Ardını Görmek',
        insight: 'Bugün söylenen kelimelerden çok satır aralarındaki gerçek niyeti sezme gücün çok keskin. Yüzeydeki gürültüye kanmadan öze ulaşabilirsin.',
        shadow: 'Aşırı şüphecilik, aslında tamamen samimi olan bir davranışı bile yanlış okutabilir.',
        question: 'Şu an gördüğün şey gerçekten bir tehlike mi, yoksa eski bir savunma refleksin mi?'
      },
      {
        theme: 'Sessiz Dönüşüm',
        insight: 'İçinde uzun süredir olgunlaşan bir farkındalık bugün sessizce şekil buluyor. Eski bir kabuğu bırakıp daha sahici bir hale geçmeye hazırsın.',
        shadow: 'Kontrolü bırakma korkusu, iyileşme sürecini gereksiz yere uzatabilir.',
        question: 'Artık geride bırakırsan seni güçlendirecek olan o eski yük hangisi?'
      },
      {
        theme: 'Derin Odak',
        insight: 'Yüzeysel işler yerine tüm dikkatini isteyen derin bir konuya daldığında bugün olağanüstü bir verim ve tatmin yakalayacaksın.',
        shadow: 'Tek bir düşünceye saplanıp kalmak günün diğer güzelliklerini görünmez kılabilir.',
        question: 'Bu yoğun enerjini yıpratıcı bir kaygıya mı, yoksa üretken bir hedefe mi yönlendiriyorsun?'
      },
      {
        theme: 'Sahici Bağ',
        insight: 'Bugün kalabalık ama boş sohbetler yerine tek bir kişiyle kuracağın dürüst ve derin bir konuşma ruhuna çok iyi gelecek.',
        shadow: 'Kendini korumak için duvarlarını fazla yükseltmek, seni gerçekten anlamak isteyenleri yorabilir.',
        question: 'Güvendiğin birine bugün zırhını biraz indirsen ne değişir?'
      },
      {
        theme: 'Gölgeyle Barış',
        insight: 'Zorlayıcı bir duyguyu bastırmak yerine adını koyup onunla dürüstçe yüzleştiğinde üzerindeki ağırlığın hızla dağıldığını göreceksin.',
        shadow: 'Kırgınlığı sessizce biriktirmek, küçük bir olayda büyük bir fırtınaya dönüşebilir.',
        question: 'İçinde tuttuğun ama artık affedip özgürleşebileceğin hangi duygu var?'
      },
      {
        theme: 'Sezgisel Cesaret',
        insight: 'Herkesin görmezden geldiği bir gerçeği bugün sakinlikle kabul edebilmen seni bir adım öne taşıyacak. Gerçekle barışmak en büyük güçtür.',
        shadow: 'Ya hep ya hiç yaklaşımı, aradaki yumuşak ve yapıcı çözümleri görünmez kılabilir.',
        question: 'Bugün siyah ile beyaz arasında hangi gri tonu kabul etmek sana huzur verir?'
      },
      {
        theme: 'Küllerinden Tazelenme',
        insight: 'Seni yoran bir dönemin sonunda bugün içten gelen sessiz bir diriliş enerjisi hissedebilirsin. Kendi dayanıklılığına güven.',
        shadow: 'Geçmişteki bir mücadeleyi bitmiş olsa bile zihninde yeniden yaşamaya devam etme.',
        question: 'Artık savaşmayı bırakıp huzuru seçebileceğin alan hangisi?'
      }
    ]
  },
  {
    name: 'Yay',
    dates: '22 Kasım – 21 Aralık',
    element: 'Ateş',
    philosopher: 'Carl Sagan',
    school: 'Kozmik Ufuk ve Bilgelik Arayışı',
    dailyReadings: [
      {
        theme: 'Geniş Ufuk',
        insight: 'Bugün küçük günlük takıntılardan başını kaldırıp büyük resme baktığında zihnin ferahlayacak. Yeni bir fikir, kitap ya da kültür sana taze bir nefes verecek.',
        shadow: 'Uzağı hayal ederken hemen önündeki küçük sorumluluğu ihmal edebilirsin.',
        question: 'Bugün merakını en çok hangi yeni konu ya da deneyim gıdıklıyor?'
      },
      {
        theme: 'Özgür İfade',
        insight: 'Düşüncelerini açık yüreklilikle ve coşkuyla paylaşmak bugün çevrendekilere de umut verecek. Samimiyetin en büyük çekim gücün.',
        shadow: 'Dobra olmak adına söylenmiş fazla keskin bir söz, istemeden bir kalbi incitebilir.',
        question: 'Doğruyu hem dürüst hem de incitmeden nasıl söyleyebilirsin?'
      },
      {
        theme: 'Yolun Kendisi',
        insight: 'Sadece varış noktasına odaklanmak yerine bugünün sana öğrettiği küçük sürprizleri fark ettiğinde yolculuk çok daha keyifli hale gelecek.',
        shadow: 'Sıkıldığın anda yön değiştirme dürtüsü, meyvesini vermek üzere olan bir emeği yarım bırakabilir.',
        question: 'Hangi konuda biraz daha kalmak sana beklediğinden daha fazla özgürlük getirir?'
      },
      {
        theme: 'Felsefi İyimserlik',
        insight: 'Zor görünen bir durumun içindeki öğretici tarafı bugün herkesten önce sen fark edebilirsin. Umut, saflık değil; geniş bir bakış açısıdır.',
        shadow: 'Gerçekçi bir detayı görmezden gelip fazla iyimser sözler vermemeye dikkat et.',
        question: 'Bugün seni zorlayan durum, sana hangi yeni beceriyi öğretmeye çalışıyor?'
      },
      {
        theme: 'Kozmik Merak',
        insight: 'Carl Sagan’ın gökyüzüne baktığı gibi bugün sen de bildiğini sandığın bir şeye ilk kez görüyormuş gibi bak. Hayret duygusu zihnini gençleştirir.',
        shadow: 'Her şeyi bildiğini varsaymak, yeni bir bakış açısının kapısını kapatabilir.',
        question: 'Bugün hangi konuda "belki de yanılıyorumdur" demek ufkunu açar?'
      },
      {
        theme: 'Hareket ve Tazelik',
        insight: 'Alıştığın rotayı biraz değiştirmek, farklı bir sokaktan yürümek ya da yeni biriyle sohbet etmek bugün zihnindeki durgunluğu anında dağıtacak.',
        shadow: 'Dışarıda sürekli yenilik ararken kendi içindeki sessiz ihtiyacı atlama.',
        question: 'Bugün rutinine ekleyeceğin hangi küçük değişiklik gününe renk katar?'
      },
      {
        theme: 'Anlam Arayışı',
        insight: 'Yaptığın işin "neden"ini hatırladığında motivasyonun kendiliğinden geri dönecek. Senin yakıtın zorunluluk değil, anlamdır.',
        shadow: 'Büyük anlamlar ararken bugünün sade mutluluklarını küçümseme.',
        question: 'Bugün seni gerçekten heyecanlandıran en küçük anlam kıvılcımı ne?'
      }
    ]
  },
  {
    name: 'Oğlak',
    dates: '22 Aralık – 19 Ocak',
    element: 'Toprak',
    philosopher: 'Marcus Aurelius',
    school: 'Stoacı İrade ve Sorumluluk',
    dailyReadings: [
      {
        theme: 'Stoacı Sükûnet',
        insight: 'Bugün dışarıdaki telaş ne olursa olsun kendi iç düzenini koruyabildiğinde her işin sırayla çözüldüğünü göreceksin. Kontrol edemediğine değil, duruşuna odaklan.',
        shadow: 'Her sorumluluğu tek başına sırtlanmak, yardım isteyebileceğin insanları senden uzaklaştırabilir.',
        question: 'Bugün kontrol edemediğin hangi detayı bırakıp sadece kendi adımına odaklanabilirsin?'
      },
      {
        theme: 'Uzun Vadeli İnşa',
        insight: 'Küçük ama disiplinli adımlar bugün görünmez gibi dursa da sağlam bir temel örüyor. Zamana güvenen her zaman kazanır.',
        shadow: 'Sürekli gelecekteki hedefe bakmak, bugüne kadar başardıklarını takdir etmeni engelleyebilir.',
        question: 'Son zamanlarda sessizce başardığın ama kendine hiç teşekkür etmediğin ne var?'
      },
      {
        theme: 'İçsel Yumuşaklık',
        insight: 'Güçlü olmak her zaman sert durmak demek değildir. Bugün sevdiğin birine karşı biraz daha yumuşak ve açık olmak ilişkine derinlik katacak.',
        shadow: 'Duygularını hep görevlerin arkasına saklamak yakınlarında mesafe hissi doğurabilir.',
        question: 'Bugün zırhını kısa bir anlığına bırakıp kime içten bir his paylaşabilirsin?'
      },
      {
        theme: 'Net Öncelik',
        insight: 'Yapılacaklar listendeki en önemli tek işe sabah odaklandığında günün geri kalanında şaşırtıcı bir ferahlık hissedeceksin.',
        shadow: 'Mükemmel zamanı beklemek yerine eldeki imkânla başlamak bugün daha değerli.',
        question: 'Bugün bitirdiğinde sana en büyük rahatlamayı verecek tek görev hangisi?'
      },
      {
        theme: 'Onurlu Sınır',
        insight: 'Sözünün ağırlığı bugün fark edilecek. Yapamayacağın bir şeye baştan netçe "hayır" demek, sonradan yorulmaktan çok daha saygı uyandırır.',
        shadow: 'Aşırı ciddiyet, günün içinde nefes alabileceğin küçük neşe anlarını kapatmasın.',
        question: 'Bugün kendi zamanını korumak için hangi gereksiz yükü nazikçe reddedebilirsin?'
      },
      {
        theme: 'Sabırlı Bilgelik',
        insight: 'Zor bir konuyu aceleyle çözmeye çalışmak yerine bir gece dinlendirip berrak kafayla bakmak bugün sana en doğru kararı verdirecek.',
        shadow: 'Kendine koyduğun yüksek standartlar bazen gereksiz bir suçluluk duygusu yaratabilir.',
        question: 'Bugün kendine karşı biraz daha adil ve şefkatli olsan ne söylerdin?'
      },
      {
        theme: 'Kendi Dağın',
        insight: 'Başkalarının yarışına girmek yerine kendi tırmandığın dağa odaklandığında zihnindeki kıyaslama gürültüsü tamamen susacak.',
        shadow: 'Sadece sonuçlara göre değer ölçmek, yol boyu kurduğun insani bağları gölgeleyebilir.',
        question: 'Hedefe ulaştığında yanında kimlerin olmasını istiyorsun — bugün onlara vakit ayırdın mı?'
      }
    ]
  },
  {
    name: 'Kova',
    dates: '20 Ocak – 18 Şubat',
    element: 'Hava',
    philosopher: 'Baruch Spinoza',
    school: 'Özgür Akıl ve Evrensel Bakış',
    dailyReadings: [
      {
        theme: 'Özgün Bakış',
        insight: 'Bugün herkesin alışkanlıkla kabul ettiği bir konuda senin farklı bakış açın yeni bir çözüm doğurabilir. Alışılmışın dışında düşünmekten çekinme.',
        shadow: 'Sırf farklı olmak için inatlaşmak, aslında işine yarayacak sade bir fikri reddettirmesin.',
        question: 'Bugün hangi eski kuralı sorguladığında daha özgür bir yol açılıyor?'
      },
      {
        theme: 'Zihin ve Kalp Dengesi',
        insight: 'Olayları yukarıdan, soğukkanlı bir berraklıkla görebiliyorsun. Bu objektifliğine biraz da sıcak empati kattığında bugün çok güçlü bağlar kuracaksın.',
        shadow: 'Duygulardan fazla soyutlanmak, karşındakine mesafeli veya umursamaz görünebilir.',
        question: 'Bugün birini sadece anlamakla kalmayıp ona sıcaklığını da nasıl gösterebilirsin?'
      },
      {
        theme: 'Gelecek Tasarımı',
        insight: 'Zihninde geleceğe dair ilginç bir fikir şekilleniyor. Bunu hemen unutmadan birkaç satır not almak ileride büyük bir projenin tohumu olabilir.',
        shadow: 'Sürekli gelecekte yaşamak, bugünün küçük ve gerçek anlarını ıskalamana yol açabilir.',
        question: 'Hayal ettiğin o gelecek için bugün atabileceğin en ufak somut adım ne?'
      },
      {
        theme: 'Ortak İnsanlık',
        insight: 'Kendi derdinin dışına çıkıp daha geniş bir topluluğa ya da bir dostuna fayda dokundurduğunda içinin şaşırtıcı biçimde ferahladığını hissedeceksin.',
        shadow: 'Bütün dünyayı kurtarmayı düşünürken kendi yakın çevrendeki ufak ihtiyacı gözden kaçırma.',
        question: 'Bugün kimin hayatını küçük bir fikir ya da destekle kolaylaştırabilirsin?'
      },
      {
        theme: 'Bağımsız Alan',
        insight: 'Bugün kendine ait sessiz bir düşünme zamanı ayırmak yaratıcılığını ve sabrını yenileyecek. Kendi alanını korumak ilişkilerini de sağlıklı tutar.',
        shadow: 'Bağımsızlık ihtiyacın, seni seven birinin yakınlaşma çabasını baskı gibi algılatabilir.',
        question: 'Hem özgür kalıp hem de sevdiğin insanla yakın olmanın dengeli yolu ne?'
      },
      {
        theme: 'Spinoza Berraklığı',
        insight: 'Öfke ya da hayal kırıklığı yaratan bir durumu nedenleriyle sakinçe anladığında, o duygunun senin üzerindeki gücünün eridiğini göreceksin.',
        shadow: 'Her duyguyu mantığa indirgemek, bazen sadece yaşanıp geçmesi gereken bir hissi erteleyebilir.',
        question: 'Bugün yargılamak yerine sadece anlamaya çalışsan hangi gerginlik çözülür?'
      },
      {
        theme: 'Beklenmedik İlham',
        insight: 'İki alakasız konuyu birleştirip yaratıcı bir fikir bulabileceğin parlak bir gün. Zihninin serbest çağrışımlarına izin ver.',
        shadow: 'Fikir aşamasında kalıp uygulamayı sürekli yarına bırakmamaya özen göster.',
        question: 'Aklındaki en özgün fikri bugün küçük bir denemeye nasıl dönüştürebilirsin?'
      }
    ]
  },
  {
    name: 'Balık',
    dates: '19 Şubat – 20 Mart',
    element: 'Su',
    philosopher: 'Laozi',
    school: 'Mistik Akış ve Bütünlük',
    dailyReadings: [
      {
        theme: 'Akışla Uyum',
        insight: 'Bugün zorlamak yerine su gibi engelin etrafından dolandığında işlerin çok daha zahmetsiz açıldığını göreceksin. Yumuşaklık bazen en güçlü dirençtir.',
        shadow: 'Belirsizlik içinde fazla sürüklenmek, net bir sınır çizmeni geciktirebilir.',
        question: 'Bugün zorlamayı bırakıp akışa güvensen hangi mesele kendiliğinden yumuşar?'
      },
      {
        theme: 'Sezgi ve Rüya Dili',
        insight: 'Hayal gücün ve iç sezgilerin bugün çok berrak. Aklına düşen bir imge, müzik ya da küçük bir tesadüf sana önemli bir içsel mesaj taşıyabilir.',
        shadow: 'Gerçekten kaçıp hayal dünyasına fazla çekilmek, çözülmesi gereken pratik bir işi büyütebilir.',
        question: 'Bugün sezgini somut bir adıma dönüştürmek için ne yapabilirsin?'
      },
      {
        theme: 'Şefkatli Koruma',
        insight: 'Kalbinin inceliği ve empatin bugün birine gerçekten şifa olacak. Ancak kendi enerjini korumayı da unutma; sen dolmadan başkasına akamazsın.',
        shadow: 'Başkasının üzüntüsünü kendi sorumluluğun gibi taşımak seni hızla yorabilir.',
        question: 'Bugün hangi duygu sana ait, hangisi çevrenden bulaşmış bir ağırlık?'
      },
      {
        theme: 'Sanat ve Sessizlik',
        insight: 'Bir melodi, kısa bir yazı ya da gökyüzünü birkaç dakika sessizce izlemek bugün zihnindeki bütün dağınıklığı toplayacak.',
        shadow: 'Kendi ihtiyacını dile getirmeyip karşındakinin sezmesini beklemek kırgınlık yaratabilir.',
        question: 'İçinden geçenleri bugün açık ve sade iki cümleyle kime söyleyebilirsin?'
      },
      {
        theme: 'Bütünlük Hissi',
        insight: 'Yalnız hissettiğin bir anda bile doğayla, sanatla ya da eski bir hatırayla kurduğun bağ sana büyük bir aidiyet hissettirecek.',
        shadow: 'İnsanları oldukları gibi değil, olmalarını istediğin gibi görmek hayal kırıklığına yol açabilir.',
        question: 'Bugün birini hayalindeki haliyle değil, gerçek haliyle sevgiyle görebilir misin?'
      },
      {
        theme: 'Hafifleyen Yük',
        insight: 'Laozi’nin dediği gibi, bırakmayı bildiğinde yer açılır. Bugün eski bir pişmanlığı affettiğinde kalbinde yeni bir huzur filizlenecek.',
        shadow: 'Kendi sınırlarını belirsiz bırakmak, istemediğin sözler vermene neden olabilir.',
        question: 'Bugün affedip serbest bırakırsan kalbinde neye yer açılacak?'
      },
      {
        theme: 'İnce Farkındalık',
        insight: 'Başkalarının hızlıca geçip gittiği küçük bir güzelliği bugün fark etmek gününe bambaşka bir anlam katacak. Hassasiyetin bir zayıflık değil, derinliktir.',
        shadow: 'Aşırı alınganlık, sıradan bir yorgunluğu kişisel bir soğukluk gibi yorumlatabilir.',
        question: 'Bugün günün içinde seni sessizce gülümseten o küçük ayrıntı ne?'
      }
    ]
  }
];

function getTodayKey(): { dateKey: string; displayDate: string; daySeed: number } {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const dateKey = `${y}-${m}-${d}`;
  const displayDate = now.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  // Gün bazlı deterministik tam sayı (her gece 00:00'da artar)
  const daySeed = Math.floor(new Date(y, now.getMonth(), now.getDate()).getTime() / 86400000);
  return { dateKey, displayDate, daySeed };
}

function getDailyReadingForSign(sign: ZodiacSignProfile, daySeed: number): DailyZodiacReading {
  let signOffset = 0;
  for (let i = 0; i < sign.name.length; i++) {
    signOffset = (signOffset * 31 + sign.name.charCodeAt(i)) % 997;
  }
  const idx = Math.abs(daySeed + signOffset) % sign.dailyReadings.length;
  return sign.dailyReadings[idx];
}

interface RisingSignProfile {
  name: string;
  ruler: string;
  element: string;
  firstImpression: string;
  socialMask: string;
  strength: string;
  watchOut: string;
  philosophicalNote: string;
}

const RISING_SIGN_PROFILES: RisingSignProfile[] = [
  {
    name: 'Koç',
    ruler: 'Mars',
    element: 'Ateş',
    firstImpression: 'İçeri girdiğin anda enerjin hissedilir; doğrudan, canlı ve tereddütsüz bir duruş sergilersin.',
    socialMask: 'İnsanlar seni ilk bakışta cesur, öncü ve kolay kolay geri adım atmayan biri olarak tanır.',
    strength: 'Kriz anlarında hızla karar alıp harekete geçebilmen ve samimi, maskesiz tavrın.',
    watchOut: 'İlk tepkini biraz yavaşlatırsan, dinlemeden verdiğin keskin yanıtların önüne geçersin.',
    philosophicalNote: 'Hayata yaklaşımın eylem odaklıdır; anlamı masada düşünerek değil, yola çıkarak kurarsın.'
  },
  {
    name: 'Boğa',
    ruler: 'Venüs',
    element: 'Toprak',
    firstImpression: 'Sakin, güven veren ve acele etmeyen bir aura yayarsın; çevrendekiler yanında rahatlar.',
    socialMask: 'İnsanlar seni dengeli, zevkli, sözünün eri ve ayağı yere sağlam basan biri olarak görür.',
    strength: 'Fırtınanın ortasında bile soğukkanlı kalabilmen ve yarım bıraktığın işlerin azlığı.',
    watchOut: 'Yeni durumlara alışmak için fazla direndiğinde sana iyi gelecek fırsatları geciktirebilirsin.',
    philosophicalNote: 'Güzel olanı ve kalıcı olanı sezgisel olarak ayırt edersin; huzur senin için felsefi bir ölçüdür.'
  },
  {
    name: 'İkizler',
    ruler: 'Merkür',
    element: 'Hava',
    firstImpression: 'Meraklı bakışların, hızlı zekân ve kolay sohbet başlatan sıcak tavrınla hemen dikkat çekersin.',
    socialMask: 'İnsanlar seni genç ruhlu, bilgili, esprili ve her ortama çabuk uyum sağlayan biri olarak okur.',
    strength: 'Farklı dünyalar arasında köprü kurabilmen ve karmaşık konuları sade dille anlatabilmen.',
    watchOut: 'Aynı anda çok fazla şeye ilgi duymak, dışarıdan kararsız veya dağınık görünmene yol açabilir.',
    philosophicalNote: 'Hayatı bitmeyen bir soru-cevap sohbeti gibi yaşarsın; merakın söndüğü yerde daralırsın.'
  },
  {
    name: 'Yengeç',
    ruler: 'Ay',
    element: 'Su',
    firstImpression: 'Yumuşak, incelikli ve karşısındakinin halini hemen fark eden koruyucu bir izlenim bırakırsın.',
    socialMask: 'İlk tanışmada biraz temkinli olsan da güvendiğin anda son derece içten ve sahiplenici olursun.',
    strength: 'İnsanların söylemediklerini bile sezmen ve bulunduğun ortama sıcaklık katman.',
    watchOut: 'Kırılma ihtimaline karşı kabuğuna çekildiğinde, dışarıdan soğuk veya mesafeli algılanabilirsin.',
    philosophicalNote: 'Aidiyet ve duygusal samimiyet senin pusulandır; kalbinin ısınmadığı bir fikre kolay bağlanmazsın.'
  },
  {
    name: 'Aslan',
    ruler: 'Güneş',
    element: 'Ateş',
    firstImpression: 'Doğal bir özgüven, sıcak bir tebessüm ve fark edilmemesi zor bir sahne ışığı taşırsın.',
    socialMask: 'İnsanlar seni cömert, gururlu, lider ruhlu ve sözü dinlenen karizmatik biri olarak tanır.',
    strength: 'Çevrendekilere moral ve cesaret vermen, kendi çizgini net bir şekilde ortaya koyman.',
    watchOut: 'Her zaman güçlü ve kusursuz görünme baskısı, yorulduğun anlarda yardım istemeni zorlaştırabilir.',
    philosophicalNote: 'Yaşamı yalnızca geçip gidilecek bir süre değil, iz bırakılacak yaratıcı bir sahne olarak görürsün.'
  },
  {
    name: 'Başak',
    ruler: 'Merkür',
    element: 'Toprak',
    firstImpression: 'Özenli, gözlemci, sade ve detayları kaçırmayan zarif bir ciddiyetin vardır.',
    socialMask: 'İnsanlar seni güvenilir, aklı başında, düzenli ve zor işlerin altından kalkan biri olarak görür.',
    strength: 'Karmaşayı hızla sadeleştirmen ve başkalarının atladığı ince ayrıntıları yakalaman.',
    watchOut: 'Kendini fazla sorguladığında, aslında çok iyi yaptığın işlerin tadını çıkarmayı unutabilirsin.',
    philosophicalNote: 'Anlam senin için büyük sözlerde değil, gündelik hayattaki dürüst emek ve inceliktedir.'
  },
  {
    name: 'Terazi',
    ruler: 'Venüs',
    element: 'Hava',
    firstImpression: 'Kibar, uyumlu, estetik algısı güçlü ve karşısındakini dinleyen davetkâr bir duruşun vardır.',
    socialMask: 'İnsanlar seni zarif, adil, diplomatik ve sohbeti keyifli biri olarak hatırlar.',
    strength: 'Gergin ortamlarda denge kurabilmen ve her olayın iki tarafını da görebilmen.',
    watchOut: 'Kimseyi üzmemek için kendi fikrini ertelediğinde zamanla içsel yorgunluk hissedebilirsin.',
    philosophicalNote: 'Adalet ve estetik senin için aynı şeyin iki yüzüdür; ölçüsüzlük ve kabalık seni hızla yorar.'
  },
  {
    name: 'Akrep',
    ruler: 'Plüton / Mars',
    element: 'Su',
    firstImpression: 'Az konuşsan bile yoğun bakışların ve derin, gizemli enerjinle ortamda ağırlık oluşturursun.',
    socialMask: 'İnsanlar seni güçlü iradeli, kolay çözülemeyen, sezgileri keskin ve ciddi biri olarak görür.',
    strength: 'Yüzeydeki gösterişe kanmaman, zor dönemlerde küllerinden yeniden doğabilmen.',
    watchOut: 'Her şeyi kontrol altında tutma refleksi, sana gerçekten yaklaşmak isteyen insanları yorabilir.',
    philosophicalNote: 'Yarım gerçeklerle yetinmezsin; bir şeyin özünü ve karanlık yüzünü görmeden rahat etmezsin.'
  },
  {
    name: 'Yay',
    ruler: 'Jüpiter',
    element: 'Ateş',
    firstImpression: 'Açık sözlü, neşeli, ufku geniş ve insanlara ferahlık veren özgür bir havan vardır.',
    socialMask: 'İnsanlar seni iyimser, maceracı, felsefi sohbetlere açık ve dobra biri olarak tanır.',
    strength: 'En zorlu günlerde bile büyük resmi görüp umudunu koruyabilmen.',
    watchOut: 'Dobra sözlerin bazen karşındakinin hassasiyetine hızla dokunabilir; biraz yumuşatma iyi gelir.',
    philosophicalNote: 'Özgürlük ve anlam arayışı senin nefesindir; sınırları dar kalıplar içinde uzun süre kalamazsın.'
  },
  {
    name: 'Oğlak',
    ruler: 'Satürn',
    element: 'Toprak',
    firstImpression: 'Yaşından olgun, ağırbaşlı, net sınırları olan ve ciddiye alınan bir duruş sergilersin.',
    socialMask: 'İnsanlar seni disiplinli, stratejik, sorumluluk sahibi ve kolay sarsılmayan biri olarak görür.',
    strength: 'Uzun vadeli düşünebilmen ve adım adım kalıcı bir temel inşa edebilmen.',
    watchOut: 'Duygularını hep arka planda tutarsan, seni gerçekten tanımak isteyenlere fazla mesafeli gelebilirsin.',
    philosophicalNote: 'Senin için değer, zaman testinden geçen şeydir; geçici hevesler yerine kalıcı erdemi seçersin.'
  },
  {
    name: 'Kova',
    ruler: 'Uranüs / Satürn',
    element: 'Hava',
    firstImpression: 'Özgün, kalıplara sığmayan, modern ve mesafeli ama dostane bir izlenim bırakırsın.',
    socialMask: 'İnsanlar seni bağımsız, zeki, farklı açılardan düşünen ve sürüye uymayan biri olarak okur.',
    strength: 'Önyargısız bakış açın, geleceği sezme yeteneğin ve zihinsel bağımsızlığın.',
    watchOut: 'Duygusal bağları fazla akılla analiz etmek, sıcak yakınlık anlarında araya mesafe koyabilir.',
    philosophicalNote: 'Kendi zihninin efendisi olmak istersin; gelenek yerine akıl, eşitlik ve özgünlük peşindesin.'
  },
  {
    name: 'Balık',
    ruler: 'Neptün / Jüpiter',
    element: 'Su',
    firstImpression: 'Yumuşak, hayal gücü zengin, yargılamayan ve dinginlik veren sezgisel bir enerjin vardır.',
    socialMask: 'İnsanlar seni ince ruhlu, empatik, sanata ve derin duygulara yakın biri olarak tanır.',
    strength: 'Başkalarının acısını ve sevincini kelimesiz anlayabilmen ve yüksek yaratıcı sezgin.',
    watchOut: 'Başkalarının enerjisini sünger gibi çektiğinde kendi sınırlarını korumak için yalnız kalmaya ihtiyaç duyarsın.',
    philosophicalNote: 'Görünen dünyanın ardında daha derin bir bağ olduğunu hissedersin; merhamet senin temel ahlakındır.'
  }
];

interface CityOption {
  name: string;
  lat: number;
  lon: number;
  tzType: 'TR' | 'EU' | 'UK' | 'AZ';
}

const CITY_OPTIONS: CityOption[] = [
  { name: 'İstanbul', lat: 41.0082, lon: 28.9784, tzType: 'TR' },
  { name: 'Ankara', lat: 39.9334, lon: 32.8597, tzType: 'TR' },
  { name: 'İzmir', lat: 38.4237, lon: 27.1428, tzType: 'TR' },
  { name: 'Bursa', lat: 40.1885, lon: 29.061, tzType: 'TR' },
  { name: 'Antalya', lat: 36.8969, lon: 30.7133, tzType: 'TR' },
  { name: 'Adana', lat: 37.0, lon: 35.3213, tzType: 'TR' },
  { name: 'Konya', lat: 37.8746, lon: 32.4932, tzType: 'TR' },
  { name: 'Gaziantep', lat: 37.0662, lon: 37.3833, tzType: 'TR' },
  { name: 'Kayseri', lat: 38.7312, lon: 35.4787, tzType: 'TR' },
  { name: 'Mersin', lat: 36.8121, lon: 34.6415, tzType: 'TR' },
  { name: 'Eskişehir', lat: 39.7767, lon: 30.5206, tzType: 'TR' },
  { name: 'Diyarbakır', lat: 37.9144, lon: 40.2306, tzType: 'TR' },
  { name: 'Samsun', lat: 41.2867, lon: 36.33, tzType: 'TR' },
  { name: 'Trabzon', lat: 41.0027, lon: 39.7168, tzType: 'TR' },
  { name: 'Erzurum', lat: 39.9055, lon: 41.2658, tzType: 'TR' },
  { name: 'Kocaeli', lat: 40.7654, lon: 29.9408, tzType: 'TR' },
  { name: 'Sakarya', lat: 40.7569, lon: 30.3781, tzType: 'TR' },
  { name: 'Muğla', lat: 37.2153, lon: 28.3636, tzType: 'TR' },
  { name: 'Denizli', lat: 37.7765, lon: 29.0864, tzType: 'TR' },
  { name: 'Malatya', lat: 38.3552, lon: 38.3095, tzType: 'TR' },
  { name: 'Van', lat: 38.4891, lon: 43.4089, tzType: 'TR' },
  { name: 'Çanakkale', lat: 40.1553, lon: 26.4142, tzType: 'TR' },
  { name: 'Lefkoşa (KKTC)', lat: 35.1856, lon: 33.3823, tzType: 'TR' },
  { name: 'Bakü (Azerbaycan)', lat: 40.4093, lon: 49.8671, tzType: 'AZ' },
  { name: 'Berlin (Almanya)', lat: 52.52, lon: 13.405, tzType: 'EU' },
  { name: 'Londra (İngiltere)', lat: 51.5072, lon: -0.1276, tzType: 'UK' },
];

function getTimezoneOffsetHours(year: number, month: number, day: number, tzType: CityOption['tzType']): number {
  const isSummerApprox =
    (month > 3 && month < 10) ||
    (month === 3 && day >= 26) ||
    (month === 10 && day <= 25);

  if (tzType === 'TR') {
    // Türkiye Eylül 2016'dan beri kalıcı UTC+3; öncesinde yazın UTC+3, kışın UTC+2
    if (year > 2016 || (year === 2016 && month >= 9)) return 3;
    return isSummerApprox ? 3 : 2;
  }
  if (tzType === 'AZ') return 4;
  if (tzType === 'EU') return isSummerApprox ? 2 : 1;
  return isSummerApprox ? 1 : 0;
}

function getSunSignName(month: number, day: number): string {
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 'Koç';
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 'Boğa';
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return 'İkizler';
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return 'Yengeç';
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 'Aslan';
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 'Başak';
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 'Terazi';
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 'Akrep';
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return 'Yay';
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 'Oğlak';
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 'Kova';
  return 'Balık';
}

function calculateAstronomicalAscendant(
  birthDate: string,
  birthTime: string,
  city: CityOption
): { signIndex: number; degreeInSign: number; sunSign: string } | null {
  const dateParts = birthDate.split('-').map(Number);
  const timeParts = birthTime.split(':').map(Number);
  if (dateParts.length !== 3 || timeParts.length < 2) return null;

  const [year, month, day] = dateParts;
  const [hour, minute] = timeParts;
  if (!year || !month || !day || Number.isNaN(hour) || Number.isNaN(minute)) return null;

  const tzOffset = getTimezoneOffsetHours(year, month, day, city.tzType);
  const utcMs = Date.UTC(year, month - 1, day, hour, minute, 0) - tzOffset * 3600 * 1000;
  const jd = utcMs / 86400000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525.0;

  let gmstDeg =
    280.46061837 +
    360.98564736629 * (jd - 2451545.0) +
    0.000387933 * T * T -
    (T * T * T) / 38710000.0;
  gmstDeg = ((gmstDeg % 360) + 360) % 360;

  const lstDeg = ((gmstDeg + city.lon) % 360 + 360) % 360;
  const lstRad = (lstDeg * Math.PI) / 180;
  const epsDeg = 23.4392911 - 0.0130042 * T;
  const epsRad = (epsDeg * Math.PI) / 180;
  const latRad = (city.lat * Math.PI) / 180;

  // Standart ekliptik yükselen (Ascendant) formülü
  const ascRad = Math.atan2(
    Math.cos(lstRad),
    -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad))
  );
  const ascDeg = (((ascRad * 180) / Math.PI) % 360 + 360) % 360;
  const signIndex = Math.floor(ascDeg / 30) % 12;
  const degreeInSign = Math.floor(ascDeg % 30);

  return {
    signIndex,
    degreeInSign,
    sunSign: getSunSignName(month, day),
  };
}

interface ZodiacPhilosophyModalProps {
  soundEnabled: boolean;
  onClose: () => void;
  onStartBlendTest: (signName: string) => void;
}

export const ZodiacPhilosophyModal: React.FC<ZodiacPhilosophyModalProps> = ({
  soundEnabled,
  onClose,
  onStartBlendTest
}) => {
  const [activeTab, setActiveTab] = useState<'daily' | 'rising'>('daily');
  const [selectedSign, setSelectedSign] = useState<ZodiacSignProfile | null>(null);
  const [birthDate, setBirthDate] = useState('2000-05-15');
  const [birthTime, setBirthTime] = useState('12:00');
  const [selectedCityName, setSelectedCityName] = useState('İstanbul');
  const [calculatedRising, setCalculatedRising] = useState<{
    profile: RisingSignProfile;
    degreeInSign: number;
    sunSign: string;
    cityName: string;
  } | null>(null);
  const [manualRisingIndex, setManualRisingIndex] = useState<number | null>(null);

  const today = useMemo(() => getTodayKey(), []);

  const selectedDaily = useMemo(() => {
    if (!selectedSign) return null;
    return getDailyReadingForSign(selectedSign, today.daySeed);
  }, [selectedSign, today.daySeed]);

  const handleSelect = (sign: ZodiacSignProfile) => {
    setSelectedSign(sign);
    playCosmicChime(soundEnabled);
  };

  const handleCalculateRising = (e: React.FormEvent) => {
    e.preventDefault();
    const city = CITY_OPTIONS.find((c) => c.name === selectedCityName) || CITY_OPTIONS[0];
    const calc = calculateAstronomicalAscendant(birthDate, birthTime, city);
    if (!calc) return;
    setManualRisingIndex(null);
    setCalculatedRising({
      profile: RISING_SIGN_PROFILES[calc.signIndex],
      degreeInSign: calc.degreeInSign,
      sunSign: calc.sunSign,
      cityName: city.name,
    });
    playCosmicChime(soundEnabled);
  };

  const displayedRising =
    manualRisingIndex !== null
      ? {
          profile: RISING_SIGN_PROFILES[manualRisingIndex],
          degreeInSign: null as number | null,
          sunSign: null as string | null,
          cityName: null as string | null,
        }
      : calculatedRising;

  return (
    <div onClick={onClose} style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(5, 5, 8, 0.88)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 99999,
      padding: '16px',
      boxSizing: 'border-box'
    }}>
      <div onClick={(e) => e.stopPropagation()}
        data-lenis-prevent=""
        style={{
          width: '100%',
          maxWidth: '660px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: '#0d0d12',
          border: '1px solid rgba(212, 175, 55, 0.45)',
          borderRadius: '16px',
          padding: '24px 18px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.85)',
          position: 'relative',
          boxSizing: 'border-box'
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
            lineHeight: 1
          }}
        >
          ✕
        </button>

        <div style={{ textAlign: 'center', marginBottom: '16px', paddingRight: '20px' }}>
          <span style={{ fontSize: '10.5px', color: '#D4AF37', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 600 }}>
            ✦ BURÇ OKUMASI & YÜKSELEN · {today.displayDate}
          </span>
          <h3 className="kozmo-serif" style={{ color: '#FFE699', fontSize: 'clamp(20px, 5vw, 24px)', margin: '6px 0 4px 0', fontWeight: 500 }}>
            {activeTab === 'daily' ? 'Bugünün Burç Yorumu & Mizacı' : 'Yükselen Burç Bul & Özellikleri'}
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '12.5px', margin: 0, lineHeight: 1.5 }}>
            {activeTab === 'daily'
              ? 'Her gün gece yarısı yenilenen felsefi burç yorumunu ve eşleşen düşünürünü gör.'
              : 'Doğum tarih, saat ve şehrine göre gerçek gökyüzü hesabıyla yükselen burcunu öğren.'}
          </p>
        </div>

        {/* Sekme Geçişi */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '8px',
          marginBottom: '18px',
          backgroundColor: 'rgba(255, 255, 255, 0.03)',
          padding: '4px',
          borderRadius: '10px',
          border: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <button
            type="button"
            onClick={() => {
              setActiveTab('daily');
              playTone(480, 'sine', 0.12, soundEnabled);
            }}
            style={{
              padding: '9px 10px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: activeTab === 'daily' ? '#d6b46c' : 'transparent',
              color: activeTab === 'daily' ? '#09080d' : '#cbd5e1',
              fontWeight: activeTab === 'daily' ? 700 : 500,
              fontSize: '12.5px',
              cursor: 'pointer'
            }}
          >
            Günlük Burç Yorumu
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('rising');
              playTone(540, 'sine', 0.12, soundEnabled);
            }}
            style={{
              padding: '9px 10px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: activeTab === 'rising' ? '#d6b46c' : 'transparent',
              color: activeTab === 'rising' ? '#09080d' : '#cbd5e1',
              fontWeight: activeTab === 'rising' ? 700 : 500,
              fontSize: '12.5px',
              cursor: 'pointer'
            }}
          >
            Yükselen Burç Bul
          </button>
        </div>

        {activeTab === 'daily' ? (
          <>
            {/* 12 Burç Seçim Izgarası (Tam Tarih Aralığıyla) */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(148px, 100%), 1fr))',
              gap: '8px',
              marginBottom: '20px'
            }}>
              {ZODIAC_PROFILES.map((sign) => {
                const isSelected = selectedSign?.name === sign.name;
                return (
                  <button
                    key={sign.name}
                    type="button"
                    onClick={() => handleSelect(sign)}
                    style={{
                      padding: '10px 11px',
                      borderRadius: '10px',
                      border: isSelected ? '1.5px solid #D4AF37' : '1px solid rgba(255, 255, 255, 0.08)',
                      backgroundColor: isSelected ? 'rgba(212, 175, 55, 0.14)' : 'rgba(255, 255, 255, 0.025)',
                      color: isSelected ? '#FFE699' : '#e2e8f0',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px' }}>
                      <div>
                        <div style={{ fontSize: '13.5px', fontWeight: 600 }}>{sign.name}</div>
                        <div style={{ fontSize: '9.5px', color: '#d6b46c', opacity: 0.85 }}>{sign.element}</div>
                      </div>
                      <ZodiacConstellation signName={sign.name} variant="mini" />
                    </div>
                    <div style={{ fontSize: '10.5px', color: '#94a3b8', marginTop: '4px', lineHeight: 1.3 }}>
                      {sign.dates}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Seçili Burcun Günlük Yorumu + Animasyonlu Takımyıldız Sahnesi */}
            {selectedSign && selectedDaily && (
              <div style={{
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(212, 175, 55, 0.35)',
                borderRadius: '14px',
                padding: '18px'
              }}>
                <ZodiacConstellation signName={selectedSign.name} variant="stage" />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                  <h4 className="kozmo-serif" style={{ color: '#FFE699', fontSize: '21px', margin: 0 }}>
                    {selectedSign.name} · {selectedDaily.theme}
                  </h4>
                  <span style={{ fontSize: '11px', color: '#D4AF37', border: '1px solid rgba(212, 175, 55, 0.35)', padding: '3px 10px', borderRadius: '999px' }}>
                    {selectedSign.philosopher}
                  </span>
                </div>

                <div style={{ fontSize: '11px', color: '#9e99a8', marginBottom: '10px', letterSpacing: '0.4px' }}>
                  {selectedSign.dates} · {today.displayDate} · {selectedSign.school}
                </div>

                <p style={{ color: '#e2e8f0', fontSize: '13.5px', lineHeight: 1.65, margin: '0 0 12px 0' }}>
                  {selectedDaily.insight}
                </p>

                <p style={{ color: '#94a3b8', fontSize: '12px', lineHeight: 1.55, margin: '0 0 12px 0', fontStyle: 'italic' }}>
                  Aklında Tut: {selectedDaily.shadow}
                </p>

                <div style={{
                  backgroundColor: 'rgba(242, 239, 233, 0.03)',
                  borderLeft: '2px solid #d6b46c',
                  padding: '10px 12px',
                  marginBottom: '16px',
                  borderRadius: '0 8px 8px 0'
                }}>
                  <div style={{ fontSize: '10px', color: '#d6b46c', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '4px', fontWeight: 600 }}>
                    Günün İçsel Sorusu
                  </div>
                  <p style={{ color: '#f2efe9', fontSize: '12.5px', lineHeight: 1.5, margin: 0 }}>
                    {selectedDaily.question}
                  </p>
                </div>

                {/* Çekici Dönüşüm Köprüsü */}
                <div style={{
                  backgroundColor: 'rgba(212, 175, 55, 0.08)',
                  border: '1px solid rgba(212, 175, 55, 0.3)',
                  borderRadius: '12px',
                  padding: '14px',
                  textAlign: 'center'
                }}>
                  <p style={{ color: '#FFE699', fontSize: '12.5px', lineHeight: 1.5, margin: '0 0 12px 0' }}>
                    {selectedSign.name} burcunun bugünkü yorumunu gördün. Şimdi kendi inanç ve dünya görüşünü de öğrenip bu ikisini harmanlamak ister misin?
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      playTone(580, 'triangle', 0.25, soundEnabled);
                      onStartBlendTest(selectedSign.name);
                      onClose();
                    }}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      backgroundColor: '#d6b46c',
                      border: 'none',
                      borderRadius: '999px',
                      color: '#07060c',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer'
                    }}
                  >
                    Burcunun Mizacını Kendi İnancınla Harmanla · 12 Soruluk Hızlı Keşif
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          /* YÜKSELEN BURÇ HESAPLAYICI + ÖZELLİKLERİ */
          <div>
            <form
              onSubmit={handleCalculateRising}
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.025)',
                border: '1px solid rgba(212, 175, 55, 0.25)',
                borderRadius: '12px',
                padding: '16px',
                marginBottom: '16px'
              }}
            >
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(165px, 100%), 1fr))',
                gap: '10px',
                marginBottom: '12px'
              }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#cbd5e1', marginBottom: '5px' }}>
                    Doğum Tarihi
                  </label>
                  <input
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    style={{
                      width: '100%',
                      minWidth: 0,
                      padding: '10px',
                      backgroundColor: '#09080f',
                      border: '1px solid rgba(255, 255, 255, 0.14)',
                      borderRadius: '8px',
                      color: '#f2efe9',
                      fontSize: '13px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#cbd5e1', marginBottom: '5px' }}>
                    Doğum Saati
                  </label>
                  <input
                    type="time"
                    required
                    value={birthTime}
                    onChange={(e) => setBirthTime(e.target.value)}
                    style={{
                      width: '100%',
                      minWidth: 0,
                      padding: '10px',
                      backgroundColor: '#09080f',
                      border: '1px solid rgba(255, 255, 255, 0.14)',
                      borderRadius: '8px',
                      color: '#f2efe9',
                      fontSize: '13px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: '#cbd5e1', marginBottom: '5px' }}>
                    Doğum Şehri
                  </label>
                  <select
                    value={selectedCityName}
                    onChange={(e) => setSelectedCityName(e.target.value)}
                    style={{
                      width: '100%',
                      minWidth: 0,
                      padding: '10px',
                      backgroundColor: '#09080f',
                      border: '1px solid rgba(255, 255, 255, 0.14)',
                      borderRadius: '8px',
                      color: '#f2efe9',
                      fontSize: '13px',
                      boxSizing: 'border-box'
                    }}
                  >
                    {CITY_OPTIONS.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  backgroundColor: '#d6b46c',
                  border: 'none',
                  borderRadius: '10px',
                  color: '#09080d',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Yükselen Burcumu Hesapla
              </button>
            </form>

            {/* Yükselenini Zaten Bilenler İçin Dengeli 6x2 Hızlı Seçim */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '8px' }}>
                Yükselenini zaten biliyorsan doğrudan seçip özelliklerini okuyabilirsin:
              </div>
              <div className="kozmo-rising-pill-grid">
                {RISING_SIGN_PROFILES.map((item, idx) => {
                  const active = displayedRising?.profile.name === item.name;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => {
                        setManualRisingIndex(idx);
                        playTone(500, 'sine', 0.12, soundEnabled);
                      }}
                      style={{
                        width: '100%',
                        padding: '7px 6px',
                        borderRadius: '999px',
                        border: active ? '1px solid #d6b46c' : '1px solid rgba(255, 255, 255, 0.1)',
                        backgroundColor: active ? 'rgba(214, 180, 108, 0.16)' : 'rgba(255, 255, 255, 0.025)',
                        color: active ? '#FFE699' : '#cbd5e1',
                        fontSize: '11.5px',
                        fontWeight: active ? 600 : 400,
                        textAlign: 'center',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {item.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {displayedRising && (
              <div style={{
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(212, 175, 55, 0.35)',
                borderRadius: '14px',
                padding: '18px'
              }}>
                <ZodiacConstellation signName={displayedRising.profile.name} variant="stage" />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                  <h4 className="kozmo-serif" style={{ color: '#FFE699', fontSize: '21px', margin: 0 }}>
                    Yükselen {displayedRising.profile.name}
                    {displayedRising.degreeInSign !== null ? ` (${displayedRising.degreeInSign}°)` : ''}
                  </h4>
                  <span style={{ fontSize: '11px', color: '#D4AF37', border: '1px solid rgba(212, 175, 55, 0.35)', padding: '3px 10px', borderRadius: '999px' }}>
                    {displayedRising.profile.element} · Yönetici: {displayedRising.profile.ruler}
                  </span>
                </div>

                {displayedRising.sunSign && (
                  <div style={{ fontSize: '11.5px', color: '#cbd5e1', marginBottom: '12px', padding: '8px 10px', backgroundColor: 'rgba(214, 180, 108, 0.08)', borderRadius: '8px' }}>
                    Güneş Burcun: <strong style={{ color: '#FFE699' }}>{displayedRising.sunSign}</strong> · Yükselenin: <strong style={{ color: '#FFE699' }}>{displayedRising.profile.name}</strong> ({displayedRising.cityName})
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                  <div style={{ fontSize: '13px', color: '#e2e8f0', lineHeight: 1.6 }}>
                    <strong style={{ color: '#ead29c' }}>İlk İzlenim: </strong>
                    {displayedRising.profile.firstImpression}
                  </div>
                  <div style={{ fontSize: '13px', color: '#e2e8f0', lineHeight: 1.6 }}>
                    <strong style={{ color: '#ead29c' }}>Sosyal Duruşun: </strong>
                    {displayedRising.profile.socialMask}
                  </div>
                  <div style={{ fontSize: '13px', color: '#e2e8f0', lineHeight: 1.6 }}>
                    <strong style={{ color: '#ead29c' }}>Güçlü Yanın: </strong>
                    {displayedRising.profile.strength}
                  </div>
                  <div style={{ fontSize: '12.5px', color: '#94a3b8', lineHeight: 1.55, fontStyle: 'italic' }}>
                    <strong style={{ color: '#cbd5e1', fontStyle: 'normal' }}>Aklında Tut: </strong>
                    {displayedRising.profile.watchOut}
                  </div>
                  <div style={{
                    backgroundColor: 'rgba(242, 239, 233, 0.03)',
                    borderLeft: '2px solid #d6b46c',
                    padding: '10px 12px',
                    borderRadius: '0 8px 8px 0',
                    fontSize: '12.5px',
                    color: '#f2efe9',
                    lineHeight: 1.55
                  }}>
                    <div style={{ fontSize: '10px', color: '#d6b46c', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '4px', fontWeight: 600 }}>
                      Felsefi Dengen
                    </div>
                    {displayedRising.profile.philosophicalNote}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const label = displayedRising.sunSign
                      ? `${displayedRising.sunSign} / Yükselen ${displayedRising.profile.name}`
                      : `Yükselen ${displayedRising.profile.name}`;
                    playTone(580, 'triangle', 0.25, soundEnabled);
                    onStartBlendTest(label);
                    onClose();
                  }}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    backgroundColor: '#d6b46c',
                    border: 'none',
                    borderRadius: '999px',
                    color: '#07060c',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer'
                  }}
                >
                  Yükselen Mizacını Kendi İnancınla Harmanla · 12 Soruluk Keşif
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
