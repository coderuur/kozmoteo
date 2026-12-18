export type DstRule = 'TR' | 'EU' | 'US' | 'AU' | 'NONE';

export interface WorldCity {
  name: string;
  lat: number;
  lon: number;
  baseOffset: number; // Standart (kış) UTC farkı (saat)
  dstRule: DstRule;
}

export interface WorldCountry {
  code: string;
  name: string;
  cities: WorldCity[];
}

// Türkiye'nin 81 ilinin tamamı (alfabetik sıralı, gerçek koordinatlarla)
const TURKEY_81_PROVINCES: WorldCity[] = [
  { name: 'Adana', lat: 37.0, lon: 35.3213, baseOffset: 2, dstRule: 'TR' },
  { name: 'Adıyaman', lat: 37.7648, lon: 38.2786, baseOffset: 2, dstRule: 'TR' },
  { name: 'Afyonkarahisar', lat: 38.7507, lon: 30.5567, baseOffset: 2, dstRule: 'TR' },
  { name: 'Ağrı', lat: 39.7191, lon: 43.0503, baseOffset: 2, dstRule: 'TR' },
  { name: 'Aksaray', lat: 38.3687, lon: 34.037, baseOffset: 2, dstRule: 'TR' },
  { name: 'Amasya', lat: 40.6499, lon: 35.8353, baseOffset: 2, dstRule: 'TR' },
  { name: 'Ankara', lat: 39.9334, lon: 32.8597, baseOffset: 2, dstRule: 'TR' },
  { name: 'Antalya', lat: 36.8969, lon: 30.7133, baseOffset: 2, dstRule: 'TR' },
  { name: 'Ardahan', lat: 41.1105, lon: 42.7022, baseOffset: 2, dstRule: 'TR' },
  { name: 'Artvin', lat: 41.1828, lon: 41.8183, baseOffset: 2, dstRule: 'TR' },
  { name: 'Aydın', lat: 37.856, lon: 27.8416, baseOffset: 2, dstRule: 'TR' },
  { name: 'Balıkesir', lat: 39.6484, lon: 27.8826, baseOffset: 2, dstRule: 'TR' },
  { name: 'Bartın', lat: 41.6344, lon: 32.3375, baseOffset: 2, dstRule: 'TR' },
  { name: 'Batman', lat: 37.8812, lon: 41.1351, baseOffset: 2, dstRule: 'TR' },
  { name: 'Bayburt', lat: 40.2552, lon: 40.2249, baseOffset: 2, dstRule: 'TR' },
  { name: 'Bilecik', lat: 40.1451, lon: 29.9799, baseOffset: 2, dstRule: 'TR' },
  { name: 'Bingöl', lat: 38.8855, lon: 40.4966, baseOffset: 2, dstRule: 'TR' },
  { name: 'Bitlis', lat: 38.4006, lon: 42.1095, baseOffset: 2, dstRule: 'TR' },
  { name: 'Bolu', lat: 40.735, lon: 31.6061, baseOffset: 2, dstRule: 'TR' },
  { name: 'Burdur', lat: 37.7203, lon: 30.2908, baseOffset: 2, dstRule: 'TR' },
  { name: 'Bursa', lat: 40.1885, lon: 29.061, baseOffset: 2, dstRule: 'TR' },
  { name: 'Çanakkale', lat: 40.1553, lon: 26.4142, baseOffset: 2, dstRule: 'TR' },
  { name: 'Çankırı', lat: 40.6013, lon: 33.6134, baseOffset: 2, dstRule: 'TR' },
  { name: 'Çorum', lat: 40.5506, lon: 34.9556, baseOffset: 2, dstRule: 'TR' },
  { name: 'Denizli', lat: 37.7765, lon: 29.0864, baseOffset: 2, dstRule: 'TR' },
  { name: 'Diyarbakır', lat: 37.9144, lon: 40.2306, baseOffset: 2, dstRule: 'TR' },
  { name: 'Düzce', lat: 40.8438, lon: 31.1565, baseOffset: 2, dstRule: 'TR' },
  { name: 'Edirne', lat: 41.6771, lon: 26.5557, baseOffset: 2, dstRule: 'TR' },
  { name: 'Elazığ', lat: 38.681, lon: 39.2264, baseOffset: 2, dstRule: 'TR' },
  { name: 'Erzincan', lat: 39.75, lon: 39.5, baseOffset: 2, dstRule: 'TR' },
  { name: 'Erzurum', lat: 39.9055, lon: 41.2658, baseOffset: 2, dstRule: 'TR' },
  { name: 'Eskişehir', lat: 39.7767, lon: 30.5206, baseOffset: 2, dstRule: 'TR' },
  { name: 'Gaziantep', lat: 37.0662, lon: 37.3833, baseOffset: 2, dstRule: 'TR' },
  { name: 'Giresun', lat: 40.9128, lon: 38.3895, baseOffset: 2, dstRule: 'TR' },
  { name: 'Gümüşhane', lat: 40.4603, lon: 39.4814, baseOffset: 2, dstRule: 'TR' },
  { name: 'Hakkâri', lat: 37.5744, lon: 43.7408, baseOffset: 2, dstRule: 'TR' },
  { name: 'Hatay', lat: 36.2023, lon: 36.1613, baseOffset: 2, dstRule: 'TR' },
  { name: 'Iğdır', lat: 39.9167, lon: 44.0333, baseOffset: 2, dstRule: 'TR' },
  { name: 'Isparta', lat: 37.7648, lon: 30.5566, baseOffset: 2, dstRule: 'TR' },
  { name: 'İstanbul', lat: 41.0082, lon: 28.9784, baseOffset: 2, dstRule: 'TR' },
  { name: 'İzmir', lat: 38.4237, lon: 27.1428, baseOffset: 2, dstRule: 'TR' },
  { name: 'Kahramanmaraş', lat: 37.5858, lon: 36.9371, baseOffset: 2, dstRule: 'TR' },
  { name: 'Karabük', lat: 41.2061, lon: 32.6204, baseOffset: 2, dstRule: 'TR' },
  { name: 'Karaman', lat: 37.1759, lon: 33.2287, baseOffset: 2, dstRule: 'TR' },
  { name: 'Kars', lat: 40.6013, lon: 43.0975, baseOffset: 2, dstRule: 'TR' },
  { name: 'Kastamonu', lat: 41.3887, lon: 33.7827, baseOffset: 2, dstRule: 'TR' },
  { name: 'Kayseri', lat: 38.7312, lon: 35.4787, baseOffset: 2, dstRule: 'TR' },
  { name: 'Kırıkkale', lat: 39.8468, lon: 33.5153, baseOffset: 2, dstRule: 'TR' },
  { name: 'Kırklareli', lat: 41.7333, lon: 27.2167, baseOffset: 2, dstRule: 'TR' },
  { name: 'Kırşehir', lat: 39.1425, lon: 34.1709, baseOffset: 2, dstRule: 'TR' },
  { name: 'Kilis', lat: 36.7184, lon: 37.1212, baseOffset: 2, dstRule: 'TR' },
  { name: 'Kocaeli', lat: 40.7654, lon: 29.9408, baseOffset: 2, dstRule: 'TR' },
  { name: 'Konya', lat: 37.8746, lon: 32.4932, baseOffset: 2, dstRule: 'TR' },
  { name: 'Kütahya', lat: 39.4167, lon: 29.9833, baseOffset: 2, dstRule: 'TR' },
  { name: 'Malatya', lat: 38.3552, lon: 38.3095, baseOffset: 2, dstRule: 'TR' },
  { name: 'Manisa', lat: 38.6191, lon: 27.4289, baseOffset: 2, dstRule: 'TR' },
  { name: 'Mardin', lat: 37.3212, lon: 40.7245, baseOffset: 2, dstRule: 'TR' },
  { name: 'Mersin', lat: 36.8121, lon: 34.6415, baseOffset: 2, dstRule: 'TR' },
  { name: 'Muğla', lat: 37.2153, lon: 28.3636, baseOffset: 2, dstRule: 'TR' },
  { name: 'Muş', lat: 38.7432, lon: 41.5064, baseOffset: 2, dstRule: 'TR' },
  { name: 'Nevşehir', lat: 38.6244, lon: 34.7239, baseOffset: 2, dstRule: 'TR' },
  { name: 'Niğde', lat: 37.9667, lon: 34.6833, baseOffset: 2, dstRule: 'TR' },
  { name: 'Ordu', lat: 40.9839, lon: 37.8764, baseOffset: 2, dstRule: 'TR' },
  { name: 'Osmaniye', lat: 37.0742, lon: 36.2478, baseOffset: 2, dstRule: 'TR' },
  { name: 'Rize', lat: 41.0201, lon: 40.5234, baseOffset: 2, dstRule: 'TR' },
  { name: 'Sakarya', lat: 40.7569, lon: 30.3781, baseOffset: 2, dstRule: 'TR' },
  { name: 'Samsun', lat: 41.2867, lon: 36.33, baseOffset: 2, dstRule: 'TR' },
  { name: 'Siirt', lat: 37.9333, lon: 41.95, baseOffset: 2, dstRule: 'TR' },
  { name: 'Sinop', lat: 42.0231, lon: 35.1531, baseOffset: 2, dstRule: 'TR' },
  { name: 'Sivas', lat: 39.7477, lon: 37.0179, baseOffset: 2, dstRule: 'TR' },
  { name: 'Şanlıurfa', lat: 37.1674, lon: 38.7955, baseOffset: 2, dstRule: 'TR' },
  { name: 'Şırnak', lat: 37.5164, lon: 42.4611, baseOffset: 2, dstRule: 'TR' },
  { name: 'Tekirdağ', lat: 40.9833, lon: 27.5167, baseOffset: 2, dstRule: 'TR' },
  { name: 'Tokat', lat: 40.3167, lon: 36.55, baseOffset: 2, dstRule: 'TR' },
  { name: 'Trabzon', lat: 41.0027, lon: 39.7168, baseOffset: 2, dstRule: 'TR' },
  { name: 'Tunceli', lat: 39.1079, lon: 39.5401, baseOffset: 2, dstRule: 'TR' },
  { name: 'Uşak', lat: 38.6823, lon: 29.4082, baseOffset: 2, dstRule: 'TR' },
  { name: 'Van', lat: 38.4891, lon: 43.4089, baseOffset: 2, dstRule: 'TR' },
  { name: 'Yalova', lat: 40.65, lon: 29.2667, baseOffset: 2, dstRule: 'TR' },
  { name: 'Yozgat', lat: 39.8181, lon: 34.8147, baseOffset: 2, dstRule: 'TR' },
  { name: 'Zonguldak', lat: 41.4564, lon: 31.7987, baseOffset: 2, dstRule: 'TR' },
];

