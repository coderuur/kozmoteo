// =====================================================================
// KOZMO-TEO v2.0: GELİŞMİŞ GÖLGE BENLİK ENGİNE (shadow.ts UPGRADE)
// =====================================================================

export interface ShadowParadox {
  title: string;
  subtitle: string;
  tension: string;
  analysis: string;
  advice: string;
}

export interface ShadowSelf {
  suppressedArchetype: string;    // Bastırılmış arketip
  suppressedBelief: string;       // Bastırılmış inanç sistemi
  suppressionScore: number;       // 0..1 — ne kadar baskılanmış
  shadowQuote: string;            // O arketipin sesi
  integrationAdvice: string;      // Gölgeyi entegre etme tavsiyesi
  jungianLabel: string;           // Jungian terim
  conflictAxis: string;           // Hangi boyutta en büyük çatışma var
}

export interface BlindSpotResult {
  weakestDimension: string;
  weakestIndex: number;
  weakScore: number;
  deepeningQuestions: { question: string; dimension: string }[];
  insight: string;
}

// --- MOCK_RELIGIONS (99 Görüş) ile birebir senkronize 5D vektör haritası ---
const BELIEF_VECTORS: Record<string, number[]> = {
  "İslam / Geleneksel Tektanrıcılık": [0.9, 0.9, 0.9, 0.9, 0.2],
  "Hristiyanlık / İnayet ve Kurtuluş": [0.9, 0.8, 0.9, 0.9, 0.3],
  "Musevilik / Ahit ve Gelenek": [1.0, 0.9, 0.7, 0.9, 0.1],
  "Budizm / İçsel Uyanış": [0.1, 0.8, 0.8, 0.4, 0.6],
  "Hinduizm / Evrensel Döngü": [0.6, 0.9, 0.9, 0.8, 0.7],
  "Taoizm / Akış ve Uyum": [0.1, 0.5, 0.4, 0.5, 0.9],
  "Şamanizm / Doğa Ruhları": [0.5, 0.8, 0.7, 0.1, 1.0],
  "Zerdüştlük / Işık ve Karanlık": [0.8, 0.9, 0.8, 0.7, 0.4],
  "Deizm / Akılcı Yaratılış": [0.9, 0.1, 0.4, 0.1, 0.1],
  "Panteizm / Kozmik Birlik": [0.8, 0.3, 0.5, 0.1, 1.0],
  "Stoacılık / Rasyonel İrade": [0.4, 0.1, 0.2, 0.1, 0.6],
  "Seküler Hümanizm": [0.1, 0.1, 0.1, 0.1, 0.1],
  "Gnostisizm / Gizli Bilgi": [0.7, 0.7, 0.8, 0.5, 0.2],
  "Nihilizm / Kozmik Boşluk": [0.0, 0.0, 0.0, 0.0, 0.0],
  "Absürdizm / Başkaldırı": [0.1, 0.1, 0.1, 0.1, 0.2],
  "Transhümanizm": [0.1, 0.2, 0.4, 0.1, 0.1],
  "LaVeyan Satanizm": [0.1, 0.6, 0.1, 0.4, 0.1],
  "Neo-Paganizm (Wicca)": [0.4, 0.9, 0.6, 0.2, 1.0],
  "Agnostisizm": [0.3, 0.1, 0.3, 0.1, 0.3],
  "Sufizm / Evrensel Mistisizm": [0.9, 0.6, 0.8, 0.4, 0.9],
  "Varoluşçuluk / Radikal Özgürlük": [0.1, 0.1, 0.1, 0.2, 0.3],
  "Sinik Felsefe / Yalın Doğallık": [0.2, 0.1, 0.2, 0.1, 0.8],
  "Epikürizm / Bahçe Felsefesi": [0.3, 0.2, 0.1, 0.1, 0.5],
  "Hermetizm / Zihinsel Simya": [0.7, 0.6, 0.8, 0.3, 0.8],
  "Şintoizm / Doğa Ruhlarının Uyumu": [0.3, 0.9, 0.7, 0.3, 1.0],
  "İşrakilik / Nur Felsefesi": [0.85, 0.6, 0.85, 0.4, 0.7],
  "Alevi-Bektaşi Geleneği / İnsan-ı Kâmil": [0.8, 0.5, 0.7, 0.3, 0.9],
  "Pragmatizm / Yaşamsal Eylem": [0.4, 0.2, 0.2, 0.2, 0.4],
  "Panenteizm / Diyalektik Kozmik Akıl": [0.75, 0.3, 0.6, 0.2, 0.85],
  "Solipsizm / Bilinç Aynası": [0.2, 0.1, 0.3, 0.1, 0.2],
  "Zen Budizmi / Sessiz Farkındalık": [0.05, 0.75, 0.35, 0.15, 0.85],
  "Konfüçyüsçülük / Toplumsal Erdem": [0.35, 0.85, 0.25, 0.75, 0.45],
  "Sihizm / Tek Gerçek ve Hizmet": [0.95, 0.7, 0.75, 0.55, 0.65],
  "Cainizm / Mutlak Şiddetsizlik": [0.15, 0.9, 0.9, 0.65, 0.95],
  "Tengricilik / Gök ve Yer Dengesi": [0.75, 0.65, 0.65, 0.2, 0.98],
  "Yeni Platonculuk / Bir'den Taşma": [0.8, 0.35, 0.85, 0.45, 0.55],
  "Kabala / Gizli Hayat Ağacı": [0.95, 0.85, 0.85, 0.6, 0.45],
  "Pironcu Şüphecilik / Yargıdan Kaçınma": [0.25, 0.05, 0.15, 0.05, 0.45],
  "Rasyonalizm / Saf Akıl Mimarisi": [0.55, 0.05, 0.3, 0.25, 0.35],
  "Empirizm / Deneyim ve Gözlem": [0.2, 0.05, 0.1, 0.05, 0.55],
  "Romantik İdealizm / Ruhun Estetiği": [0.55, 0.4, 0.6, 0.15, 0.92],
  "Kozmik İyimserlik / Evrimsel Bilinç": [0.35, 0.2, 0.55, 0.1, 0.88],
  "Faydacı Etik / Ortak İyilik": [0.15, 0.15, 0.1, 0.35, 0.4],
  "Derin Ekoloji / Biyosentrik Varlık": [0.2, 0.4, 0.35, 0.1, 1.0],
  "Klasik Materyalizm / Madde ve Hareket": [0.02, 0.02, 0.02, 0.15, 0.5],
  "Bahailik / İnsanlığın Birliği": [0.92, 0.72, 0.85, 0.62, 0.55],
  "Ortodoks Hristiyanlık / Kadim Ayin": [0.96, 0.96, 0.94, 0.92, 0.3],
  "Protestan Reformu / İman ve Birey": [0.94, 0.48, 0.9, 0.72, 0.28],
  "Kuakerizm / İçsel Işık ve Barış": [0.82, 0.25, 0.74, 0.22, 0.65],
  "Üniteryen Evrenselcilik / Açık İnanç": [0.55, 0.42, 0.5, 0.12, 0.68],
  "Rastafaryanizm / Doğa ve Özgürlük": [0.88, 0.68, 0.72, 0.48, 0.86],
  "Druidizm / Orman Bilgeliği": [0.38, 0.78, 0.62, 0.16, 0.98],
  "Asatru / Kuzey Onuru ve Kader": [0.45, 0.74, 0.7, 0.32, 0.84],
  "Helenizm / Antik Yunan Panteonu": [0.52, 0.76, 0.58, 0.28, 0.78],
  "Kemetizm / Antik Mısır Dengesi (Ma'at)": [0.65, 0.88, 0.92, 0.6, 0.72],
  "Animizm / Her Şeyde Canlı Ruh": [0.32, 0.66, 0.64, 0.1, 0.99],
  "Mahayana Budizmi / Şefkat Yolu": [0.22, 0.82, 0.86, 0.48, 0.72],
  "Theravada Budizmi / Arı Farkındalık": [0.08, 0.88, 0.76, 0.56, 0.52],
  "Vajrayana (Tibet Budizmi) / Bilinç Dönüşümü": [0.28, 0.94, 0.9, 0.54, 0.68],
  "Advaita Vedanta / İkiliksiz Birlik": [0.72, 0.56, 0.88, 0.36, 0.88],
  "Bhakti Yolu / Sevgiyle Adanış": [0.9, 0.84, 0.88, 0.58, 0.64],
  "Mevlevilik / Sema ve Aşk Yolu": [0.92, 0.78, 0.86, 0.42, 0.82],
  "Melamilik / Gösterişsiz Gönül": [0.88, 0.28, 0.78, 0.18, 0.74],
  "Mutezile / Akıl ve Adalet Kelamı": [0.94, 0.62, 0.86, 0.42, 0.35],
  "Maturidilik / Akıl ve Nakil Dengesi": [0.95, 0.82, 0.9, 0.74, 0.38],
  "Aşkıncılık (Transandantalizm) / Doğa ve Öz Güven": [0.58, 0.28, 0.56, 0.1, 0.95],
  "Teozofi / Evrensel Kadim Bilgelik": [0.66, 0.6, 0.88, 0.34, 0.76],
  "Antropozofi / Ruhsal Bilim": [0.62, 0.58, 0.82, 0.28, 0.84],
  "Spiritüalizm / Özgür Maneviyat": [0.64, 0.44, 0.84, 0.14, 0.78],
  "Pandeizm / Evrene Dönüşen Yaratıcı": [0.78, 0.12, 0.46, 0.08, 0.86],
  "İgnostisizm / Kavram Sorgulayıcı": [0.16, 0.06, 0.14, 0.04, 0.32],
  "Apateizm / Sade Yaşama Odak": [0.22, 0.05, 0.18, 0.06, 0.42],
  "Pozitif Ateizm / Bilimsel Netlik": [0.01, 0.03, 0.02, 0.12, 0.36],
  "Agnostik Teizm / Mütevazı İnanç": [0.72, 0.36, 0.64, 0.22, 0.54],
  "Agnostik Ateizm / Açık Fikirli Kuşku": [0.14, 0.08, 0.12, 0.08, 0.46],
  "Fenomenoloji / Saf Deneyim Felsefesi": [0.26, 0.3, 0.32, 0.14, 0.58],
  "Yorumsamacılık (Hermenötik) / Anlam Sanatı": [0.44, 0.38, 0.42, 0.26, 0.52],
  "Eleştirel Akılcılık / Sınanabilir Bilgi": [0.18, 0.08, 0.14, 0.05, 0.4],
  "Erdem Etiği (Aristoteles) / Altın Orta": [0.42, 0.34, 0.36, 0.38, 0.62],
  "Ödev Etiği (Kantçılık) / Evrensel İlke": [0.56, 0.3, 0.48, 0.54, 0.34],
  "Kişiselcilik (Personalizm) / İnsan Onuru": [0.76, 0.46, 0.7, 0.44, 0.48],
  "Ubuntu Felsefesi / Biz Varız, Öyleyse Ben Varım": [0.54, 0.62, 0.56, 0.34, 0.8],
  "İkigai / Yaşam Amacı Sanatı": [0.28, 0.54, 0.34, 0.22, 0.76],
  "Wabi-Sabi / Kusurlu Güzellik": [0.2, 0.52, 0.38, 0.12, 0.92],
  "Minimalist Yaşam Felsefesi / Az Çoktur": [0.24, 0.38, 0.24, 0.16, 0.74],
  "Ekolojik Hümanizm / Dünya Vatandaşlığı": [0.26, 0.22, 0.24, 0.16, 0.9],
  "Süreç Felsefesi / Sürekli Oluş": [0.64, 0.26, 0.6, 0.14, 0.84],
  "Panpsişizm / Bilinçli Evren": [0.48, 0.24, 0.66, 0.1, 0.94],
  "Simülasyon Hipotezi / Kodlanmış Gerçeklik": [0.52, 0.1, 0.58, 0.08, 0.24],
  "Kozmizm / Yıldızlara Uzanan İnsan": [0.38, 0.26, 0.72, 0.18, 0.6],
  "Ahlaki Görecelik / Çoklu Bakış Açısı": [0.18, 0.14, 0.22, 0.06, 0.48],
  "Doğal Hukuk Felsefesi / Doğuştan Hak": [0.68, 0.36, 0.54, 0.52, 0.62],
  "Toplum Sözleşmeciliği / Ortak Akıl": [0.24, 0.22, 0.16, 0.4, 0.38],
  "Özgürlükçü Dayanışma / Otoritesiz Birlik": [0.1, 0.14, 0.12, 0.02, 0.66],
  "Komüniteryenizm / Kökler ve Topluluk": [0.62, 0.7, 0.56, 0.68, 0.54],
  "Klasik Liberal İnsancıllık / Bireysel Özgürlük": [0.3, 0.16, 0.24, 0.18, 0.42],
  "Postmodern Çoğulculuk / Çok Sesli Dünya": [0.16, 0.18, 0.2, 0.04, 0.44],
  "Hümanist Psikoloji / Kendini Gerçekleştirme": [0.34, 0.32, 0.36, 0.14, 0.66],
  "Holistik Denge Felsefesi / Beden, Zihin ve Doğa": [0.5, 0.64, 0.58, 0.26, 0.88],
};

