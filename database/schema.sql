-- White Horizon: database setup for Supabase (Postgres).
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run.
-- It is safe to run again: it only creates what is missing and rebuilds the policies.
--
-- Rules of the design (why is in docs/DATABASE.md):
--   * Nothing is readable or writable unless a policy below allows it (row level security).
--   * The game (role "anon") may add rows. It may read only the leaderboard.
--   * Nobody using the public key can change or delete a row.
--   * No personal data: only a nickname the player chooses, and anonymous ride numbers.

-- ---------- leaderboard: finished rides a player chose to submit ----------
create table if not exists public.scores (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  level       text    not null check (level in ('pine', 'ridge', 'peak')),
  nickname    text    not null check (char_length(nickname) between 1 and 16),
  score       integer not null check (score between 0 and 50000),
  time_s      numeric not null check (time_s between 1 and 1800),
  stars       integer not null check (stars between 0 and 400),
  falls       integer not null check (falls between 0 and 50),
  tricks      integer not null check (tricks between 0 and 400),
  version     text    not null default '' check (char_length(version) <= 20),
  -- a finish faster than the fastest careful ride we measured (44.5 / 64.8 / 91 s) is not believable
  constraint scores_possible_time check (
    (level = 'pine'  and time_s >= 35) or
    (level = 'ridge' and time_s >= 55) or
    (level = 'peak'  and time_s >= 80))
);
create index if not exists scores_best on public.scores (level, score desc);

-- ---------- ride logs: anonymous numbers about one ride, for the ML dashboard ----------
create table if not exists public.ride_logs (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  level       text    not null check (level in ('pine', 'ridge', 'peak')),
  mode        text    not null check (mode in ('ride', 'race')),
  finished    boolean not null,
  time_s      numeric not null check (time_s between 0 and 3600),
  distance_m  numeric not null check (distance_m between 0 and 2500),
  score       integer not null check (score between 0 and 50000),
  stars       integer not null check (stars between 0 and 400),
  hearts      integer not null check (hearts between 0 and 50),
  falls       integer not null check (falls between 0 and 50),
  tricks      integer not null check (tricks between 0 and 400),
  controls    text    not null check (controls in ('keys', 'swipe', 'buttons')),
  graphics    text    not null check (graphics in ('high', 'medium', 'low')),
  version     text    not null default '' check (char_length(version) <= 20)
);

-- ---------- security ----------
alter table public.scores    enable row level security;
alter table public.ride_logs enable row level security;

grant usage on schema public to anon;
revoke all on public.scores, public.ride_logs from anon;
grant select, insert on public.scores    to anon;
grant insert         on public.ride_logs to anon;

drop policy if exists "anyone can read the leaderboard" on public.scores;
create policy "anyone can read the leaderboard"
  on public.scores for select to anon using (true);

drop policy if exists "the game can add a score" on public.scores;
create policy "the game can add a score"
  on public.scores for insert to anon with check (true);   -- the table checks above decide what is allowed

drop policy if exists "the game can add a ride log" on public.ride_logs;
create policy "the game can add a ride log"
  on public.ride_logs for insert to anon with check (true);
-- There is no select policy on ride_logs: the public key cannot read them back.
-- The dashboard will read them with a login of yours, never from the game.
