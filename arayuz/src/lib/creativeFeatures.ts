export interface HistoricalPersona {
  era: string;
  location: string;
  title: string;
  scene: string;
  artifact: string;
}

export interface DuelOption {
  label: string;
  stance: 'rigid' | 'synthesis' | 'open';
  reply: string;
}

export interface DuelRound {
  prompt: string;
  options: DuelOption[];
}

export interface OppositeDuelData {
  philosopher: string;
  era: string;
  opening: string;
  rounds: DuelRound[];
}

export interface MusicTrack {
  title: string;
  composer: string;
  mood: string;
}

export interface TimeMood {
  isNightWatch: boolean;
  label: string;
  subtitle: string;
}

export interface LetterCapsule {
  id: string;
  text: string;
  createdAt: string;
  unlockAt: string;
  archetype: string;
  days: number;
}

const HISTORICAL_PERSONAS: HistoricalPersona[] = [
  {
    era: 'M.Ö. 300',
    location: 'Atina Agorası · Stoa Poikile',
    title: 'Mermer Sütunların Gölgesindeki Gezgin',
    scene: 'Gün batarken Stoa sütunlarının serinliğinde şehrin telaşını uzaktan izliyor, yalnızca kendi iradene ait olanı özenle defterine not alıyorsun.',
    artifact: 'Küçük bir balmumu tablet ve demir stilus kalem'
  },
  {
    era: 'M.S. 1265',
    location: 'Konya · Anadolu Selçuklu Dergâhı',
    title: 'Yıldızları Dinleyen Arayıcı',
    scene: 'Avludaki şadırvanın su sesine karışan ney tınısı arasında, zahirin ötesindeki manayı ve kalbin ince dilini çözmeye çalışıyorsun.',
    artifact: 'Kamış kalem, hokka ve gümüş gökyüzü haritası'
  },
  {
    era: 'M.S. 1663',
    location: 'Rijnsburg · Hollanda',
    title: 'Sessiz Mercek Yontucusu',
    scene: 'Pencereden süzülen kuzey ışığında optik camları cilalarken, Tanrı ile doğanın aslında aynı sonsuz cevherin iki yüzü olduğunu kanıtlamaya çalışıyorsun.',
    artifact: 'Pirinç büyüteç mercek ve Latince etik notları'
  },
  {
    era: 'M.Ö. 450',
    location: 'Chu Eyaleti · Çin Bambu Vadisi',
    title: 'Nehrin Akışını Okuyan Keşiş',
    scene: 'Sislerin arasından akan dereyi saatlerce seyrederek, doğaya karşı direnmenin değil su gibi esnemenin gerçek bilgelik olduğunu fark ediyorsun.',
    artifact: 'Yıpranmış bambu flüt ve mürekkepli taş'
  },
  {
    era: 'M.S. 820',
    location: 'Bağdat · Beytülhikme Kütüphanesi',
    title: 'Hikmet ve Akıl Tercümanı',
    scene: 'Antik Yunan, Hint ve Doğu elyazmalarını aynı masada yan yana açmış; vahiy ile aklın tek bir hakikatte nasıl birleştiğini arıyorsun.',
    artifact: 'Pirinç usturlab ve yıldız konum cetveli'
  },
  {
    era: 'M.S. 1580',
    location: 'Bordeaux Kulesi · Fransa',
    title: 'Kendi Kütüphanesindeki Sakin Şüpheci',
    scene: 'Dışarıdaki mezhep kavgalarından sıyrılıp ahşap tavanına "Ne biliyorum ki" yazdırdığın kulede insan ruhunun çelişkilerini dürüstçe kağıda döküyorsun.',
    artifact: 'Üzerine notlar düşülmüş Latince cep kitabı'
  },
  {
    era: 'M.S. 740',
    location: 'Ötüken · Geniş Bozkır Yaylası',
    title: 'Ebedi Mavi Gök Gözlemcisi',
    scene: 'Gece ateşinin külleri sönmeye yüz tutarken açık gökyüzüne başını kaldırıp töre, doğa dengesi ve özgür ruhun kadim bağını hissediyorsun.',
    artifact: 'Oymalı ahşap kupa ve kemik rün taşı'
  },
  {
    era: 'M.S. 1952',
    location: 'Paris · Saint-Germain Kahvesi',
    title: 'Varoluş ve Başkaldırı Yazarı',
    scene: 'Daktilonun başında kahven soğurken, dünyanın hazır bir anlam sunmadığını ama yine de sabah kalkıp yaşamanın onurlu bir başkaldırı olduğunu yazıyorsun.',
    artifact: 'Kurşun kalem izleriyle dolu cep defteri'
  },
  {
    era: 'M.S. 270',
    location: 'İskenderiye · Büyük Kütüphane Avlusu',
    title: 'Işığın Kaynağını Arayan Bilge',
    scene: 'Zamanın ve maddenin ardındaki ilk kaynağın yansımalarını inceliyor, ruhun kendi fazlalıklarını yontarak öze dönüş yolculuğunu çiziyorsun.',
    artifact: 'Papirüs rulosu ve bronz pergel'
  },
  {
    era: 'M.S. 1846',
    location: 'Walden Gölü Kıyısı · Orman Kulübesi',
    title: 'Göl Kenarındaki Sade Gözlemci',
    scene: 'Kendi ellerinle kurduğun küçük ahşap kulübede sabah kuşlarıyla uyanıp modern kalabalığın unuttuğu derin ekolojik sessizliği kayda geçiriyorsun.',
    artifact: 'El yapımı saha güncesi ve pusula'
  }
];