const BELIEF_ARCHETYPES: Record<string, string> = {
  "İslam / Geleneksel Tektanrıcılık": "GELENEK MUHAFIZI",
  "Hristiyanlık / İnayet ve Kurtuluş": "MERHAMET ELÇİSİ",
  "Musevilik / Ahit ve Gelenek": "KADİM YASA KORUYUCU",
  "Budizm / İçsel Uyanış": "İÇSEL GEZGİN",
  "Hinduizm / Evrensel Döngü": "DÖNGÜNÜN BİLGESİ",
  "Taoizm / Akış ve Uyum": "AKIŞIN USTASI",
  "Şamanizm / Doğa Ruhları": "KADİM ŞAMAN",
  "Zerdüştlük / Işık ve Karanlık": "IŞIĞIN SAVAŞÇISI",
  "Deizm / Akılcı Yaratılış": "AKILCI MİMAR",
  "Panteizm / Kozmik Birlik": "KOZMİK RUH",
  "Stoacılık / Rasyonel İrade": "SARSILMAZ İRADE",
  "Seküler Hümanizm": "DÜNYEVİ AYDIN",
  "Gnostisizm / Gizli Bilgi": "GİZEMLİ BİLGE",
  "Nihilizm / Kozmik Boşluk": "HİÇLİK YOLCUSU",
  "Absürdizm / Başkaldırı": "ABSÜRT İSYANKAR",
  "Transhümanizm": "TEKNO-MİMAR",
  "LaVeyan Satanizm": "BİREYSEL ASİ",
  "Neo-Paganizm (Wicca)": "DOĞANIN BÜYÜCÜSÜ",
  "Agnostisizm": "ŞÜPHECİ GÖZLEMCİ",
  "Sufizm / Evrensel Mistisizm": "AŞKIN DERVİŞ",
  "Varoluşçuluk / Radikal Özgürlük": "ÖZGÜR VAROLUŞÇU",
  "Sinik Felsefe / Yalın Doğallık": "KİNİK BOHEM",
  "Epikürizm / Bahçe Felsefesi": "HUZUR BAHÇIVANI",
  "Hermetizm / Zihinsel Simya": "EZOTERİK SİMYACI",
  "Şintoizm / Doğa Ruhlarının Uyumu": "KUTSAL HARMONİ",
  "İşrakilik / Nur Felsefesi": "IŞIK İŞRAKİSİ",
  "Alevi-Bektaşi Geleneği / İnsan-ı Kâmil": "GÖNÜL İNSANI",
  "Pragmatizm / Yaşamsal Eylem": "PRAGMATİK EYLEMCİ",
  "Panenteizm / Diyalektik Kozmik Akıl": "EVRİLEN ZİHİN",
  "Solipsizm / Bilinç Aynası": "YALNIZ BİLİNÇ",
  "Zen Budizmi / Sessiz Farkındalık": "SESSİZ TANIK",
  "Konfüçyüsçülük / Toplumsal Erdem": "ERDEM MİMARI",
  "Sihizm / Tek Gerçek ve Hizmet": "HİZMET ERLERİ",
  "Cainizm / Mutlak Şiddetsizlik": "AHİMSA KORUYUCUSU",
  "Tengricilik / Gök ve Yer Dengesi": "GÖK BİLGE",
  "Yeni Platonculuk / Bir'den Taşma": "BİR'İN ARAYICISI",
  "Kabala / Gizli Hayat Ağacı": "SEMBOL OKUYUCU",
  "Pironcu Şüphecilik / Yargıdan Kaçınma": "SAKİN ŞÜPHECİ",
  "Rasyonalizm / Saf Akıl Mimarisi": "AKIL MİMARI",
  "Empirizm / Deneyim ve Gözlem": "GÖZLEMCİ BİLGE",
  "Romantik İdealizm / Ruhun Estetiği": "ESTETİK SEZGİ",
  "Kozmik İyimserlik / Evrimsel Bilinç": "KOZMİK KAŞİF",
  "Faydacı Etik / Ortak İyilik": "ORTAK İYİCİ",
  "Derin Ekoloji / Biyosentrik Varlık": "YERYÜZÜ BEKÇİSİ",
  "Klasik Materyalizm / Madde ve Hareket": "BERRAK MATERYALİST",
  "Bahailik / İnsanlığın Birliği": "BİRLİK ELÇİSİ",
  "Ortodoks Hristiyanlık / Kadim Ayin": "KADİM AYİN BEKÇİSİ",
  "Protestan Reformu / İman ve Birey": "REFORM YOLCUSU",
  "Kuakerizm / İçsel Işık ve Barış": "SESSİZ BARIŞÇI",
  "Üniteryen Evrenselcilik / Açık İnanç": "AÇIK KAPI BİLGE",
  "Rastafaryanizm / Doğa ve Özgürlük": "ÖZGÜR RUH YOLCUSU",
  "Druidizm / Orman Bilgeliği": "ORMAN BİLGESİ",
  "Asatru / Kuzey Onuru ve Kader": "KUZEY SAVAŞÇISI",
  "Helenizm / Antik Yunan Panteonu": "OLİMPOS GÖZCÜSÜ",
  "Kemetizm / Antik Mısır Dengesi (Ma'at)": "MAAT DENGECİSİ",
  "Animizm / Her Şeyde Canlı Ruh": "CANLI EVREN RUHU",
  "Mahayana Budizmi / Şefkat Yolu": "ŞEFKAT YOLCUSU",
  "Theravada Budizmi / Arı Farkındalık": "DURU GÖZLEMCİ",
  "Vajrayana (Tibet Budizmi) / Bilinç Dönüşümü": "TİBET BİLGESİ",
  "Advaita Vedanta / İkiliksiz Birlik": "BİRLİK KÂŞİFİ",
  "Bhakti Yolu / Sevgiyle Adanış": "GÖNÜL ADANMIŞI",
  "Mevlevilik / Sema ve Aşk Yolu": "SEMA DERVİŞİ",
  "Melamilik / Gösterişsiz Gönül": "GİZLİ GÖNÜL ERİ",
  "Mutezile / Akıl ve Adalet Kelamı": "AKILCI MÜTEFEKKİR",
  "Maturidilik / Akıl ve Nakil Dengesi": "DENGELİ ALİM",
  "Aşkıncılık (Transandantalizm) / Doğa ve Öz Güven": "DOĞA SEZGİCİSİ",
  "Teozofi / Evrensel Kadim Bilgelik": "KADİM ARAŞTIRMACI",
  "Antropozofi / Ruhsal Bilim": "RUHSAL MİMAR",
  "Spiritüalizm / Özgür Maneviyat": "ÖZGÜR MANEVİYATÇI",
  "Pandeizm / Evrene Dönüşen Yaratıcı": "EVRENSEL YARATILIŞÇI",
  "İgnostisizm / Kavram Sorgulayıcı": "KAVRAM SORGULAYICI",
  "Apateizm / Sade Yaşama Odak": "SADE YAŞAMCI",
  "Pozitif Ateizm / Bilimsel Netlik": "BİLİMSEL NETLİK",
  "Agnostik Teizm / Mütevazı İnanç": "MÜTEVAZI İNANAN",
  "Agnostik Ateizm / Açık Fikirli Kuşku": "AÇIK FİKİRLİ KUŞKUCU",
  "Fenomenoloji / Saf Deneyim Felsefesi": "BİLİNÇ GÖZLEMCİSİ",
  "Yorumsamacılık (Hermenötik) / Anlam Sanatı": "ANLAM USTASI",
  "Eleştirel Akılcılık / Sınanabilir Bilgi": "BİLİMSEL ELEŞTİRMEN",
  "Erdem Etiği (Aristoteles) / Altın Orta": "ALTIN ORTA BİLGESİ",
  "Ödev Etiği (Kantçılık) / Evrensel İlke": "İLKE MİMARI",
  "Kişiselcilik (Personalizm) / İnsan Onuru": "ONUR SAVUNUCUSU",
  "Ubuntu Felsefesi / Biz Varız, Öyleyse Ben Varım": "DAYANIŞMA RUHU",
  "İkigai / Yaşam Amacı Sanatı": "AMAÇ USTASI",
  "Wabi-Sabi / Kusurlu Güzellik": "SADELİK SANATÇISI",
  "Minimalist Yaşam Felsefesi / Az Çoktur": "YALIN YAŞAMCI",
  "Ekolojik Hümanizm / Dünya Vatandaşlığı": "DÜNYA VATANDAŞI",
  "Süreç Felsefesi / Sürekli Oluş": "OLUŞ FİLOZOFU",
  "Panpsişizm / Bilinçli Evren": "BİLİNÇLİ EVREN KAŞİFİ",
  "Simülasyon Hipotezi / Kodlanmış Gerçeklik": "GERÇEKLİK KODLAYICI",
  "Kozmizm / Yıldızlara Uzanan İnsan": "YILDIZ ÖNCÜSÜ",
  "Ahlaki Görecelik / Çoklu Bakış Açısı": "ÇOKLU BAKIŞÇI",
  "Doğal Hukuk Felsefesi / Doğuştan Hak": "DOĞAL ADALETÇİ",
  "Toplum Sözleşmeciliği / Ortak Akıl": "ORTAK AKIL MİMARI",
  "Özgürlükçü Dayanışma / Otoritesiz Birlik": "ÖZGÜR DAYANIŞMACI",
  "Komüniteryenizm / Kökler ve Topluluk": "TOPLULUK BAĞCISI",
  "Klasik Liberal İnsancıllık / Bireysel Özgürlük": "ÖZGÜRLÜK SAVUNUCUSU",
  "Postmodern Çoğulculuk / Çok Sesli Dünya": "ÇOK SESLİ DÜŞÜNÜR",
  "Hümanist Psikoloji / Kendini Gerçekleştirme": "İÇSEL GELİŞİMCİ",
  "Holistik Denge Felsefesi / Beden, Zihin ve Doğa": "BÜTÜNSEL DENGECİ",
};

