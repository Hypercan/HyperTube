-- Kütüphane: kullanıcının kaydettiği videolar; durum ve Hedef bağlantısı yok
create table library_entries (
  user_id uuid not null references auth.users (id) on delete cascade,
  video_id text not null references videos (id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

alter table library_entries enable row level security;
