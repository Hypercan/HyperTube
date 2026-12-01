# Supabase migration'ları

> HyperTube (`xvnghmyvjayksqyyahph`) üzerinde hepsi 2026-12-01'de uygulandı. Uzak geçmişteki sürüm numaraları dosya adlarından farklı; CLI ile `db push` yapmadan önce `supabase migration repair` ile eşitle.

Dashboard → [SQL](https://supabase.com/dashboard) → projeyi seç → **SQL Editor** → **New query**.

Aşağıdaki dosyaları **sırayla** aç, içeriği yapıştır, **Run**:

1. `supabase/migrations/20261201120000_profiles.sql`
2. `supabase/migrations/20261201130000_tenancy.sql`
3. `supabase/migrations/20261201140000_multi_user_features.sql`

`20261201140000` `syllabi` tablosunu yeniden oluşturur; canlı veri varsa önce yedek al.

## Sol menü (henüz uygulanmadı)

- `supabase/migrations/20261202130000_drop_syllabus.sql`: `syllabi`, `syllabus_votes` ve `syllabus_jobs` tablolarını verisiyle siler (ADR-0010); geri alınamaz.
- `supabase/migrations/20261202140000_notes.sql`: `notes` tablosunu oluşturur; (kullanıcı, video) başına tek Not, içerik Tiptap JSON. RLS açık, politika yok: yalnızca sunucu (service role) okur ve yazar.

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