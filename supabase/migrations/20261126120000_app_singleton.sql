-- Single row for server-only operational timestamps (manual Akış yenileme cooldown).
create table app_singleton (
  id int primary key check (id = 1),
  last_manual_pipeline_at timestamptz
);

insert into app_singleton (id) values (1);

alter table app_singleton enable row level security;