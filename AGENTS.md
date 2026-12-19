# Kozmos Kalıcı Geliştirme, Sürümleme ve Güvenlik Kuralları

Bu dosya proje kökünde kalıcı olarak tutulur ve her görevde zorunlu olarak uygulanır.

## 1. Her Değişimde GitHub Değişim Noktası (Annotated Git Tag) Zorunluluğu
- Yapılan **her değişiklik ve özellik güncellemesinden sonra** mutlaka açıklayıcı bir **annotated Git tag** oluşturulup GitHub'a (`origin`) gönderilmelidir.
- Amaç: Kullanıcının istediği zaman herhangi bir önceki değişim noktasına tek komutla geri dönebilmesini sağlamak.
- Etiket formatı: `v2.X.Y-<kisa-ingilizce-slug>` (ör. `v2.4.0-coffee-lifeline-groups-moderation`, `v2.4.1-...`).
- Push komutu (HTTP/2 zaman aşımı riskine karşı HTTP/1.1 ile):
  `git -c http.version=HTTP/1.1 push origin main --tags`

## 2. Her Değişimde `README.md` Güncelleme Zorunluluğu
- Yapılan **her değişiklikte** `README.md` dosyası güncel tutulmalıdır:
  - Yeni veya değişen özellikler ilgili bölümlere işlenir.
  - **45 Felsefi & İnanç Görüşü** listesi `backend/main.py` (`MOCK_RELIGIONS`) ile birebir senkronize tutulur.
  - **Soru Havuzu Dağılımı (Türlere Göre)** tablosu `arayuz/src/lib/questions.ts` ile birebir senkronize tutulur.
  - **GitHub Değişim Noktaları (Checkpoint Tags)** tablosuna yeni eklenen etiket ve özeti eklenir.

## 3. Siber Güvenlik ve Gizlilik Kuralları (Tavizsiz)
- Hiçbir değişiklikte siber güvenlik açığı oluşturulmaz (IDOR, XSS, SQL/NoSQL injection, Mass Assignment, yetkisiz erişim, rate-limit eksikliği, magic-bytes doğrulaması olmayan dosya yükleme, LLM prompt injection).
- `.env`, `.env.local`, API anahtarları, veritabanı bağlantı dizeleri (`DATABASE_URL`), tokenlar, şifreler veya dahili moderasyon/güvenlik atlatma ayrıntıları **asla** Git'e veya `README.md` dosyasına yazılmaz.
- Çalışma alanındaki kişisel/takip dışı dosyalar (`manolyam/`, `planar_tek_dosya.zip`, yerel `inanc_app.db`, yerel `.gitignore` denemeleri) asla `git add` ile sahnelenmez; yalnızca ilgili kaynak dosyaları açıkça eklenir.
- Her frontend değişikliğinden sonra `arayuz` içinde `npm run build` hatasız tamamlanmadan commit ve tag atılmaz.
