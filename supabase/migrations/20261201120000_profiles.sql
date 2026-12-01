create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  is_owner boolean not null default false,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

create or replace function public.handle_new_user ()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, coalesce(new.email, ''));
  return new;
end;
$$;

revoke execute on function public.handle_new_user () from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user ();

insert into public.profiles (id, email)
select id, coalesce(email, '')
from auth.users
on conflict (id) do nothing;