const SHADOW_QUOTES: Record<string, string> = {
  'GELENEK MUHAFIZI': '"Belki de o katı kuralların altında, özgür kalmayı yitirmiş bir ruh yatıyor."',
  'MERHAMET ELÇİSİ': '"Kendini yitirene kadar herkesi affetmek, aslında korkudan kaçmaktır."',
  'KADİM YASA KORUYUCU': '"Ya kuralların seni değil, sen kuralları korumak zorundaysan?"',
  'İÇSEL GEZGİN': '"Her şeyden vazgeçip nirvana arayan bir ruh, aslında acıdan kaçıyor olabilir."',
  'DÖNGÜNÜN BİLGESİ': '"Karma deyin, kader deyin... sonunda hep bir başkası sorumlu oluyor."',
  'AKIŞIN USTASI': '"Akışa teslim olmak ile sorumluluktan kaçmak arasındaki fark nerede?"',
  'KADİM ŞAMAN': '"Ruhlarla konuşmak ne kadar rahatlatıcı; insanlarla konuşmak bir o kadar zor."',
  'IŞIĞIN SAVAŞÇISI': '"Her şeyi iyi ve kötü diye bölmek, düşünmekten daha kolay bir yoldur."',
  'AKILCI MİMAR': '"Tanrı\u2019yı matematiğe indirgemek, belki de O\u2019nu sevmekten korktuğun için."',
  'KOZMİK RUH': '"Evrenle bir olduğunu hissedersin ama yalnızlıktan bir türlü kurtulamazsın."',
  'SARSILMAZ İRADE': '"Sarsılmaz görünmek için kırılganlığını ne zamandır gömmüşsün içine?"',
  'DÜNYEVİ AYDIN': '"Bilim her şeyi açıklıyor diyorsun; peki o açıklanamaz yalnızlığı ne yapıyorsun?"',
  'GİZEMLİ BİLGE': '"Herkesin uyuduğunu düşünmek, aslında üstün olmak ihtiyacını gizliyor."',
  'HİÇLİK YOLCUSU': '"Her şeyin anlamsız olduğunu bu kadar ısrarlı kanıtlamak da bir tür anlam arayışı."',
  'ABSÜRT İSYANKAR': '"İsyanını gülümseyerek sürdürmek güzel; ama içindeki çığlığı ne zaman duyacaksın?"',
  'TEKNO-MİMAR': '"Ölümü çözmeye çalışırken, şu anı yaşamayı unutuyor musun?"',
  'BİREYSEL ASİ': '"Egona tapman, aslında reddettiğin toplumun içinde olmak istemenin tersten ifadesi."',
  'DOĞANIN BÜYÜCÜSÜ': '"Doğayla bu kadar bütünleşmek, insan bağlarının ağırlığından kaçmak mı?"',
  'ŞÜPHECİ GÖZLEMCİ': '"Bilmiyorum demek erdemdir; ama bazen kararlılıktan kaçmak için de kullanılır."',
  'AŞKIN DERVİŞ': '"İlahi aşkta erimeyi arayan bir kalp, insani ilişkilerde neden bu kadar zorlanıyor?"',
};

