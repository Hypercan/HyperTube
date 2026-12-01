-- Not: kullanıcının bir video için kendi notu, Tiptap JSON (ADR-0010)
create table notes (
  user_id uuid not null references auth.users (id) on delete cascade,
  video_id text not null references videos (id) on delete cascade,
  content jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

alter table notes enable row level security;
