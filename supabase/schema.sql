-- The team area's database. Paste this whole file into Supabase > SQL Editor and press Run.
-- It is safe to run again: it only creates what is missing and replaces the rules.
--
-- Who sees what (enforced by row-level security, not by the website):
--   * Nobody sees anything unless their email is in the members table.
--   * Members (coach and families) see the schedule, roster first names, RSVPs,
--     announcements and snack sign-ups.
--   * Families change RSVPs and snack sign-ups only for their own player.
--   * Attendance is seen by the coach and by each player's own family.
--   * Only the coach adds or changes events, players, attendance, announcements and members,
--     and only the coach sees members' email addresses.

create table if not exists members (
  email text primary key check (email = lower(email)),
  role text not null check (role in ('coach', 'family')),
  created_at timestamptz not null default now()
);

create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  jersey int,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists member_players (
  email text not null references members(email) on delete cascade,
  player_id uuid not null references players(id) on delete cascade,
  primary key (email, player_id)
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('practice', 'game', 'event')),
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  arrival text,
  location text,
  uniform text,
  notes text,
  canceled boolean not null default false,
  plan_id text,
  created_at timestamptz not null default now()
);

create table if not exists rsvps (
  event_id uuid not null references events(id) on delete cascade,
  player_id uuid not null references players(id) on delete cascade,
  status text not null check (status in ('going', 'maybe', 'no')),
  updated_at timestamptz not null default now(),
  primary key (event_id, player_id)
);

create table if not exists attendance (
  event_id uuid not null references events(id) on delete cascade,
  player_id uuid not null references players(id) on delete cascade,
  status text not null check (status in ('present', 'late', 'absent')),
  primary key (event_id, player_id)
);

create table if not exists announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists snack_slots (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  item text not null,
  player_id uuid references players(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Helpers. "security definer" lets the rules look at members without a loop of rules.
create or replace function my_email() returns text
  language sql stable as $$ select lower(coalesce(auth.jwt() ->> 'email', '')) $$;

create or replace function is_member() returns boolean
  language sql stable security definer set search_path = public as
  $$ select exists (select 1 from members where email = my_email()) $$;

create or replace function is_coach() returns boolean
  language sql stable security definer set search_path = public as
  $$ select exists (select 1 from members where email = my_email() and role = 'coach') $$;

create or replace function is_my_player(pid uuid) returns boolean
  language sql stable security definer set search_path = public as
  $$ select exists (select 1 from member_players where email = my_email() and player_id = pid) $$;

-- Families claim or release a snack slot only for their own player; the coach can do either for anyone.
create or replace function claim_snack(slot uuid, player uuid) returns void
  language plpgsql security definer set search_path = public as $$
declare
  current_player uuid;
begin
  select player_id into current_player from snack_slots where id = slot;
  if not found then raise exception 'No such snack slot'; end if;
  if not is_coach() then
    if not is_member() then raise exception 'Not on the team'; end if;
    if player is not null and (current_player is not null or not is_my_player(player)) then
      raise exception 'That slot is taken, or that player is not yours';
    end if;
    if player is null and (current_player is null or not is_my_player(current_player)) then
      raise exception 'Only the family that claimed a slot can release it';
    end if;
  end if;
  update snack_slots set player_id = player where id = slot;
end $$;

revoke all on function claim_snack(uuid, uuid) from public, anon;
grant execute on function claim_snack(uuid, uuid) to authenticated;

-- Row-level security on every table.
alter table members enable row level security;
alter table players enable row level security;
alter table member_players enable row level security;
alter table events enable row level security;
alter table rsvps enable row level security;
alter table attendance enable row level security;
alter table announcements enable row level security;
alter table snack_slots enable row level security;

do $$
declare t text;
begin
  -- Drop old versions of these rules so the file can run again.
  for t in select unnest(array['members','players','member_players','events','rsvps','attendance','announcements','snack_slots']) loop
    execute format('drop policy if exists "read" on %I', t);
    execute format('drop policy if exists "coach writes" on %I', t);
    execute format('drop policy if exists "family writes" on %I', t);
  end loop;
end $$;

create policy "read" on members for select to authenticated using (is_coach() or email = my_email());
create policy "coach writes" on members for all to authenticated using (is_coach()) with check (is_coach());

create policy "read" on member_players for select to authenticated using (is_coach() or email = my_email());
create policy "coach writes" on member_players for all to authenticated using (is_coach()) with check (is_coach());

create policy "read" on players for select to authenticated using (is_member());
create policy "coach writes" on players for all to authenticated using (is_coach()) with check (is_coach());

create policy "read" on events for select to authenticated using (is_member());
create policy "coach writes" on events for all to authenticated using (is_coach()) with check (is_coach());

create policy "read" on announcements for select to authenticated using (is_member());
create policy "coach writes" on announcements for all to authenticated using (is_coach()) with check (is_coach());

create policy "read" on snack_slots for select to authenticated using (is_member());
create policy "coach writes" on snack_slots for all to authenticated using (is_coach()) with check (is_coach());

create policy "read" on rsvps for select to authenticated using (is_member());
create policy "coach writes" on rsvps for all to authenticated using (is_coach()) with check (is_coach());
create policy "family writes" on rsvps for all to authenticated using (is_my_player(player_id)) with check (is_my_player(player_id));

create policy "read" on attendance for select to authenticated using (is_coach() or is_my_player(player_id));
create policy "coach writes" on attendance for all to authenticated using (is_coach()) with check (is_coach());

-- Nothing is readable without signing in.
revoke all on all tables in schema public from anon;