const SHADOW_INTEGRATION: Record<string, string> = {
  'GELENEK MUHAFIZI': 'Geleneğin güzelliğini reddetme; ama kuralların altındaki özgür ruhu da küçümseme. Teslimiyetin gerçek anlamını sorgula.',
  'HİÇLİK YOLCUSU': 'Nihilizm bir varıştır, ancak aynı zamanda yeni bir başlangıcın kapısı. Anlamsızlıkla barışmak onu kucaklamaktır.',
  'TEKNO-MİMAR': 'Geleceği inşa ederken bu anı yaşa. Teknoloji araç; anlam hâlâ senin içinde.',
  'DOĞANIN BÜYÜCÜSÜ': 'Doğa sana ev, insanlar sana ayna. İkisinden de kaçma.',
  'GİZEMLİ BİLGE': 'Bilgeliğini paylaşmak seni küçümsemez; aksine onu büyütür.',
  'AKILCI MİMAR': 'Matematik kadar sezgini de duy. Evrenin tüm sırları sadece formüllerde değil.',
  'AKIŞIN USTASI': 'Bazen akan suyun bile yatağını seçtiğini unut. Seçimsizlik de bir seçimdir.',
  'BİREYSEL ASİ': 'Bireyselliğin en güçlü ifadesi özgürlüktür; ama gerçek özgürlük bağlanmayı da içerir.',
  'SARSILMAZ İRADE': 'Kırılganlığını kabul etmek zayıflık değil, en derin cesaret biçimidir.',
  'MERHAMET ELÇİSİ': 'Önce kendine şefkat göster. Boş bir kap başkalarına su veremez.',
};