export const getHistoricalPersona = (vector5d: number[], beliefName: string): HistoricalPersona => {
  const [tektanri = 0.5, rituel = 0.5, olum = 0.5, dogma = 0.5, doga = 0.5] = vector5d;
  const lower = (beliefName || '').toLowerCase();

  if (lower.includes('tengricilik') || lower.includes('şaman')) return HISTORICAL_PERSONAS[6];
  if (lower.includes('sufizm') || lower.includes('alevi') || lower.includes('mevlana')) return HISTORICAL_PERSONAS[1];
  if (lower.includes('tao') || lower.includes('zen') || lower.includes('budizm')) return HISTORICAL_PERSONAS[3];
  if (lower.includes('ekoloji') || lower.includes('romantik')) return HISTORICAL_PERSONAS[9];
  if (lower.includes('piron') || lower.includes('agnostik') || lower.includes('şüphe')) return HISTORICAL_PERSONAS[5];
  if (lower.includes('absürd') || lower.includes('varoluş') || lower.includes('nihilizm')) return HISTORICAL_PERSONAS[7];
  if (lower.includes('platon') || lower.includes('işrak') || lower.includes('gnostik')) return HISTORICAL_PERSONAS[8];
  if (lower.includes('panteizm') || lower.includes('rasyonalizm')) return HISTORICAL_PERSONAS[2];
  if (lower.includes('islam') || lower.includes('hristiyan') || lower.includes('musevi')) {
    return dogma > 0.7 ? HISTORICAL_PERSONAS[4] : HISTORICAL_PERSONAS[1];
  }

  if (doga > 0.72 && tektanri > 0.5) return HISTORICAL_PERSONAS[2];
  if (doga > 0.72 && tektanri <= 0.5) return HISTORICAL_PERSONAS[3];
  if (tektanri > 0.7 && rituel > 0.55) return HISTORICAL_PERSONAS[4];
  if (tektanri < 0.35 && dogma < 0.35) return olum > 0.45 ? HISTORICAL_PERSONAS[5] : HISTORICAL_PERSONAS[7];
  if (doga > 0.55 && rituel < 0.4) return HISTORICAL_PERSONAS[0];
  return HISTORICAL_PERSONAS[0];
};

