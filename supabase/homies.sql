-- HOMIES backend. Safe to re-run. Service role only: RLS is on with no policies,
-- and every function is revoked from the public API roles.
--
-- keeper_id is the SHA-256 of a player's shelf code. The code itself is a
-- password and is never stored, logged, or placed in a file path.

create table if not exists public.homie_keepers (
  id text primary key check (id ~ '^[a-f0-9]{64}$'),
  created_at timestamptz not null default now()
);

-- One row per player: clock, stats, story, situations. Portraits live in storage.
create table if not exists public.homie_saves (
  keeper_id text primary key references public.homie_keepers (id) on delete cascade,
  state jsonb not null check (pg_column_size(state) < 400000),
  touched_at bigint not null,
  rev integer not null default 1,
  updated_at timestamptz not null default now()
);

-- The key includes the keeper, so nobody can write over someone else's Homie.
create table if not exists public.custom_homies (
  keeper_id text not null references public.homie_keepers (id) on delete cascade,
  id text not null check (id ~ '^c[a-z0-9]{4,16}$'),
  profile jsonb not null,
  portrait_path text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (keeper_id, id)
);

create table if not exists public.homie_reels (
  keeper_id text not null references public.homie_keepers (id) on delete cascade,
  id text not null check (id ~ '^r[a-z0-9]{4,24}$'),
  homie_id text not null check (homie_id ~ '^[a-z][a-z0-9]{3,16}$'),
  caption text not null,
  mime text not null,
  storage_path text not null,
  created_at timestamptz not null default now(),
  primary key (keeper_id, id)
);
create index if not exists homie_reels_homie on public.homie_reels (keeper_id, homie_id);

-- A Homie of a real person. They open the link, claim it, and edit it themselves.
create table if not exists public.homie_links (
  token_hash text primary key check (token_hash ~ '^[a-f0-9]{64}$'),
  keeper_id text not null,
  homie_id text not null,
  status text not null default 'open' check (status in ('open', 'claimed', 'removed')),
  owner_hash text check (owner_hash ~ '^[a-f0-9]{64}$'),
  patch jsonb not null default '{}'::jsonb,
  portrait_path text,
  flyspace text check (flyspace ~ '^[A-Za-z0-9_.-]{2,40}$'),
  flyspace_code text not null,
  flyspace_verified_at timestamptz,
  expires_at timestamptz not null default now() + interval '30 days',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (keeper_id, homie_id),
  foreign key (keeper_id, homie_id) references public.custom_homies (keeper_id, id) on delete cascade
);

create table if not exists public.homie_usage (
  bucket text not null,
  day date not null default (now() at time zone 'utc')::date,
  used integer not null default 0,
  primary key (bucket, day)
);

alter table public.homie_keepers enable row level security;
alter table public.homie_saves enable row level security;
alter table public.custom_homies enable row level security;
alter table public.homie_reels enable row level security;
alter table public.homie_links enable row level security;
alter table public.homie_usage enable row level security;

revoke all on public.homie_keepers, public.homie_saves, public.custom_homies,
  public.homie_reels, public.homie_links, public.homie_usage from anon, authenticated;
grant all on public.homie_keepers, public.homie_saves, public.custom_homies,
  public.homie_reels, public.homie_links, public.homie_usage to service_role;

-- Save only when the caller saw the latest revision. On a conflict the stored
-- row comes back so the client can merge.
create or replace function public.homie_save_put(p_keeper text, p_state jsonb, p_touched bigint, p_rev integer)
returns table (saved boolean, rev integer, touched_at bigint, state jsonb)
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.homie_keepers (id) values (p_keeper) on conflict do nothing;
  if p_rev = 0 then
    insert into public.homie_saves as s (keeper_id, state, touched_at)
      values (p_keeper, p_state, p_touched) on conflict (keeper_id) do nothing;
    if found then
      return query select true, 1, p_touched, null::jsonb;
      return;
    end if;
  else
    update public.homie_saves s
      set state = p_state, touched_at = p_touched, rev = s.rev + 1, updated_at = now()
      where s.keeper_id = p_keeper and s.rev = p_rev;
    if found then
      return query select true, p_rev + 1, p_touched, null::jsonb;
      return;
    end if;
  end if;
  return query select false, s.rev, s.touched_at, s.state from public.homie_saves s where s.keeper_id = p_keeper;
end $$;

-- Count one use against every bucket, or none of them if any is full.
create or replace function public.homie_take(p_buckets text[], p_limits integer[])
returns boolean
language plpgsql security invoker set search_path = '' as $$
declare
  today date := (now() at time zone 'utc')::date;
  i integer;
begin
  for i in 1 .. array_length(p_buckets, 1) loop
    insert into public.homie_usage as u (bucket, day, used) values (p_buckets[i], today, 1)
      on conflict (bucket, day) do update set used = u.used + 1 where u.used < p_limits[i];
    if not found then
      raise exception 'homie_limit' using errcode = 'P0001';
    end if;
  end loop;
  if random() < 0.02 then
    delete from public.homie_usage where day < today - 7;
  end if;
  return true;
exception when sqlstate 'P0001' then
  return false;
end $$;

revoke all on function public.homie_save_put(text, jsonb, bigint, integer) from public, anon, authenticated;
revoke all on function public.homie_take(text[], integer[]) from public, anon, authenticated;
grant execute on function public.homie_save_put(text, jsonb, bigint, integer) to service_role;
grant execute on function public.homie_take(text[], integer[]) to service_role;

-- Private bucket: portraits are read through the server, moments by signed URL.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('homie-files', 'homie-files', false, 2500000,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4'])
on conflict (id) do update set public = false;
