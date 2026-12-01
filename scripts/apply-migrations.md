# Supabase migration'ları

> HyperTube (`xvnghmyvjayksqyyahph`) üzerinde `20261201140000_multi_user_features.sql` dahil öncekilerin hepsi 2026-12-01'de uygulandı. Uzak geçmişteki sürüm numaraları dosya adlarından farklı; CLI ile `db push` yapmadan önce `supabase migration repair` ile eşitle.

Dashboard → [SQL](https://supabase.com/dashboard) → projeyi seç → **SQL Editor** → **New query**.

Aşağıdaki dosyaları **sırayla** aç, içeriği yapıştır, **Run**:

1. `supabase/migrations/20261201120000_profiles.sql`
2. `supabase/migrations/20261201130000_tenancy.sql`
3. `supabase/migrations/20261201140000_multi_user_features.sql`

`20261201140000` `syllabi` tablosunu yeniden oluşturur; canlı veri varsa önce yedek al.

## Sol menü

Sırayla; kodla birlikte uygula, eski kod yeni şemayla, yeni kod eski şemayla çalışmaz. `20261202120000`–`20261202150000` 2026-12-01'de uygulandı.

- `supabase/migrations/20261202120000_personal_data.sql`: Kaynak kanal, Ön eleme ve Akış kullanıcı başına ayrılır. Sahibi olmayan Hedef ve kanallar Sahip'e geçer; Ön eleme ve Akış girdileri Hedeflerinin kullanıcısına geçer, Hedefsiz Ön elemeler silinir (sonraki yenilemede yeniden yapılır). Videolar silinmez. `app_singleton` düşer; manuel yenileme bekleme süresi `profiles` üzerinde tutulur.
- `supabase/migrations/20261202130000_drop_syllabus.sql`: `syllabi`, `syllabus_votes` ve `syllabus_jobs` tablolarını verisiyle siler (ADR-0010); geri alınamaz.
- `supabase/migrations/20261202140000_notes.sql`: `notes` tablosunu oluşturur; (kullanıcı, video) başına tek Not, içerik Tiptap JSON. RLS açık, politika yok: yalnızca sunucu (service role) okur ve yazar.
- `supabase/migrations/20261202150000_refresh_progress.sql`: `refresh_progress` tablosunu oluşturur; kullanıcı başına son Akış yenilemesinin ilerlemesi (JSON). RLS açık, politika yok. Uygulanmadan "Akış'ı yenile" çalışmaz.
- `supabase/migrations/20261202160000_goal_discovery_toggle.sql`: `goals.discovery_enabled` (boolean, varsayılan true). Keşif araması kapalı Hedefler yenilemede atlanır.
- `supabase/migrations/20261202170000_watch_history.sql`: `watch_history` tablosunu oluşturur; (kullanıcı, video) başına son açılış ve oynatıcı konumu. RLS açık, politika yok: yalnızca sunucu (service role) okur ve yazar.
- `supabase/migrations/20261202180000_library.sql`: `library_entries` tablosunu oluşturur; (kullanıcı, video) başına kaydetme zamanı. Durum ve Hedef yok. RLS açık, politika yok: yalnızca sunucu (service role) okur ve yazar.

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