const OPPOSITE_DUELS: Record<string, OppositeDuelData> = {
  camus: {
    philosopher: 'Albert Camus',
    era: '20. Yüzyıl · Absürdizm',
    opening: 'Senin yüksek düzen ve kesin anlam arayışının tam karşısında duruyorum. Evren sessizken yine de mutlak bir cevapta ısrar ediyor musun?',
    rounds: [
      {
        prompt: 'Eğer gökyüzü bütün sorularımıza sessiz kalıyorsa, yine de arkasında gizli bir plan olduğuna inanmak kendini teselli etmek değil midir?',
        options: [
          {
            label: 'Düzen tesadüf olamaz; aklım sessizliğin ardında bir mimar görüyor.',
            stance: 'rigid',
            reply: 'İnancının kararlılığına saygı duyuyorum, ama soru sormayı bıraktığın an kendi şüphenden kaçmış olursun.'
          },
          {
            label: 'Bir anlam aramak doğamızda var; ama o sessizlikle dürüstçe yüzleşmek de şart.',
            stance: 'synthesis',
            reply: 'Güzel bir denge kurdun. Hem arayan kalbi hem de uyanık kalabilen aklı aynı anda taşıyorsun.'
          },
          {
            label: 'Belki de haklısın; her şeye hazır bir hikaye uydurmadan yürümeyi öğrenmeliyim.',
            stance: 'open',
            reply: 'İşte asıl cesaret burada başlıyor: boşluğu boyamadan olduğu gibi kabul etmek.'
          }
        ]
      },
      {
        prompt: 'İyilik sadece ölümden sonraki bir ödül için yapılıyorsa, o iyilik gerçekten özgür bir seçim sayılır mı?',
        options: [
          {
            label: 'Hayır, gerçek erdem içsel ve ilahi bir sorumluluğun zaten doğal meyvesidir.',
            stance: 'synthesis',
            reply: 'Ödül korkusundan sıyrılmış bir sorumluluk fikri kulağa çok daha sahici geliyor.'
          },
          {
            label: 'İlahi hesap olmasa insanlar kaosa sürüklenirdi; sınır şart.',
            stance: 'rigid',
            reply: 'İnsanı yalnızca korkuyla iyi tutabiliyorsak, o erdemin zemini biraz kırılgan demektir.'
          },
          {
            label: 'Karşılıksız iyilik için hiçbir ahiret garantisine gerek yok.',
            stance: 'open',
            reply: 'Sisyphos da kayayı hiçbir ödül beklemeden iter; anlam bizzat duruşundadır.'
          }
        ]
      },
      {
        prompt: 'Son sözüm: Yarın hiçbir büyük hakikatin olmadığını öğrensen, bugün yaşadığın hayatı yine aynı tutkuyla sever miydin?',
        options: [
          {
            label: 'Benim için anlam kaynağı değişmez; inancım yalnızca korku değil bir bağdır.',
            stance: 'rigid',
            reply: 'Kendi merkezinden milim şaşmayan bir irade sergiledin.'
          },
          {
            label: 'Hem büyük bir anlam ihtimalini taşır hem bugünün kıymetini unutmazdım.',
            stance: 'synthesis',
            reply: 'İki dünyanın da hakkını veren nadir bir sentez kurdun.'
          },
          {
            label: 'O anı daha da özgür hissederdim; tek şansım buysa her anı doyasıya yaşardım.',
            stance: 'open',
            reply: 'Güneşin ve anın özgürlüğünü seçtin. Sohbet seninle çok berraktı.'
          }
        ]
      }
    ]
  },
  mevlana: {
    philosopher: 'Mevlana Celaleddin Rumi',
    era: '13. Yüzyıl · Tasavvuf',
    opening: 'Soğuk mantığın ve maddenin sınırlarına sığınmışsın dostum. Peki akıl bittiğinde kapıda bekleyen hayreti neden dışarıda bırakıyorsun?',
    rounds: [
      {
        prompt: 'Her şeyi parçalayıp ölçtüğünde elinde atomlar kalıyor; peki bir müziği dinlerken göğsünü sızlatan o görünmez titreşim hangi terazide tartılır?',
        options: [
          {
            label: 'Beynin kimyasal ve evrimsel tepkisi; gizem yüklemeye gerek yok.',
            stance: 'rigid',
            reply: 'Gülü yapraklarına ayırdın ama kokusunu kaybettin. Yine de berrak bakışını koruyorsun.'
          },
          {
            label: 'Bilim nasıl çalıştığını anlatır, sanat ve sezgi ise neden hissettiğimizi.',
            stance: 'synthesis',
            reply: 'Akıl ile gönlü kavga ettirmeden aynı sofraya oturttun; hikmet de tam budur.'
          },
          {
            label: 'Haklısın; bazı deneyimler soğuk kavramlara sığmayacak kadar derin.',
            stance: 'open',
            reply: 'Kalbin kapısı bir parmak aralandı mı içeri bütün güneş sızar.'
          }
        ]
      },
      {
        prompt: 'Sürekli şüphe eden zihin hiç yorulmuyor mu? İnsanın bazen teslim olup akışa güvenmeye ihtiyacı yok mudur?',
        options: [
          {
            label: 'Kontrolü bırakmak yanılsamalara kapı aralar; uyanık ve şüpheci kalmalıyım.',
            stance: 'rigid',
            reply: 'Nöbetçi gibi tetikte duruyorsun. Güvende kalırsın ama nehrin sürükleyici serinliğini kaçırabilirsin.'
          },
          {
            label: 'Analizi bırakmadan da kontrol edemediğim şeylere karşı sükunet duyabilirim.',
            stance: 'synthesis',
            reply: 'Hem direksiyonda hem teslimiyettesin; bu büyük bir olgunluk işaretidir.'
          },
          {
            label: 'Evet, her şeyi zihnimle çözmeye çalışmak beni yoruyor; bazen sadece akışa bırakmak gerek.',
            stance: 'open',
            reply: 'Kürekleri suya bıraktığında nehrin seni nereye taşıdığını hayretle görürsün.'
          }
        ]
      },
      {
        prompt: 'Son sözüm: Bütün kitapların, kanıtların ve etiketlerin silinseydi; kendinden geriye ne kalırdı?',
        options: [
          {
            label: 'Gözlemleyen, soran ve somut dünyayı inşa eden somut aklım kalırdı.',
            stance: 'rigid',
            reply: 'Zeminine sadık ve tavizsiz kaldın.'
          },
          {
            label: 'Soran aklım ile sevebilen kalbim aynı anda var olmaya devam ederdi.',
            stance: 'synthesis',
            reply: 'Sen hem doğuyu hem batıyı kendi içinde barıştıran bir yolcusun.'
          },
          {
            label: 'Sadece saf bir varoluş hissi ve evrenle kurduğum sessiz bağ kalırdı.',
            stance: 'open',
            reply: 'İsimlerin ötesine geçip manaya dokundun. Yolun açık olsun.'
          }
        ]
      }
    ]
  },
  diogenes: {
    philosopher: 'Sinoplu Diyojen',
    era: 'M.Ö. 4. Yüzyıl · Sinik Felsefe',
    opening: 'Ritüellere, törensel kurallara ve süslü geleneklere pek önem veriyorsun! Gündüz vakti fenerle gerçek bir insan arıyorum, bakalım gölge etmeden durabilecek misin?',
    rounds: [
      {
        prompt: 'Topluluk içinde tekrarlanan bütün o şekiller ve törenler, ruhunu gerçekten özgürleştiriyor mu yoksa kalabalığa uyum sağlama korkusundan mı?',
        options: [
          {
            label: 'Biçim olmadan öz dağılır; ritüeller zihnime düzen ve yön verir.',
            stance: 'rigid',
            reply: 'Düzen iyidir ama fıçımın içinden bakınca kuralların bazen kafese dönüştüğünü görürüm.'
          },
          {
            label: 'Ritüelleri kör bir alışkanlık olarak değil, hatırlatıcı bir disiplin olarak seçiyorum.',
            stance: 'synthesis',
            reply: 'Kuralların kölesi değil efendisiysen, fıçımın önünde oturmaya hak kazandın demektir.'
          },
          {
            label: 'Doğru söylüyorsun; şekilcilik çoğu zaman samimi özü gölgeliyor.',
            stance: 'open',
            reply: 'Gereksiz eşyaları fırlatıp attıkça insanın omuzları nasıl da hafifliyor değil mi?'
          }
        ]
      },
      {
        prompt: 'İnsanların unvanlarını, kurallarını ve geleneksel statülerini bir günde kaldırsak; kimliğini neyin üzerine kurardın?',
        options: [
          {
            label: 'Köklerim ve sorumluluklarım beni ben yapan tarihimin parçasıdır.',
            stance: 'rigid',
            reply: 'Geçmişine sağlam tutunuyorsun; lakin rüzgar sert estiğinde esnemek de gerekir.'
          },
          {
            label: 'Köklerime saygı duyarım ama etiketlerden bağımsız ahlakımla ayakta kalırım.',
            stance: 'synthesis',
            reply: 'Ne geçmişi inkâr ettin ne de ona hapsolup kaldın; keskin bir denge.'
          },
          {
            label: 'Hiçbir unvana ihtiyacım yok; sade bir hayat ve özgür bir vicdan yeter.',
            stance: 'open',
            reply: 'Güneşimin önünden çekilen herkesle anlaşabilirim!'
          }
        ]
      },
      {
        prompt: 'Son sözüm: Büyük İskender gelse ve dile benden ne dilersen dese, yalnızca güneşimden çekil der miydin?',
        options: [
          {
            label: 'Toplumsal sorumluluğum için ortak düzeni korumasını isterdim.',
            stance: 'rigid',
            reply: 'Devlet aklından ve topluluk bilincinden şaşmadın.'
          },
          {
            label: 'Nezaketi korur ama kimseye boyun eğmeyeceğimi açıkça gösterirdim.',
            stance: 'synthesis',
            reply: 'Hem zarif hem dik duruşlu bir yanıt.'
          },
          {
            label: 'Kesinlikle; güneşimden ve sade huzurumdan başka hiçbir şeye ihtiyacım yok.',
            stance: 'open',
            reply: 'İçindeki özgür çocuğu buldun. Hoşça kal!'
          }
        ]
      }
    ]
  },
  descartes: {
    philosopher: 'René Descartes',
    era: '17. Yüzyıl · Yöntemli Şüphe',
    opening: 'Doğaya, sezgiye ve mistik bütünlüğe yaslanıyorsun. Peki duyularının ve hislerinin seni bir rüya gibi yanıltmadığından nasıl bu kadar eminsin?',
    rounds: [
      {
        prompt: 'Kalbinin "evren benimle konuşuyor" dediği anların sadece kendi zihninin bir yankısı olmadığını hangi açık-seçik yöntemle sınarsın?',
        options: [
          {
            label: 'Her hakikat cetvelle ölçülmez; doğrudan yaşanan sezgi kanıttan öncedir.',
            stance: 'rigid',
            reply: 'Şiirsel bir kesinlik taşıyorsun ama yöntem olmadan yanılsamaları ayırt etmek güçleşir.'
          },
          {
            label: 'Sezgiden ilham alırım ama ardından mutlaka mantık süzgecinden geçiririm.',
            stance: 'synthesis',
            reply: 'Kusursuz! İlhamın kanatlarını aklın dümeniyle birleştirmişsin.'
          },
          {
            label: 'Haklısın, sezgilerimi körü körüne mutlak gerçek saymamaya dikkat etmeliyim.',
            stance: 'open',
            reply: 'Bir anlığına her şeyden şüphe etmeye cesaret ettiğinde zemin nasıl da berraklaşıyor!'
          }
        ]
      },
      {
        prompt: 'Eğer tüm dış doğa bir yanılsama olsaydı, tutunabileceğin tek sarsılmaz nokta ne kalırdı?',
        options: [
          {
            label: 'Doğa yanılsama değil, benim parçası olduğum canlı bütünlüktür.',
            stance: 'rigid',
            reply: 'Yeryüzüne köklü bir sadakatle bağlısın.'
          },
          {
            label: 'İçimdeki düşünen bilinç ile dışarıdaki düzen arasındaki diyalog kalırdı.',
            stance: 'synthesis',
            reply: 'Özne ile nesneyi güzel bir uyumda buluşturdun.'
          },
          {
            label: 'Düşünen, sorgulayan ve varlığını kanıtlayan zihnim kalırdı.',
            stance: 'open',
            reply: 'Cogito ergo sum — düşünen bilincin sağlam kıyısına ulaştın.'
          }
        ]
      },
      {
        prompt: 'Son sözüm: Kesin akıl mı yoksa sınırsız doğa sezgisini mi ömrünün pusulası yaparsın?',
        options: [
          {
            label: 'Doğanın ve kalbin yaşayan sezgisini asla mekanik hesaba değişmem.',
            stance: 'rigid',
            reply: 'Ruhunun romantik bütünlüğünü sonuna dek savundun.'
          },
          {
            label: 'Biri yön verir diğeri can katar; ikisi olmadan yol eksik kalır.',
            stance: 'synthesis',
            reply: 'Zihin haritanda gerçek bir denge kurdun.'
          },
          {
            label: 'Açık ve seçik aklın disiplinini her zaman ilk sıraya koyarım.',
            stance: 'open',
            reply: 'Aklın berrak ışığı yolunu aydınlatsın.'
          }
        ]
      }
    ]
  }
};

