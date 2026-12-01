# Supabase migration'ları

> HyperTube (`xvnghmyvjayksqyyahph`) üzerinde `20261201140000_multi_user_features.sql` dahil öncekilerin hepsi 2026-12-01'de uygulandı. Uzak geçmişteki sürüm numaraları dosya adlarından farklı; CLI ile `db push` yapmadan önce `supabase migration repair` ile eşitle.

Dashboard → [SQL](https://supabase.com/dashboard) → projeyi seç → **SQL Editor** → **New query**.

Aşağıdaki dosyaları **sırayla** aç, içeriği yapıştır, **Run**:

1. `supabase/migrations/20261201120000_profiles.sql`
2. `supabase/migrations/20261201130000_tenancy.sql`
3. `supabase/migrations/20261201140000_multi_user_features.sql`

`20261201140000` `syllabi` tablosunu yeniden oluşturur; canlı veri varsa önce yedek al.

## Sol menü (henüz uygulanmadı)

1. `supabase/migrations/20261202120000_personal_data.sql`

Kaynak kanal, Ön eleme ve Akış kullanıcı başına ayrılır. Sahibi olmayan Hedef ve kanallar Sahip'e geçer; Ön eleme ve Akış girdileri Hedeflerinin kullanıcısına geçer, Hedefsiz Ön elemeler silinir (sonraki yenilemede yeniden yapılır). `app_singleton` düşer; manuel yenileme bekleme süresi `profiles` üzerinde tutulur. Kodla birlikte uygula: eski kod yeni şemayla, yeni kod eski şemayla çalışmaz.

CLI (HyperTube `xvnghmyvjayksqyyahph`):

```bash
cd /path/to/HyperTube
supabase link --project-ref xvnghmyvjayksqyyahph
# Dashboard → Settings → Database → şifre
export SUPABASE_DB_PASSWORD='...'
supabase migration list --remote
supabase db push --remote
```

`DbConfigConnectTempRoleError` veya pooler timeout görürsen şifre eksik veya yanlış demektir.
