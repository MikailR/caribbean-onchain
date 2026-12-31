-- Caribbean Onchain members area: database setup.
-- Run once in the Supabase dashboard: SQL Editor > New query > paste > Run.
-- This file is public. Never add real member emails or private events here;
-- add those in the dashboard's Table Editor.

-- Helper functions live in a schema the website cannot call directly.
create schema if not exists private;

-- Who counts as a member. Emails are stored in lower case.
create table public.members (
  email      text primary key check (email = lower(trim(email))),
  name       text not null,
  created_at timestamptz not null default now()
);

-- Members-only calendar entries, such as private arrivals.
create table public.member_events (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 80),
  starts_on  date not null,
  ends_on    date check (ends_on >= starts_on),
  place      text not null check (char_length(place) between 1 and 80),
  about      text not null default '' check (char_length(about) <= 400),
  url        text check (url ~ '^https://')
);

-- Dates members ask to host. To approve one, set status to 'approved' in the Table Editor.
create table public.hosting_requests (
  id         uuid primary key default gen_random_uuid(),
  created_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  status     text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  name       text not null check (char_length(name) between 1 and 60),
  starts_on  date not null,
  ends_on    date check (ends_on >= starts_on),
  place      text not null check (char_length(place) between 1 and 80),
  guests     integer not null check (guests between 1 and 5000),
  audience   text not null check (audience in ('everyone', 'members')),
  about      text not null default '' check (char_length(about) <= 300)
);

-- The signed-in person's Google email. Reads the Google identity itself, so an
-- account made any other way cannot claim a member's email address.
create function private.google_email() returns text
language sql stable security definer set search_path = '' as $$
  select lower(i.identity_data ->> 'email')
  from auth.identities i
  where i.user_id = (select auth.uid())
    and i.provider = 'google'
    and (i.identity_data ->> 'email_verified')::boolean
  limit 1
$$;

create function private.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members m where m.email = private.google_email())
$$;

revoke all on schema private from public;
revoke all on all functions in schema private from public;
grant usage on schema private to authenticated;
grant execute on function private.google_email(), private.is_member() to authenticated;

-- Row level security: nothing is readable or writable unless a policy below allows it.
alter table public.members enable row level security;
alter table public.member_events enable row level security;
alter table public.hosting_requests enable row level security;

revoke all on public.members, public.member_events, public.hosting_requests from anon, authenticated;
grant select on public.members, public.member_events, public.hosting_requests to authenticated;
-- Members can fill in only these columns, so nobody can approve their own request.
grant insert (name, starts_on, ends_on, place, guests, audience, about) on public.hosting_requests to authenticated;
grant delete on public.hosting_requests to authenticated;

create policy "See your own membership" on public.members
  for select to authenticated using (email = (select private.google_email()));

create policy "Members see private events" on public.member_events
  for select to authenticated using ((select private.is_member()));

create policy "Members see requests" on public.hosting_requests
  for select to authenticated
  using ((select private.is_member()) and (status <> 'declined' or created_by = (select auth.uid())));

create policy "Members send requests" on public.hosting_requests
  for insert to authenticated
  with check ((select private.is_member()) and created_by = (select auth.uid()) and status = 'pending');

create policy "Members cancel their own pending requests" on public.hosting_requests
  for delete to authenticated
  using ((select private.is_member()) and created_by = (select auth.uid()) and status = 'pending');