const DIMENSION_LABELS_SHADOW = ['Tektanrıcılık', 'Ritüelizm', 'Ölüm Sonrası', 'Dogmatizm', 'Doğa/Panteizm'];

// Öklid mesafesi hesapla
const euclidean = (a: number[], b: number[]): number => {
  return Math.sqrt(a.reduce((sum, val, i) => sum + Math.pow(val - (b[i] ?? 0.5), 2), 0));
};

export const computeShadowSelf = (userVector: number[], primaryBelief: string): ShadowSelf => {
  let maxDistance = -1;
  let suppressedBelief = '';

  for (const [belief, vec] of Object.entries(BELIEF_VECTORS)) {
    if (belief === primaryBelief) continue;
    const dist = euclidean(userVector, vec);
    if (dist > maxDistance) {
      maxDistance = dist;
      suppressedBelief = belief;
    }
  }

  const suppressedArchetype = BELIEF_ARCHETYPES[suppressedBelief] ?? 'BİLİNMEYEN ARKETIP';
  const suppressionScore = Math.min(1, maxDistance / 2.24); // max ~2.24 (5D uzayında max mesafe)

  // En büyük zıtlık boyutu
  const suppressedVec = BELIEF_VECTORS[suppressedBelief] ?? [0.5, 0.5, 0.5, 0.5, 0.5];
  const diffs = userVector.map((v, i) => Math.abs(v - suppressedVec[i]));
  const conflictIdx = diffs.indexOf(Math.max(...diffs));
  const conflictAxis = DIMENSION_LABELS_SHADOW[conflictIdx];

  const shadowQuote = SHADOW_QUOTES[suppressedArchetype] ?? '"İçindeki o ses susturulamaz."';
  const integrationAdvice = SHADOW_INTEGRATION[suppressedArchetype] ??
    'Reddettiğin o düşünceyle bir kez tam olarak yüzleş. Sadece bak, hükmetme.';

  // Jungian etiket
  let jungianLabel = 'Persona Maskesi';
  if (suppressionScore > 0.8) jungianLabel = 'Derin Gölge';
  else if (suppressionScore > 0.6) jungianLabel = 'Aktif Gölge';
  else if (suppressionScore > 0.4) jungianLabel = 'Latent Gölge';

  return {
    suppressedArchetype,
    suppressedBelief,
    suppressionScore,
    shadowQuote,
    integrationAdvice,
    jungianLabel,
    conflictAxis
  };
};

