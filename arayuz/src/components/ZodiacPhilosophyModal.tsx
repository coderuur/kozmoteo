'use client';

import React, { useMemo, useState } from 'react';
import { playTone, playCosmicChime } from '../lib/audio';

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
  const [selectedSign, setSelectedSign] = useState<ZodiacSignProfile | null>(null);
  const today = useMemo(() => getTodayKey(), []);

  const selectedDaily = useMemo(() => {
    if (!selectedSign) return null;
    return getDailyReadingForSign(selectedSign, today.daySeed);
  }, [selectedSign, today.daySeed]);

  const handleSelect = (sign: ZodiacSignProfile) => {
    setSelectedSign(sign);
    playCosmicChime(soundEnabled);
  };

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
          maxWidth: '640px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: '#0d0d12',
          border: '1px solid rgba(212, 175, 55, 0.45)',
          borderRadius: '16px',
          padding: '26px 22px',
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
            top: '16px',
            right: '18px',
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

        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <span style={{ fontSize: '11px', color: '#D4AF37', letterSpacing: '2.5px', textTransform: 'uppercase', fontWeight: 600 }}>
            ✦ GÜNLÜK FELSEFİ BURÇ OKUMASI · {today.displayDate}
          </span>
          <h3 className="kozmo-serif" style={{ color: '#FFE699', fontSize: '24px', margin: '6px 0 4px 0', fontWeight: 500 }}>
            Bugünün Burç Yorumu & Mizacı
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '12.5px', margin: 0, lineHeight: 1.5 }}>
            Her gün gece yarısı yenilenen felsefi burç yorumunu ve eşleşen düşünürünü gör.
          </p>
        </div>

        {/* 12 Burç Seçim Izgarası */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(130px, 100%), 1fr))',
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
                  padding: '10px 10px',
                  borderRadius: '10px',
                  border: isSelected ? '1.5px solid #D4AF37' : '1px solid rgba(255, 255, 255, 0.08)',
                  backgroundColor: isSelected ? 'rgba(212, 175, 55, 0.14)' : 'rgba(255, 255, 255, 0.025)',
                  color: isSelected ? '#FFE699' : '#e2e8f0',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <div style={{ fontSize: '13.5px', fontWeight: 600 }}>{sign.name}</div>
                <div style={{ fontSize: '10.5px', color: '#94a3b8', marginTop: '2px' }}>{sign.element} · {sign.dates.split('–')[0].trim()}</div>
              </button>
            );
          })}
        </div>

        {/* Seçili Burcun Günlük Yorumu + İnancınla Harmanla CTA */}
        {selectedSign && selectedDaily && (
          <div style={{
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(212, 175, 55, 0.35)',
            borderRadius: '14px',
            padding: '18px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
              <h4 className="kozmo-serif" style={{ color: '#FFE699', fontSize: '21px', margin: 0 }}>
                {selectedSign.name} · {selectedDaily.theme}
              </h4>
              <span style={{ fontSize: '11px', color: '#D4AF37', border: '1px solid rgba(212, 175, 55, 0.35)', padding: '3px 10px', borderRadius: '999px' }}>
                {selectedSign.philosopher}
              </span>
            </div>

            <div style={{ fontSize: '11px', color: '#9e99a8', marginBottom: '10px', letterSpacing: '0.4px' }}>
              {today.displayDate} · {selectedSign.school}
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
      </div>
    </div>
  );
};
