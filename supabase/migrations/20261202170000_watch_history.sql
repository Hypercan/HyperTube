-- Geçmiş: kullanıcının açtığı videolar; (kullanıcı, video) başına son açılış ve oynatıcı konumu
create table watch_history (
  user_id uuid not null references auth.users (id) on delete cascade,
  video_id text not null references videos (id) on delete cascade,
  opened_at timestamptz not null default now(),
  position_seconds integer not null default 0 check (position_seconds >= 0),
  primary key (user_id, video_id)
);

create index watch_history_user_opened_at_idx on watch_history (user_id, opened_at desc);

alter table watch_history enable row level security;