// ================================================================
// KÖR NOKTA SKORU (Blind Spot Engine)
// ================================================================

const BLIND_SPOT_QUESTIONS: Record<number, { question: string; dimension: string }[]> = {
  0: [ // Tektanrıcılık
    { question: 'Evrende bilinçli bir düzenin matematiksel olarak olduğuna inanır mısın, yoksa salt kaos mu var?', dimension: 'Tektanrıcılık' },
    { question: 'Tanrı kavramı sana güven verir mi, yoksa özgürlüğünü kısıtlayan bir kural mı gibi gelir?', dimension: 'Tektanrıcılık' },
    { question: 'Kâinatın, tesadüfen değil de tasarlanmış olduğu fikri seni etkilemez mi?', dimension: 'Tektanrıcılık' },
    { question: "Hiç Tanrı'ya dua ettikten sonra gerçekten dinlenildiğini hissettin mi?", dimension: 'Tektanrıcılık' },
    { question: 'Eğer Tanrı yoksa, ahlak evrensel bir temele sahip olabilir mi?', dimension: 'Tektanrıcılık' },
  ],
  1: [ // Ritüelizm
    { question: 'Tekrar eden bir ritüel (sabah kahve, dua, yürüyüş) seni nasıl dönüştürüyor?', dimension: 'Ritüelizm' },
    { question: 'Toplu bir ibadet ya da kutlamada hiç kozmik bir bütünlük hissettin mi?', dimension: 'Ritüelizm' },
    { question: 'Bedensel bir ritüelin (oruç, meditasyon, secde) zihni değiştirdiğine inanıyor musun?', dimension: 'Ritüelizm' },
    { question: 'Neden bazı günler tüm rutinlerin çöktüğünde kendini eksik hissedersin?', dimension: 'Ritüelizm' },
    { question: 'Kutsal sayılan bir mekâna girdiğinde gerçekten farklı bir enerji hissediyor musun?', dimension: 'Ritüelizm' },
  ],
  2: [ // Ölüm Sonrası
    { question: 'Öldükten sonra bilincinin tamamen söneceğini düşünmek seni nasıl hissettiriyor?', dimension: 'Ölüm Sonrası' },
    { question: 'Hiç yaşamının sanki daha önce de yaşanmış gibi geldiği bir an oldu mu?', dimension: 'Ölüm Sonrası' },
    { question: 'Ölümü düşündüğünde çoğunlukla korku mu, merak mı, yoksa huzur mu hissediyorsun?', dimension: 'Ölüm Sonrası' },
    { question: 'Kaybettiğin biriyle başka bir formda yeniden buluşacağına gerçekten inanıyor musun?', dimension: 'Ölüm Sonrası' },
    { question: 'Hesap günü fikri sana adalet mi, yoksa korku mu aşılar?', dimension: 'Ölüm Sonrası' },
  ],
  3: [ // Dogmatizm
    { question: 'Binlerce yıllık kutsal metinlere olan güvenin, kendi aklına olan güveninden fazla mı?', dimension: 'Dogmatizm' },
    { question: 'Hiç çok sevdiğin bir inancının yanlış olduğunu kanıtlayan bir şey gördün mü? Ne hissettin?', dimension: 'Dogmatizm' },
    { question: 'Toplumun sana aşıladığı ahlaki kurallar, gerçekten kendi değerlerin mi?', dimension: 'Dogmatizm' },
    { question: 'Bir inancı sorgulamak onu zayıflatır mı, yoksa güçlendirir mi?', dimension: 'Dogmatizm' },
    { question: 'Dogmasız bir dünyada insanlar daha ahlaklı mı, daha kaotik mi olurdu?', dimension: 'Dogmatizm' },
  ],
  4: [ // Doğa/Panteizm
    { question: 'Ormanın ortasında ya da deniz kenarında gerçekten "daha büyük bir şeyin parçası" hissettin mi?', dimension: 'Doğa/Panteizm' },
    { question: 'Bir hayvanın gözüne bakınca, orada seninkiyle eş değer bir bilinç gördün mü?', dimension: 'Doğa/Panteizm' },
    { question: 'Vücudundaki atomların yıldızlardan geldiği gerçeği seni nasıl etkiliyor?', dimension: 'Doğa/Panteizm' },
    { question: 'Tanrı doğanın kendisiyse, o zaman bir kütüphaneyi yıkmak bir günahtan daha büyük günah mı?', dimension: 'Doğa/Panteizm' },
    { question: 'Teknoloji mi doğaya en yakın olandır, yoksa doğa mı her şeyden önce gelir?', dimension: 'Doğa/Panteizm' },
  ],
};