export const WORLD_COUNTRIES: WorldCountry[] = [
  {
    code: 'TR',
    name: 'Türkiye',
    cities: TURKEY_81_PROVINCES,
  },
  {
    code: 'CY-N',
    name: 'Kuzey Kıbrıs (KKTC)',
    cities: [
      { name: 'Lefkoşa', lat: 35.1856, lon: 33.3823, baseOffset: 2, dstRule: 'EU' },
      { name: 'Gazimağusa', lat: 35.125, lon: 33.9417, baseOffset: 2, dstRule: 'EU' },
      { name: 'Girne', lat: 35.3364, lon: 33.3192, baseOffset: 2, dstRule: 'EU' },
      { name: 'Güzelyurt', lat: 35.1986, lon: 32.9933, baseOffset: 2, dstRule: 'EU' },
      { name: 'İskele', lat: 35.2875, lon: 33.8917, baseOffset: 2, dstRule: 'EU' },
    ],
  },
  {
    code: 'AZ',
    name: 'Azerbaycan',
    cities: [
      { name: 'Bakü', lat: 40.4093, lon: 49.8671, baseOffset: 4, dstRule: 'NONE' },
      { name: 'Gence', lat: 40.6828, lon: 46.3606, baseOffset: 4, dstRule: 'NONE' },
      { name: 'Sumgayıt', lat: 40.5855, lon: 49.6317, baseOffset: 4, dstRule: 'NONE' },
      { name: 'Nahçıvan', lat: 39.2089, lon: 45.4122, baseOffset: 4, dstRule: 'NONE' },
      { name: 'Mingeçevir', lat: 40.7703, lon: 47.0496, baseOffset: 4, dstRule: 'NONE' },
      { name: 'Şeki', lat: 41.1919, lon: 47.1706, baseOffset: 4, dstRule: 'NONE' },
      { name: 'Lenkeran', lat: 38.7543, lon: 48.8506, baseOffset: 4, dstRule: 'NONE' },
    ],
  },
  {
    code: 'DE',
    name: 'Almanya',
    cities: [
      { name: 'Berlin', lat: 52.52, lon: 13.405, baseOffset: 1, dstRule: 'EU' },
      { name: 'Münih', lat: 48.1351, lon: 11.582, baseOffset: 1, dstRule: 'EU' },
      { name: 'Hamburg', lat: 53.5511, lon: 9.9937, baseOffset: 1, dstRule: 'EU' },
      { name: 'Köln', lat: 50.9375, lon: 6.9603, baseOffset: 1, dstRule: 'EU' },
      { name: 'Frankfurt', lat: 50.1109, lon: 8.6821, baseOffset: 1, dstRule: 'EU' },
      { name: 'Stuttgart', lat: 48.7758, lon: 9.1829, baseOffset: 1, dstRule: 'EU' },
      { name: 'Düsseldorf', lat: 51.2277, lon: 6.7735, baseOffset: 1, dstRule: 'EU' },
      { name: 'Dortmund', lat: 51.5136, lon: 7.4653, baseOffset: 1, dstRule: 'EU' },
      { name: 'Essen', lat: 51.4556, lon: 7.0116, baseOffset: 1, dstRule: 'EU' },
      { name: 'Leipzig', lat: 51.3397, lon: 12.3731, baseOffset: 1, dstRule: 'EU' },
      { name: 'Bremen', lat: 53.0793, lon: 8.8017, baseOffset: 1, dstRule: 'EU' },
      { name: 'Nürnberg', lat: 49.4521, lon: 11.0767, baseOffset: 1, dstRule: 'EU' },
      { name: 'Hannover', lat: 52.3759, lon: 9.732, baseOffset: 1, dstRule: 'EU' },
      { name: 'Duisburg', lat: 51.4344, lon: 6.7623, baseOffset: 1, dstRule: 'EU' },
    ],
  },
  {
    code: 'GB',
    name: 'İngiltere (Birleşik Krallık)',
    cities: [
      { name: 'Londra', lat: 51.5072, lon: -0.1276, baseOffset: 0, dstRule: 'EU' },
      { name: 'Manchester', lat: 53.4808, lon: -2.2426, baseOffset: 0, dstRule: 'EU' },
      { name: 'Birmingham', lat: 52.4862, lon: -1.8904, baseOffset: 0, dstRule: 'EU' },
      { name: 'Liverpool', lat: 53.4084, lon: -2.9916, baseOffset: 0, dstRule: 'EU' },
      { name: 'Leeds', lat: 53.8008, lon: -1.5491, baseOffset: 0, dstRule: 'EU' },
      { name: 'Edinburgh', lat: 55.9533, lon: -3.1883, baseOffset: 0, dstRule: 'EU' },
      { name: 'Glasgow', lat: 55.8642, lon: -4.2518, baseOffset: 0, dstRule: 'EU' },
      { name: 'Bristol', lat: 51.4545, lon: -2.5879, baseOffset: 0, dstRule: 'EU' },
    ],
  },
  {
    code: 'FR',
    name: 'Fransa',
    cities: [
      { name: 'Paris', lat: 48.8566, lon: 2.3522, baseOffset: 1, dstRule: 'EU' },
      { name: 'Marsilya', lat: 43.2965, lon: 5.3698, baseOffset: 1, dstRule: 'EU' },
      { name: 'Lyon', lat: 45.764, lon: 4.8357, baseOffset: 1, dstRule: 'EU' },
      { name: 'Toulouse', lat: 43.6047, lon: 1.4442, baseOffset: 1, dstRule: 'EU' },
      { name: 'Nice', lat: 43.7102, lon: 7.262, baseOffset: 1, dstRule: 'EU' },
      { name: 'Strazburg', lat: 48.5734, lon: 7.7521, baseOffset: 1, dstRule: 'EU' },
      { name: 'Bordeaux', lat: 44.8378, lon: -0.5792, baseOffset: 1, dstRule: 'EU' },
      { name: 'Lille', lat: 50.6292, lon: 3.0573, baseOffset: 1, dstRule: 'EU' },
    ],
  },
  {
    code: 'NL',
    name: 'Hollanda',
    cities: [
      { name: 'Amsterdam', lat: 52.3676, lon: 4.9041, baseOffset: 1, dstRule: 'EU' },
      { name: 'Rotterdam', lat: 51.9244, lon: 4.4777, baseOffset: 1, dstRule: 'EU' },
      { name: 'Lahey', lat: 52.0705, lon: 4.3007, baseOffset: 1, dstRule: 'EU' },
      { name: 'Utrecht', lat: 52.0907, lon: 5.1214, baseOffset: 1, dstRule: 'EU' },
      { name: 'Eindhoven', lat: 51.4416, lon: 5.4697, baseOffset: 1, dstRule: 'EU' },
      { name: 'Groningen', lat: 53.2194, lon: 6.5665, baseOffset: 1, dstRule: 'EU' },
    ],
  },
  {
    code: 'BE',
    name: 'Belçika',
    cities: [
      { name: 'Brüksel', lat: 50.8503, lon: 4.3517, baseOffset: 1, dstRule: 'EU' },
      { name: 'Anvers', lat: 51.2194, lon: 4.4025, baseOffset: 1, dstRule: 'EU' },
      { name: 'Gent', lat: 51.0543, lon: 3.7174, baseOffset: 1, dstRule: 'EU' },
      { name: 'Liège', lat: 50.6326, lon: 5.5797, baseOffset: 1, dstRule: 'EU' },
      { name: 'Charleroi', lat: 50.4108, lon: 4.4446, baseOffset: 1, dstRule: 'EU' },
    ],
  },
  {
    code: 'AT',
    name: 'Avusturya',
    cities: [
      { name: 'Viyana', lat: 48.2082, lon: 16.3738, baseOffset: 1, dstRule: 'EU' },
      { name: 'Graz', lat: 47.0707, lon: 15.4395, baseOffset: 1, dstRule: 'EU' },
      { name: 'Linz', lat: 48.3069, lon: 14.2858, baseOffset: 1, dstRule: 'EU' },
      { name: 'Salzburg', lat: 47.8095, lon: 13.055, baseOffset: 1, dstRule: 'EU' },
      { name: 'Innsbruck', lat: 47.2692, lon: 11.4041, baseOffset: 1, dstRule: 'EU' },
    ],
  },
  {
    code: 'CH',
    name: 'İsviçre',
    cities: [
      { name: 'Zürih', lat: 47.3769, lon: 8.5417, baseOffset: 1, dstRule: 'EU' },
      { name: 'Cenevre', lat: 46.2044, lon: 6.1432, baseOffset: 1, dstRule: 'EU' },
      { name: 'Basel', lat: 47.5596, lon: 7.5886, baseOffset: 1, dstRule: 'EU' },
      { name: 'Bern', lat: 46.948, lon: 7.4474, baseOffset: 1, dstRule: 'EU' },
      { name: 'Lozan', lat: 46.5197, lon: 6.6323, baseOffset: 1, dstRule: 'EU' },
    ],
  },
  {
    code: 'IT',
    name: 'İtalya',
    cities: [
      { name: 'Roma', lat: 41.9028, lon: 12.4964, baseOffset: 1, dstRule: 'EU' },
      { name: 'Milano', lat: 45.4642, lon: 9.19, baseOffset: 1, dstRule: 'EU' },
      { name: 'Napoli', lat: 40.8518, lon: 14.2681, baseOffset: 1, dstRule: 'EU' },
      { name: 'Torino', lat: 45.0703, lon: 7.6869, baseOffset: 1, dstRule: 'EU' },
      { name: 'Floransa', lat: 43.7696, lon: 11.2558, baseOffset: 1, dstRule: 'EU' },
      { name: 'Venedik', lat: 45.4408, lon: 12.3155, baseOffset: 1, dstRule: 'EU' },
      { name: 'Bologna', lat: 44.4949, lon: 11.3426, baseOffset: 1, dstRule: 'EU' },
    ],
  },
  {
    code: 'ES',
    name: 'İspanya',
    cities: [
      { name: 'Madrid', lat: 40.4168, lon: -3.7038, baseOffset: 1, dstRule: 'EU' },
      { name: 'Barselona', lat: 41.3874, lon: 2.1686, baseOffset: 1, dstRule: 'EU' },
      { name: 'Valensiya', lat: 39.4699, lon: -0.3763, baseOffset: 1, dstRule: 'EU' },
      { name: 'Sevilla', lat: 37.3891, lon: -5.9845, baseOffset: 1, dstRule: 'EU' },
      { name: 'Bilbao', lat: 43.263, lon: -2.935, baseOffset: 1, dstRule: 'EU' },
      { name: 'Malaga', lat: 36.7213, lon: -4.4214, baseOffset: 1, dstRule: 'EU' },
    ],
  },
  {
    code: 'GR',
    name: 'Yunanistan',
    cities: [
      { name: 'Atina', lat: 37.9838, lon: 23.7275, baseOffset: 2, dstRule: 'EU' },
      { name: 'Selanik', lat: 40.6401, lon: 22.9444, baseOffset: 2, dstRule: 'EU' },
      { name: 'Gümülcine', lat: 41.1224, lon: 25.4066, baseOffset: 2, dstRule: 'EU' },
      { name: 'İskeçe', lat: 41.1349, lon: 24.888, baseOffset: 2, dstRule: 'EU' },
      { name: 'Kandiye', lat: 35.3387, lon: 25.1442, baseOffset: 2, dstRule: 'EU' },
    ],
  },
  {
    code: 'BG',
    name: 'Bulgaristan',
    cities: [
      { name: 'Sofya', lat: 42.6977, lon: 23.3219, baseOffset: 2, dstRule: 'EU' },
      { name: 'Filibe (Plovdiv)', lat: 42.1354, lon: 24.7453, baseOffset: 2, dstRule: 'EU' },
      { name: 'Varna', lat: 43.2141, lon: 27.9147, baseOffset: 2, dstRule: 'EU' },
      { name: 'Burgaz', lat: 42.5048, lon: 27.4626, baseOffset: 2, dstRule: 'EU' },
      { name: 'Kırcaali', lat: 41.6338, lon: 25.3777, baseOffset: 2, dstRule: 'EU' },
      { name: 'Şumnu', lat: 43.2712, lon: 26.9361, baseOffset: 2, dstRule: 'EU' },
    ],
  },
  {
    code: 'SE',
    name: 'İsveç',
    cities: [
      { name: 'Stockholm', lat: 59.3293, lon: 18.0686, baseOffset: 1, dstRule: 'EU' },
      { name: 'Göteborg', lat: 57.7089, lon: 11.9746, baseOffset: 1, dstRule: 'EU' },
      { name: 'Malmö', lat: 55.605, lon: 13.0038, baseOffset: 1, dstRule: 'EU' },
      { name: 'Uppsala', lat: 59.8586, lon: 17.6389, baseOffset: 1, dstRule: 'EU' },
    ],
  },
  {
    code: 'NO',
    name: 'Norveç',
    cities: [
      { name: 'Oslo', lat: 59.9139, lon: 10.7522, baseOffset: 1, dstRule: 'EU' },
      { name: 'Bergen', lat: 60.3913, lon: 5.3221, baseOffset: 1, dstRule: 'EU' },
      { name: 'Trondheim', lat: 63.4305, lon: 10.3951, baseOffset: 1, dstRule: 'EU' },
      { name: 'Stavanger', lat: 58.97, lon: 5.7331, baseOffset: 1, dstRule: 'EU' },
    ],
  },
  {
    code: 'DK',
    name: 'Danimarka',
    cities: [
      { name: 'Kopenhag', lat: 55.6761, lon: 12.5683, baseOffset: 1, dstRule: 'EU' },
      { name: 'Aarhus', lat: 56.1629, lon: 10.2039, baseOffset: 1, dstRule: 'EU' },
      { name: 'Odense', lat: 55.4038, lon: 10.4024, baseOffset: 1, dstRule: 'EU' },
      { name: 'Aalborg', lat: 57.0488, lon: 9.9217, baseOffset: 1, dstRule: 'EU' },
    ],
  },
  {
    code: 'PL',
    name: 'Polonya',
    cities: [
      { name: 'Varşova', lat: 52.2297, lon: 21.0122, baseOffset: 1, dstRule: 'EU' },
      { name: 'Krakov', lat: 50.0647, lon: 19.945, baseOffset: 1, dstRule: 'EU' },
      { name: 'Gdansk', lat: 54.352, lon: 18.6466, baseOffset: 1, dstRule: 'EU' },
      { name: 'Wroclaw', lat: 51.1079, lon: 17.0385, baseOffset: 1, dstRule: 'EU' },
    ],
  },
  {
    code: 'RU',
    name: 'Rusya',
    cities: [
      { name: 'Moskova', lat: 55.7558, lon: 37.6173, baseOffset: 3, dstRule: 'NONE' },
      { name: 'St. Petersburg', lat: 59.9311, lon: 30.3609, baseOffset: 3, dstRule: 'NONE' },
      { name: 'Kazan', lat: 55.7961, lon: 49.1064, baseOffset: 3, dstRule: 'NONE' },
      { name: 'Soçi', lat: 43.6028, lon: 39.7342, baseOffset: 3, dstRule: 'NONE' },
      { name: 'Yekaterinburg', lat: 56.8389, lon: 60.6057, baseOffset: 5, dstRule: 'NONE' },
      { name: 'Novosibirsk', lat: 55.0084, lon: 82.9357, baseOffset: 7, dstRule: 'NONE' },
    ],
  },
  {
    code: 'UA',
    name: 'Ukrayna',
    cities: [
      { name: 'Kiev', lat: 50.4501, lon: 30.5234, baseOffset: 2, dstRule: 'EU' },
      { name: 'Lviv', lat: 49.8397, lon: 24.0297, baseOffset: 2, dstRule: 'EU' },
      { name: 'Odessa', lat: 46.4825, lon: 30.7233, baseOffset: 2, dstRule: 'EU' },
      { name: 'Harkiv', lat: 49.9935, lon: 36.2304, baseOffset: 2, dstRule: 'EU' },
    ],
  },
  {
    code: 'BA',
    name: 'Bosna-Hersek',
    cities: [
      { name: 'Saraybosna', lat: 43.8563, lon: 18.4131, baseOffset: 1, dstRule: 'EU' },
      { name: 'Mostar', lat: 43.3438, lon: 17.8078, baseOffset: 1, dstRule: 'EU' },
      { name: 'Tuzla', lat: 44.5384, lon: 18.6671, baseOffset: 1, dstRule: 'EU' },
      { name: 'Banja Luka', lat: 44.7722, lon: 17.191, baseOffset: 1, dstRule: 'EU' },
    ],
  },
  {
    code: 'GE',
    name: 'Gürcistan',
    cities: [
      { name: 'Tiflis', lat: 41.7151, lon: 44.8271, baseOffset: 4, dstRule: 'NONE' },
      { name: 'Batum', lat: 41.6168, lon: 41.6367, baseOffset: 4, dstRule: 'NONE' },
      { name: 'Kutaisi', lat: 42.2679, lon: 42.6946, baseOffset: 4, dstRule: 'NONE' },
    ],
  },
  {
    code: 'KZ',
    name: 'Kazakistan',
    cities: [
      { name: 'Almatı', lat: 43.222, lon: 76.8512, baseOffset: 5, dstRule: 'NONE' },
      { name: 'Astana', lat: 51.1694, lon: 71.4491, baseOffset: 5, dstRule: 'NONE' },
      { name: 'Çimkent', lat: 42.3417, lon: 69.5901, baseOffset: 5, dstRule: 'NONE' },
    ],
  },
  {
    code: 'UZ',
    name: 'Özbekistan',
    cities: [
      { name: 'Taşkent', lat: 41.2995, lon: 69.2401, baseOffset: 5, dstRule: 'NONE' },
      { name: 'Semerkant', lat: 39.6542, lon: 66.9597, baseOffset: 5, dstRule: 'NONE' },
      { name: 'Buhara', lat: 39.7747, lon: 64.4286, baseOffset: 5, dstRule: 'NONE' },
    ],
  },
  {
    code: 'KG',
    name: 'Kırgızistan',
    cities: [
      { name: 'Bişkek', lat: 42.8746, lon: 74.5698, baseOffset: 6, dstRule: 'NONE' },
      { name: 'Oş', lat: 40.514, lon: 72.8161, baseOffset: 6, dstRule: 'NONE' },
    ],
  },
  {
    code: 'TM',
    name: 'Türkmenistan',
    cities: [
      { name: 'Aşkabat', lat: 37.9601, lon: 58.3261, baseOffset: 5, dstRule: 'NONE' },
      { name: 'Türkmenbaşı', lat: 40.0222, lon: 52.9552, baseOffset: 5, dstRule: 'NONE' },
    ],
  },
  {
    code: 'US',
    name: 'Amerika Birleşik Devletleri (ABD)',
    cities: [
      { name: 'New York', lat: 40.7128, lon: -74.006, baseOffset: -5, dstRule: 'US' },
      { name: 'Los Angeles', lat: 34.0522, lon: -118.2437, baseOffset: -8, dstRule: 'US' },
      { name: 'Chicago', lat: 41.8781, lon: -87.6298, baseOffset: -6, dstRule: 'US' },
      { name: 'Houston', lat: 29.7604, lon: -95.3698, baseOffset: -6, dstRule: 'US' },
      { name: 'Miami', lat: 25.7617, lon: -80.1918, baseOffset: -5, dstRule: 'US' },
      { name: 'San Francisco', lat: 37.7749, lon: -122.4194, baseOffset: -8, dstRule: 'US' },
      { name: 'Boston', lat: 42.3601, lon: -71.0589, baseOffset: -5, dstRule: 'US' },
      { name: 'Washington D.C.', lat: 38.9072, lon: -77.0369, baseOffset: -5, dstRule: 'US' },
      { name: 'Seattle', lat: 47.6062, lon: -122.3321, baseOffset: -8, dstRule: 'US' },
      { name: 'Dallas', lat: 32.7767, lon: -96.797, baseOffset: -6, dstRule: 'US' },
      { name: 'Atlanta', lat: 33.749, lon: -84.388, baseOffset: -5, dstRule: 'US' },
      { name: 'Las Vegas', lat: 36.1699, lon: -115.1398, baseOffset: -8, dstRule: 'US' },
    ],
  },
  {
    code: 'CA',
    name: 'Kanada',
    cities: [
      { name: 'Toronto', lat: 43.6532, lon: -79.3832, baseOffset: -5, dstRule: 'US' },
      { name: 'Montreal', lat: 45.5017, lon: -73.5673, baseOffset: -5, dstRule: 'US' },
      { name: 'Vancouver', lat: 49.2827, lon: -123.1207, baseOffset: -8, dstRule: 'US' },
      { name: 'Ottawa', lat: 45.4215, lon: -75.6972, baseOffset: -5, dstRule: 'US' },
      { name: 'Calgary', lat: 51.0447, lon: -114.0719, baseOffset: -7, dstRule: 'US' },
    ],
  },
  {
    code: 'AU',
    name: 'Avustralya',
    cities: [
      { name: 'Sidney', lat: -33.8688, lon: 151.2093, baseOffset: 10, dstRule: 'AU' },
      { name: 'Melbourne', lat: -37.8136, lon: 144.9631, baseOffset: 10, dstRule: 'AU' },
      { name: 'Brisbane', lat: -27.4705, lon: 153.026, baseOffset: 10, dstRule: 'NONE' },
      { name: 'Perth', lat: -31.9505, lon: 115.8605, baseOffset: 8, dstRule: 'NONE' },
      { name: 'Adelaide', lat: -34.9285, lon: 138.6007, baseOffset: 9.5, dstRule: 'AU' },
    ],
  },
  {
    code: 'AE',
    name: 'Birleşik Arap Emirlikleri',
    cities: [
      { name: 'Dubai', lat: 25.2048, lon: 55.2708, baseOffset: 4, dstRule: 'NONE' },
      { name: 'Abu Dabi', lat: 24.4539, lon: 54.3773, baseOffset: 4, dstRule: 'NONE' },
      { name: 'Şarika', lat: 25.3463, lon: 55.4209, baseOffset: 4, dstRule: 'NONE' },
    ],
  },
  {
    code: 'SA',
    name: 'Suudi Arabistan',
    cities: [
      { name: 'Riyad', lat: 24.7136, lon: 46.6753, baseOffset: 3, dstRule: 'NONE' },
      { name: 'Cidde', lat: 21.4858, lon: 39.1925, baseOffset: 3, dstRule: 'NONE' },
      { name: 'Mekke', lat: 21.3891, lon: 39.8579, baseOffset: 3, dstRule: 'NONE' },
      { name: 'Medine', lat: 24.5247, lon: 39.5692, baseOffset: 3, dstRule: 'NONE' },
    ],
  },
  {
    code: 'QA',
    name: 'Katar',
    cities: [{ name: 'Doha', lat: 25.2854, lon: 51.531, baseOffset: 3, dstRule: 'NONE' }],
  },
  {
    code: 'EG',
    name: 'Mısır',
    cities: [
      { name: 'Kahire', lat: 30.0444, lon: 31.2357, baseOffset: 2, dstRule: 'NONE' },
      { name: 'İskenderiye', lat: 31.2001, lon: 29.9187, baseOffset: 2, dstRule: 'NONE' },
    ],
  },
  {
    code: 'IR',
    name: 'İran',
    cities: [
      { name: 'Tahran', lat: 35.6892, lon: 51.389, baseOffset: 3.5, dstRule: 'NONE' },
      { name: 'Tebriz', lat: 38.0962, lon: 46.2738, baseOffset: 3.5, dstRule: 'NONE' },
      { name: 'İsfahan', lat: 32.6546, lon: 51.668, baseOffset: 3.5, dstRule: 'NONE' },
      { name: 'Şiraz', lat: 29.5918, lon: 52.5837, baseOffset: 3.5, dstRule: 'NONE' },
    ],
  },
  {
    code: 'JP',
    name: 'Japonya',
    cities: [
      { name: 'Tokyo', lat: 35.6762, lon: 139.6503, baseOffset: 9, dstRule: 'NONE' },
      { name: 'Osaka', lat: 34.6937, lon: 135.5023, baseOffset: 9, dstRule: 'NONE' },
      { name: 'Kyoto', lat: 35.0116, lon: 135.7681, baseOffset: 9, dstRule: 'NONE' },
      { name: 'Yokohama', lat: 35.4437, lon: 139.638, baseOffset: 9, dstRule: 'NONE' },
    ],
  },
  {
    code: 'KR',
    name: 'Güney Kore',
    cities: [
      { name: 'Seul', lat: 37.5665, lon: 126.978, baseOffset: 9, dstRule: 'NONE' },
      { name: 'Busan', lat: 35.1796, lon: 129.0756, baseOffset: 9, dstRule: 'NONE' },
      { name: 'İncheon', lat: 37.4563, lon: 126.7052, baseOffset: 9, dstRule: 'NONE' },
    ],
  },
  {
    code: 'CN',
    name: 'Çin',
    cities: [
      { name: 'Pekin', lat: 39.9042, lon: 116.4074, baseOffset: 8, dstRule: 'NONE' },
      { name: 'Şanghay', lat: 31.2304, lon: 121.4737, baseOffset: 8, dstRule: 'NONE' },
      { name: 'Guangzhou', lat: 23.1291, lon: 113.2644, baseOffset: 8, dstRule: 'NONE' },
      { name: 'Hong Kong', lat: 22.3193, lon: 114.1694, baseOffset: 8, dstRule: 'NONE' },
    ],
  },
  {
    code: 'IN',
    name: 'Hindistan',
    cities: [
      { name: 'Yeni Delhi', lat: 28.6139, lon: 77.209, baseOffset: 5.5, dstRule: 'NONE' },
      { name: 'Mumbai', lat: 19.076, lon: 72.8777, baseOffset: 5.5, dstRule: 'NONE' },
      { name: 'Bangalore', lat: 12.9716, lon: 77.5946, baseOffset: 5.5, dstRule: 'NONE' },
    ],
  },
  {
    code: 'BR',
    name: 'Brezilya',
    cities: [
      { name: 'São Paulo', lat: -23.5505, lon: -46.6333, baseOffset: -3, dstRule: 'NONE' },
      { name: 'Rio de Janeiro', lat: -22.9068, lon: -43.1729, baseOffset: -3, dstRule: 'NONE' },
      { name: 'Brasília', lat: -15.7975, lon: -47.8919, baseOffset: -3, dstRule: 'NONE' },
    ],
  },
  {
    code: 'AR',
    name: 'Arjantin',
    cities: [
      { name: 'Buenos Aires', lat: -34.6037, lon: -58.3816, baseOffset: -3, dstRule: 'NONE' },
      { name: 'Córdoba', lat: -31.4201, lon: -64.1888, baseOffset: -3, dstRule: 'NONE' },
    ],
  },
  {
    code: 'MX',
    name: 'Meksika',
    cities: [
      { name: 'Meksiko', lat: 19.4326, lon: -99.1332, baseOffset: -6, dstRule: 'NONE' },
      { name: 'Guadalajara', lat: 20.6597, lon: -103.3496, baseOffset: -6, dstRule: 'NONE' },
      { name: 'Monterrey', lat: 25.6866, lon: -100.3161, baseOffset: -6, dstRule: 'NONE' },
    ],
  },
];

export function getCityTimezoneOffsetHours(year: number, month: number, day: number, city: WorldCity): number {
  const isEuSummer =
    (month > 3 && month < 10) ||
    (month === 3 && day >= 26) ||
    (month === 10 && day <= 25);

  if (city.dstRule === 'TR') {
    // Türkiye Eylül 2016'dan beri kalıcı UTC+3; öncesinde yazın UTC+3, kışın UTC+2
    if (year > 2016 || (year === 2016 && month >= 9)) return 3;
    return isEuSummer ? 3 : 2;
  }

  if (city.dstRule === 'EU') {
    return city.baseOffset + (isEuSummer ? 1 : 0);
  }

  if (city.dstRule === 'US') {
    const isUsSummer =
      (month > 3 && month < 11) ||
      (month === 3 && day >= 10) ||
      (month === 11 && day <= 3);
    return city.baseOffset + (isUsSummer ? 1 : 0);
  }

  if (city.dstRule === 'AU') {
    const isAuSummer = month >= 10 || month <= 3 || (month === 4 && day <= 4);
    return city.baseOffset + (isAuSummer ? 1 : 0);
  }

  return city.baseOffset;
}
