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

Spec ve ticket’lar: [`docs/specs/cok-kullanicili-demo.md`](docs/specs/cok-kullanicili-demo.md), [`.scratch/cok-kullanicili-demo/issues/`](.scratch/cok-kullanicili-demo/issues/).