const BLIND_SPOT_INSIGHTS: string[] = [
  'Bu boyuttaki zayıflığın aslında bir kapı. Merak etmek, cevap bulmaktan daha kıymetlidir.',
  'Bilincin bu eksende henüz tam derinliğine inmemiş. Bu soruları bekletme, birlikte çöz.',
  'Farkında bile olmasan bu boyut seni en çok zorluyor. Yüzleşmek özgürleştirir.',
  'En sağlam binalar en zayıf temeli güçlendirerek yükselir. Senin için de öyle.',
];

export const computeBlindSpot = (vector5d: number[]): BlindSpotResult => {
  const weakestIndex = vector5d.indexOf(Math.min(...vector5d));
  const weakestDimension = DIMENSION_LABELS_SHADOW[weakestIndex];
  const weakScore = vector5d[weakestIndex];
  const deepeningQuestions = BLIND_SPOT_QUESTIONS[weakestIndex] ?? [];
  const insight = BLIND_SPOT_INSIGHTS[weakestIndex % BLIND_SPOT_INSIGHTS.length];

  return { weakestDimension, weakestIndex, weakScore, deepeningQuestions, insight };
};

// ================================================================
// SHADOW PARADOX (eski shadow.ts mantığı buraya taşındı)
// ================================================================