export const getOppositePhilosopherDuel = (vector5d: number[], beliefName: string): OppositeDuelData => {
  const [tektanri = 0.5, rituel = 0.5, , dogma = 0.5, doga = 0.5] = vector5d;
  const lower = (beliefName || '').toLowerCase();

  if (lower.includes('islam') || lower.includes('hristiyan') || lower.includes('musevi') || lower.includes('deizm') || lower.includes('sihizm')) {
    return OPPOSITE_DUELS.camus;
  }
  if (lower.includes('nihilizm') || lower.includes('materyalizm') || lower.includes('empirizm') || lower.includes('faydacı') || lower.includes('hümanizm')) {
    return OPPOSITE_DUELS.mevlana;
  }
  if (lower.includes('konfüç') || rituel > 0.7 || dogma > 0.65) {
    return OPPOSITE_DUELS.diogenes;
  }
  if (doga > 0.72 || lower.includes('şaman') || lower.includes('tao') || lower.includes('panteizm')) {
    return OPPOSITE_DUELS.descartes;
  }
  return tektanri >= 0.5 ? OPPOSITE_DUELS.camus : OPPOSITE_DUELS.mevlana;
};

export const evaluateDuelBadge = (stances: ('rigid' | 'synthesis' | 'open')[]): { badge: string; summary: string } => {
  const synthesisCount = stances.filter((s) => s === 'synthesis').length;
  const openCount = stances.filter((s) => s === 'open').length;
  const rigidCount = stances.filter((s) => s === 'rigid').length;

  if (synthesisCount >= 2 || (openCount >= 1 && rigidCount >= 1)) {
    return {
      badge: 'Açık Fikirli Sentezci',
      summary: 'Karşıt görüşü öfkeyle itmek yerine kendi merkezinle harmanlayıp daha yüksek bir sentez üretebiliyorsun.'
    };
  }
  if (rigidCount >= 2) {
    return {
      badge: 'Sarsılmaz İlke Koruyucusu',
      summary: 'Zıt argümanlar karşısında bile kendi içsel çekirdeğinden taviz vermeyen net ve kararlı bir duruş sergiledin.'
    };
  }
  return {
    badge: 'Esnek Zihin Kaşifi',
    summary: 'Dogmatik duvarlar örmek yerine karşıt düşüncenin penceresinden bakıp zihnini tazelemeye açık bir yapıdasın.'
  };
};

