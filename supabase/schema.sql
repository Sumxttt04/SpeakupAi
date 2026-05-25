-- ============================================================
-- SpeakUp App — Supabase Database Schema
-- ============================================================
-- HOW TO USE:
--   1. Open your Supabase project
--   2. Click "SQL Editor" in the left sidebar
--   3. Paste this entire file and click "Run"
-- ============================================================

-- ── Table 1: Practice sessions ────────────────────────────────
-- Stores every conversation a user has with the AI tutor
create table if not exists practice_sessions (
  id            uuid        default gen_random_uuid() primary key,
  user_id       uuid        references auth.users not null,
  session_type  text        default 'conversation'
                            check(session_type in ('conversation','challenge','vocabulary')),
  messages      jsonb       default '[]',
  errors_found  integer     default 0,
  score         integer     default 0,   -- 0–100
  duration_secs integer     default 0,
  created_at    timestamptz default now()
);

create index if not exists idx_sessions_user_date
  on practice_sessions(user_id, created_at desc);

-- ── Table 2: Vocabulary progress ──────────────────────────────
-- Tracks each word a user has learned or is still learning
-- unique(user_id, word) prevents duplicate rows per user
create table if not exists vocabulary_progress (
  id              uuid        default gen_random_uuid() primary key,
  user_id         uuid        references auth.users not null,
  word            text        not null,
  definition      text,
  status          text        default 'new'
                              check(status in ('new','learning','mastered')),
  correct_count   integer     default 0,
  incorrect_count integer     default 0,
  next_review     date,
  created_at      timestamptz default now(),
  unique(user_id, word)
);

create index if not exists idx_vocab_user_status
  on vocabulary_progress(user_id, status);

-- ── Table 3: User streaks and XP ──────────────────────────────
-- One row per user — primary key is user_id
create table if not exists user_streaks (
  user_id        uuid    references auth.users primary key,
  current_streak integer default 0,
  longest_streak integer default 0,
  total_xp       integer default 0,
  level          integer default 1,
  last_active    date
);

-- ── Row Level Security ────────────────────────────────────────
-- Ensures each user can ONLY see their own data
-- Even if code has a bug, the database blocks cross-user access

alter table practice_sessions   enable row level security;
alter table vocabulary_progress enable row level security;
alter table user_streaks        enable row level security;

-- practice_sessions policies
create policy "users can read own sessions"
  on practice_sessions for select
  using (auth.uid() = user_id);

create policy "users can insert own sessions"
  on practice_sessions for insert
  with check (auth.uid() = user_id);

create policy "users can update own sessions"
  on practice_sessions for update
  using (auth.uid() = user_id);

-- vocabulary_progress policies
create policy "users can read own vocabulary"
  on vocabulary_progress for select
  using (auth.uid() = user_id);

create policy "users can insert own vocabulary"
  on vocabulary_progress for insert
  with check (auth.uid() = user_id);

create policy "users can update own vocabulary"
  on vocabulary_progress for update
  using (auth.uid() = user_id);

-- user_streaks policies
create policy "users can read own streaks"
  on user_streaks for select
  using (auth.uid() = user_id);

create policy "users can insert own streaks"
  on user_streaks for insert
  with check (auth.uid() = user_id);

create policy "users can update own streaks"
  on user_streaks for update
  using (auth.uid() = user_id);