export const analyzeShadowParadox = (v: number[]): ShadowParadox => {
  const tek = v[0] ?? 0.5;
  const rit = v[1] ?? 0.5;
  const olum = v[2] ?? 0.5;
  const dogma = v[3] ?? 0.5;
  const doga = v[4] ?? 0.5;

  if (dogma <= 0.40 && (olum >= 0.58 || doga >= 0.70)) {
    return {
      title: 'Hüzünlü Materyalist',
      subtitle: 'Akıl ile Kalbin Çatışması',
      tension: 'Akılcı Şüphe vs. Anlam Arayışı',
      analysis:
        'Zihnin bilime ve somut gerçekliğe teslim; dogmatik masalları ve kör inançları net bir şekilde reddediyorsun. Fakat bilinçaltın ölüm karşısında yok oluş fikrini kabul etmekte zorlanıyor ve evrenle açıklanamaz bir kozmik bağ arıyor. Aklın \'madde biterse her şey biter\' derken, içindeki bir ses evrenin bu kadar sıradan olamayacağını fısıldıyor.',
      advice:
        'Bu bir zayıflık değil, derin bir varoluşsal lütuftur. Bilimi aklının kılavuzu, doğanın gizemini ise kalbinin tapınağı yap.',
    };
  }

  if (tek <= 0.40 && (rit >= 0.55 || doga >= 0.65)) {
    return {
      title: 'Dinsiz Derviş',
      subtitle: 'Kuralsız Huzur Arayışı',
      tension: 'Özgür İnanç vs. Huzurlu Ritüel İhtiyacı',
      analysis:
        'Geleneksel tanrı kavramına ve göksel bir yargıca inanmıyorsun; fakat bir tapınağın loş dinginliğini, tütsü kokusunu, meditatif derinliği ve doğayla bir olma ritüelini derinden arzuluyorsun. Kiliseye veya camiye değil, bizzat varoluşun kendi nefesine secde eden bir pagan duyarlılığı taşıyorsun.',
      advice:
        'İnançsız olmak ruhsuz olmak demek değildir. Kendi kişisel meditasyon ritüellerini ve orman yürüyüşlerini kutsal ibadetin olarak gör.',
    };
  }

  if (tek >= 0.55 && dogma <= 0.35) {
    return {
      title: 'Spinoza\'nın Gezgini',
      subtitle: 'Kalıpları Aşan Özgür Zihin',
      tension: 'Evrendeki Düzen vs. Katı Kurallara Mesafe',
      analysis:
        'Evrende akıl almaz bir geometri, matematiksel bir intizam ve yüksek bir zeka olduğunu seziyorsun. Fakat insanların yazdığı kutsal kitapları, cehennem tehditlerini ve kuralcı din adamlarını kesin bir tavırla reddediyorsun. Sen tanrıyı gökte bir kral değil, doğanın ve evrenin kendisi olarak görüyorsun.',
      advice:
        'Korku temelli dinlerin seni soğutmasına izin verme. Senin ibadetin, evrenin yasalarını anlamak ve doğanın ahengini seyretmektir.',
    };
  }

  if (tek <= 0.35 && olum <= 0.35) {
    return {
      title: 'Absürdün Kahramanı',
      subtitle: 'Anlamsızlığa Rağmen Gülümseyen Bilinç',
      tension: 'Hiçlik Gerçeği vs. Yaşama Tutkusu',
      analysis:
        'Evrenin soğuk, sessiz ve bize tamamen kayıtsız olduğunu biliyorsun. Ölümün nihai bir nokta olduğunun farkındasın. Fakat bu seni depresyona değil, inanılmaz bir özgürlüğe götürüyor. Albert Camus gibi, evrenin boşluğuna inat kendi ahlakını ve anlamını bir meşale gibi karanlığa dikiyorsun.',
      advice:
        'Anlam hazır verilmez; anlam bir sanat eseri gibi senin tarafında yaratılır. Boşluk senin tuvalindir, özgürce boya.',
    };
  }

  return {
    title: 'Özgür Arayıcı',
    subtitle: 'Akıl ve Sezginin Dengesi',
    tension: 'Mantık vs. İçsel Sezgi',
    analysis:
      'Zihnin tek bir ideolojiye veya inanç kafesine sığmayı reddediyor. Bir yanın rasyonel ve kuşkucu, diğer yanın ise varoluşun ardındaki derin gizeme karşı güçlü bir saygı besliyor. Kutuplar arasında gidip gelmek seni kararsız değil, çok boyutlu ve dikkatli bir gözlemci kılıyor.',
    advice:
      'Kendini tek bir kalıba sokmaya zorlama. Sen sabit bir nokta değil, sürekli genişleyen bir kozmik nehirsin.',
  };
};

/**
 * Backend uyurken veya geciktiğinde 5D vektörden anında yerel inanç eşleştirmesi hesaplar.
 */
export const computeLocalBeliefMatch = (vector5d: number[]) => {
  const safe = [0, 1, 2, 3, 4].map((i) =>
    typeof vector5d?.[i] === 'number' && !Number.isNaN(vector5d[i])
      ? Math.max(0, Math.min(1, vector5d[i]))
      : 0.5
  );

  const scored = Object.entries(BELIEF_VECTORS).map(([name, base]) => {
    const dist = Math.sqrt(
      safe.reduce((acc, v, idx) => acc + Math.pow(v - base[idx], 2), 0)
    );
    const maxDist = Math.sqrt(5);
    const similarity = Math.max(0, 1 - dist / maxDist);
    return {
      name,
      base,
      percentage: Math.round(similarity * 10000) / 100,
      archetype: BELIEF_ARCHETYPES[name] || 'KOZMİK YOLCU',
    };
  });

  scored.sort((a, b) => b.percentage - a.percentage);
  const top = scored[0];
  const secondary_matches = scored.slice(1, 11).map((s) => ({
    name: s.name,
    percentage: s.percentage,
  }));

  return {
    similarity_percentage: top.percentage,
    belief_name: top.name,
    description: `Verdiğin cevaplara göre düşünce yapınla en yüksek uyumu gösteren görüş.`,
    belief_base_vector: top.base,
    secondary_matches,
    details: `${top.name}, verdiğin yanıtların 5 boyutlu ağırlık merkeziyle en yakın örtüşen düşünsel yaklaşımdır.`,
    figures: [],
    quotes: [],
    daily_reflection: 'Bugün karar verirken alışkanlıklarınla kendi öz değerlerin arasındaki farkı sakinlikle gözlemle.',
    archetype: top.archetype,
    books: [],
    movies: [],
    extended_essay: [],
  };
};