export const getMusicCuration = (vector5d: number[], beliefName: string): MusicTrack[] => {
  const [tektanri = 0.5, rituel = 0.5, , dogma = 0.5, doga = 0.5] = vector5d;
  const lower = (beliefName || '').toLowerCase();

  if (lower.includes('sufizm') || lower.includes('alevi') || lower.includes('tengricilik') || (tektanri > 0.7 && doga > 0.65)) {
    return [
      { title: 'Ney Taksimi · Hüseyni', composer: 'Niyazi Sayın', mood: 'İçe dönüş ve gönül dinginliği' },
      { title: 'Breath of Love', composer: 'Mercan Dede', mood: 'Kadim nefes ile modern elektronik doku' },
      { title: 'Spiegel im Spiegel', composer: 'Arvo Pärt', mood: 'Zamansız, saf ve duru armoni' }
    ];
  }
  if (doga > 0.7 || lower.includes('tao') || lower.includes('zen') || lower.includes('ekoloji')) {
    return [
      { title: 'Merry Christmas Mr. Lawrence', composer: 'Ryuichi Sakamoto', mood: 'Yağmur sonrası bambu sessizliği' },
      { title: 'Gnossienne No. 1', composer: 'Erik Satie', mood: 'Acelesiz, düşünceli piyano yürüyüşü' },
      { title: 'On the Nature of Daylight', composer: 'Max Richter', mood: 'Doğa ve sonluluk üzerine derin yaylılar' }
    ];
  }
  if (tektanri > 0.68 || rituel > 0.65 || dogma > 0.65) {
    return [
      { title: 'Cello Suite No. 1 in G Major', composer: 'Johann Sebastian Bach', mood: 'Kozmik mimari ve matematiksel huşu' },
      { title: 'Fratres', composer: 'Arvo Pärt', mood: 'Ritüel ciddiyeti ve kutsal yankı' },
      { title: 'Segah Saz Semaisi', composer: 'Tanburi Cemil Bey', mood: 'Derin gelenek ve vakur tefekkür' }
    ];
  }
  return [
    { title: 'Nocturne Op. 9 No. 2', composer: 'Frédéric Chopin', mood: 'Gece yarısı içsel muhasebe' },
    { title: 'Experience', composer: 'Ludovico Einaudi', mood: 'Varoluşsal ivme ve berraklık' },
    { title: 'Gymnopédie No. 1', composer: 'Erik Satie', mood: 'Şüphe ile sükunet arasında zarif bir durak' }
  ];
};

