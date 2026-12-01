# HyperTube

Kendini geliştirmeye odaklı YouTube deneyimi: Google ile giriş, kullanıcı başına hedef ve Akış, demo vitrini, çoklu Syllabus ve video sohbeti.

Terimler [`GLOSSARY.md`](GLOSSARY.md), kararlar [`docs/adr/`](docs/adr/) altında.

## Hızlı kurulum

```bash
npm install
cp .env.example .env.local   # veya ./scripts/setup.sh (adım adım sihirbaz)
npm run dev                  # http://localhost:3000
```

İnteraktif kurulum: `./scripts/setup.sh` — Gemini/YouTube, Supabase anahtarları, migration hatırlatması, Google OAuth ve Vercel.

## Ortam değişkenleri

Tam liste: [`.env.example`](.env.example). Özet:

| Değişken | Açıklama |
|----------|-----------|
| `NEXT_PUBLIC_SUPABASE_*` | Tarayıcı Supabase client (Google giriş) |
| `SUPABASE_URL` / `SUPABASE_SECRET_KEY` | Sunucu veritabanı (service role) |
| `OWNER_EMAIL` | Sahip Google e-postası; ilk girişte veri devralımı |
| `ENCRYPTION_KEY` | Kullanıcı API anahtarları şifrelemesi (`openssl rand -base64 32`) |
| `GEMINI_API_KEY` / `YOUTUBE_API_KEY` | Sunucu varsayılanı (gizli; sizin kotanız) |
| `CRON_SECRET` | Vercel cron Bearer token |

`APP_PASSWORD` kaldırıldı; giriş **Supabase Google OAuth** ile.

## Veritabanı

Şema: [`supabase/migrations/`](supabase/migrations/). Adım adım: [`scripts/apply-migrations.md`](scripts/apply-migrations.md). Sırayla uygula (SQL Editor veya `supabase db push`):

1. `20261201120000_profiles.sql`
2. `20261201130000_tenancy.sql`
3. `20261201140000_multi_user_features.sql`

## Supabase Auth (Google)

1. **Authentication → Providers → Google** — Client ID/Secret (Google Cloud OAuth Web client).
2. **Redirect URI:** Google Cloud OAuth client'ına `https://<proje-ref>.supabase.co/auth/v1/callback`; Supabase → Auth → URL Configuration → Redirect URLs listesine `https://<domain>/auth/callback` ve yerelde `http://localhost:3000/auth/callback`.
3. **URL Configuration** — Site URL ve ek redirect URL’ler.

## İlk kullanım

1. `/giris` → Google ile giriş (`OWNER_EMAIL` ile sahip ol).
2. **Ayarlar → API bağlantıları** — Gemini (zorunlu, kendi Akış’ı için); YouTube (isteğe bağlı, arama/keşif).
3. Hedef + kaynak kanal ekle; Gemini varsa **Akış'ı yenile**.
4. Sahip: **Demo vitrini**ne ~20 video ID (ana sayfa, Gemini’siz ziyaretçiler için).
5. Video sayfası: **Syllabus üret** (otomatik değil), oy ver, sohbet (kendi Gemini).

## Davranış

- **Ana sayfa:** Gemini bağlantısı yoksa demo vitrini; varsa (Sahip için sunucu anahtarı da sayılır) kişisel günlük Akış (ADR-0008, ADR-0009).
- **Anahtarlar:** Gemini ve YouTube araması kullanıcının kendi anahtarıyla, Sahip'te sunucu anahtarıyla; ucuz YouTube metaverisi herkes için sunucu anahtarına düşer (ADR-0009).
- **Oturum:** en fazla 100 eşzamanlı kullanıcı, 60 dk, dolunca `/bekleme` kuyruğu (ADR-0007).
- **Cron:** her Gemini bağlı kullanıcı + sahip için ayrı günlük pipeline.
- Ön elemede YouTube istatistikleri puana girmez (ADR-0001).

## Geliştirme

```bash
npm test
npm run build
npx eslint
```

### Akış yenilemesini ölçme

`npm run measure:refresh` bir kullanıcının Akış yenilemesini (Ayarlar'daki "Akış'ı yenile" ile aynı iş, aynı anahtar kuralı, ADR-0009) Next dışında çalıştırır ve adım başına süreyi yazar: saklama temizliği, kanal tarama (kanal başına), Keşif sorguları, her Keşif araması, Ön eleme adayları sorgusu, her Ön eleme partisi ve aradaki beklemeler, Akış kurma. `.env.local` okunur; `node --conditions=react-server --import tsx` ile çalışır (`server-only` ancak bu koşulla yüklenir).

```bash
npm run measure:refresh -- yeni.kullanici@gmail.com   # e-posta veya kullanıcı id
npm run measure:refresh -- <kullanıcı-id> --budget=600 # bütçe saniye; varsayılan 150
```

- **Gerçek bir yenilemedir:** YouTube/Gemini kotası harcar, Adayları, Ön elemeleri ve bugünün Akış'ını veritabanına yazar. Manuel yenileme bekleme süresine bakmaz, onu işaretlemez.
- **Yeni (boş) kullanıcı:** girişini yapmış, Gemini bağlantısı, Hedefleri ve kanalları eklenmiş ama Akış'ı hiç yenilenmemiş bir hesapla çalıştır. Tek seferliktir: son 3 saatte eşitlenmiş kanallar ve son 20 saatte Keşif araması yapılmış Hedefler atlanır, bu yüzden aynı hesapta ikinci çalışma ilkini tekrarlamaz.
- **Dolu kullanıcı:** daha önce yenilenmiş bir hesapla (ör. Sahip) çalıştır; tarama ve keşif büyük ölçüde atlanır, süre Ön elemeye gider.
- **Kota, bir çalışma:** eşitlenecek kanal başına ~2 YouTube birimi; Keşif araması yapılacak Hedef başına (en çok 8) 3 `search.list` = ~301 birim; 50 bayat video başına 1 birim. Gemini: Keşif sorguları için 1 çağrı + 25 adaylık parti başına 1 çağrı (en çok 10); geçici hatalarda her çağrı tekrar dener ve yedek modellere geçer.

Spec ve ticket’lar: [`docs/specs/cok-kullanicili-demo.md`](docs/specs/cok-kullanicili-demo.md), [`.scratch/cok-kullanicili-demo/issues/`](.scratch/cok-kullanicili-demo/issues/).