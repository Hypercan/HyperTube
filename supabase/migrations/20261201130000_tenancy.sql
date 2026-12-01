alter table goals add column user_id uuid references auth.users (id) on delete cascade;
create index goals_user_idx on goals (user_id);

alter table channels add column user_id uuid references auth.users (id) on delete cascade;
create index channels_user_idx on channels (user_id);