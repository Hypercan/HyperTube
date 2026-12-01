-- Akış yenileme arka planda çalışır; Ayarlar ve ana sayfa bu satırı yoklar (src/lib/refresh-progress.ts)
create table refresh_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  progress jsonb not null,
  updated_at timestamptz not null default now()
);

alter table refresh_progress enable row level security;