export const getTimeMood = (hour: number): TimeMood => {
  if (hour >= 0 && hour < 5) {
    return {
      isNightWatch: true,
      label: 'GECE NÖBETİ',
      subtitle: 'Herkes uyurken zihnin neden hâlâ uyanık? Gece yarısı derinliği için kalibre edilmiş felsefe ve inanç pusulası.'
    };
  }
  if (hour >= 5 && hour < 12) {
    return {
      isNightWatch: false,
      label: 'SABAH BERRAKLIĞI',
      subtitle: 'Güne kendi değerlerinle başla: 45 kadim ve çağdaş felsefeden hangisinin frekansında titreşiyorsun?'
    };
  }
  if (hour >= 12 && hour < 19) {
    return {
      isNightWatch: false,
      label: 'FELSEFİ PUSULA',
      subtitle: 'Günün karmaşasının ortasında kısa bir durak... Zihnin 45 felsefi gelenekten hangisine en yakın?'
    };
  }
  return {
    isNightWatch: false,
    label: 'AKŞAM TEFEKKÜRÜ',
    subtitle: 'Günün gürültüsü çekilirken... 45 kadim ve çağdaş felsefeden hangisinin frekansında titreşiyorsun?'
  };
};

const CAPSULE_STORAGE_KEY = 'kozmo_letter_capsules';

export const getLetterCapsules = (): LetterCapsule[] => {
  try {
    const raw = localStorage.getItem(CAPSULE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveLetterCapsule = (text: string, days: 30 | 180, archetype: string): LetterCapsule[] => {
  const now = new Date();
  const unlock = new Date(now.getTime() + days * 86400000);
  const newItem: LetterCapsule = {
    id: `cap-${Date.now()}`,
    text: text.trim().slice(0, 360),
    createdAt: now.toISOString(),
    unlockAt: unlock.toISOString(),
    archetype,
    days
  };
  const updated = [newItem, ...getLetterCapsules()].slice(0, 12);
  try {
    localStorage.setItem(CAPSULE_STORAGE_KEY, JSON.stringify(updated));
  } catch {}
  return updated;
};
