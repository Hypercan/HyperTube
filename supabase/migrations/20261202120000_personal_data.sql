-- Kaynak kanal, Ön eleme and Akış become per Kullanıcı; videos stay shared.

-- Rows nobody claimed yet go to the Sahip, as claimLegacyData does on sign-in.
update goals
set user_id = (select id from profiles where is_owner order by created_at limit 1)
where user_id is null;

update channels
set user_id = (select id from profiles where is_owner order by created_at limit 1)
where user_id is null;

-- Kaynak kanal: one row per (Kullanıcı, kanal), so two Kullanıcılar can add the same channel.
delete from channels where user_id is null;
alter table channels alter column user_id set not null;
alter table channels drop constraint channels_pkey;
alter table channels add primary key (user_id, id);
drop index channels_user_idx;

-- Ön eleme: the Kullanıcı is the one whose Hedef it was assigned to; goal-less ones cannot be attributed.
alter table screenings add column user_id uuid references auth.users (id) on delete cascade;

update screenings s
set user_id = g.user_id
from goals g
where g.id = s.goal_id;

delete from screenings where user_id is null;
alter table screenings alter column user_id set not null;
alter table screenings drop constraint screenings_pkey;
alter table screenings add primary key (user_id, video_id);
create index screenings_video_idx on screenings (video_id);

-- Akış girdileri: same derivation through the entry's Hedef.
alter table feed_entries add column user_id uuid references auth.users (id) on delete cascade;

update feed_entries f
set user_id = g.user_id
from goals g
where g.id = f.goal_id;

delete from feed_entries where user_id is null;
alter table feed_entries alter column user_id set not null;
alter table feed_entries drop constraint feed_entries_pkey;
alter table feed_entries add primary key (user_id, feed_date, video_id);

-- Manuel Akış yenileme cooldown moves from the app-wide singleton to each Kullanıcı.
alter table profiles add column last_manual_refresh_at timestamptz;
drop table app_singleton;
