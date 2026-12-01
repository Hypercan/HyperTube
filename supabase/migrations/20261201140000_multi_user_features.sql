-- Encrypted API bağlantıları (sunucu şifreler)
create table user_api_connections (
  user_id uuid primary key references auth.users (id) on delete cascade,
  gemini_ciphertext text,
  youtube_ciphertext text,
  gemini_validated_at timestamptz,
  youtube_validated_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table user_api_connections enable row level security;

-- Oturum kapasitesi
create table active_sessions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  started_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table session_waitlist (
  user_id uuid primary key references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now()
);

alter table active_sessions enable row level security;
alter table session_waitlist enable row level security;

-- Demo vitrini (~20 video)
create table demo_vitrine (
  rank integer primary key check (rank >= 1 and rank <= 50),
  video_id text not null references videos (id) on delete cascade
);

alter table demo_vitrine enable row level security;

-- Çoklu syllabus
alter table syllabi rename to syllabi_legacy;
drop index syllabi_created_idx;

create table syllabi (
  id uuid primary key default gen_random_uuid (),
  video_id text not null references videos (id) on delete cascade,
  author_user_id uuid references auth.users (id) on delete set null,
  content jsonb not null,
  model text not null,
  created_at timestamptz not null default now()
);

create index syllabi_video_idx on syllabi (video_id);
create index syllabi_author_idx on syllabi (author_user_id);
create index syllabi_created_idx on syllabi (created_at);

alter table syllabi enable row level security;

insert into syllabi (video_id, author_user_id, content, model, created_at)
select video_id, null, content, model, created_at
from syllabi_legacy;

drop table syllabi_legacy;

create table syllabus_votes (
  syllabus_id uuid not null references syllabi (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  value smallint not null check (value in (-1, 1)),
  primary key (syllabus_id, user_id)
);

alter table syllabus_votes enable row level security;

delete from syllabus_jobs;

alter table syllabus_jobs drop constraint syllabus_jobs_pkey;

alter table syllabus_jobs
add column author_user_id uuid not null references auth.users (id) on delete cascade;

alter table syllabus_jobs add primary key (video_id, author_user_id);