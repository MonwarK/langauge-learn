-- =============================================================================
-- Lingo Learn: initial schema
--
-- Auth is handled by Clerk (Supabase "third-party auth" integration).
-- Every request carries the Clerk session token, so:
--   auth.jwt()->>'sub'  = the signed-in Clerk user id (e.g. "user_2abc...")
-- That's why all user ids below are `text`, not `uuid`.
--
-- Lesson questions are NOT stored here: they are AI-generated per lesson
-- using the lesson's `focus` text.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. Content: languages → modules → lessons (read-only for users)
-- -----------------------------------------------------------------------------

create table public.languages (
  id        text primary key,          -- 'es', 'fr', 'ja', ...
  name      text not null,
  flag      text not null,
  tagline   text not null,
  greeting  text not null,             -- "Hello" in this language
  position  int  not null
);

create table public.modules (
  id           uuid primary key default gen_random_uuid(),
  language_id  text not null references public.languages (id) on delete cascade,
  slug         text not null,          -- 'essentials', 'out-in-the-world', ...
  position     int  not null,          -- 1, 2, 3... (shown as "01", "02")
  title        text not null,
  description  text not null,
  tagline      text not null,
  unique (language_id, slug),
  unique (language_id, position)
);

create table public.lessons (
  id         uuid primary key default gen_random_uuid(),
  module_id  uuid not null references public.modules (id) on delete cascade,
  slug       text not null,
  position   int  not null,
  title      text not null,
  subtitle   text not null,
  focus      text not null,            -- brief for the AI question generator
  xp_reward  int  not null default 10,
  unique (module_id, slug),
  unique (module_id, position)
);


-- -----------------------------------------------------------------------------
-- 2. Users
-- -----------------------------------------------------------------------------

create table public.profiles (
  id                   text primary key default (auth.jwt()->>'sub'),  -- Clerk user id
  username             text unique,
  display_name         text,
  avatar_url           text,           -- Clerk image or a file in the `avatars` bucket
  current_language_id  text references public.languages (id),
  total_xp             int  not null default 0,
  current_streak       int  not null default 0,
  longest_streak       int  not null default 0,
  last_active_date     date,
  created_at           timestamptz not null default now()
);

-- Progress per language, so switching languages keeps your progress.
create table public.user_languages (
  user_id      text not null default (auth.jwt()->>'sub') references public.profiles (id) on delete cascade,
  language_id  text not null references public.languages (id) on delete cascade,
  xp           int  not null default 0,
  started_at   timestamptz not null default now(),
  primary key (user_id, language_id)
);

-- One row each time a user finishes a lesson (replays add another row).
create table public.lesson_completions (
  id            uuid primary key default gen_random_uuid(),
  user_id       text not null default (auth.jwt()->>'sub') references public.profiles (id) on delete cascade,
  lesson_id     uuid not null references public.lessons (id) on delete cascade,
  xp_earned     int  not null default 0,   -- set by the trigger below
  accuracy      smallint check (accuracy between 0 and 100),
  completed_at  timestamptz not null default now()
);

create index lesson_completions_user_idx on public.lesson_completions (user_id, completed_at desc);

-- Words the user has met in AI-generated lessons (for vocabulary review).
create table public.user_words (
  id           uuid primary key default gen_random_uuid(),
  user_id      text not null default (auth.jwt()->>'sub') references public.profiles (id) on delete cascade,
  language_id  text not null references public.languages (id) on delete cascade,
  word         text not null,
  translation  text not null,
  learned_at   timestamptz not null default now(),
  unique (user_id, language_id, word)
);


-- -----------------------------------------------------------------------------
-- 3. Social: friendships + activity feed
-- -----------------------------------------------------------------------------

create table public.friendships (
  id            uuid primary key default gen_random_uuid(),
  requester_id  text not null default (auth.jwt()->>'sub') references public.profiles (id) on delete cascade,
  addressee_id  text not null references public.profiles (id) on delete cascade,
  status        text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at    timestamptz not null default now(),
  check (requester_id <> addressee_id)
);

-- Only one friendship per pair, no matter who sent the request.
create unique index friendships_pair_idx
  on public.friendships (least(requester_id, addressee_id), greatest(requester_id, addressee_id));

create table public.activity_events (
  id           uuid primary key default gen_random_uuid(),
  user_id      text not null default (auth.jwt()->>'sub') references public.profiles (id) on delete cascade,
  type         text not null check (type in ('streak', 'module', 'words')),
  title        text not null,
  description  text not null,
  created_at   timestamptz not null default now()
);

create index activity_events_user_idx on public.activity_events (user_id, created_at desc);


-- -----------------------------------------------------------------------------
-- 4. XP + streak trigger
--
-- When a lesson is completed, the database (not the app) decides the XP and
-- updates the totals, so users can't give themselves free XP.
-- -----------------------------------------------------------------------------

create function public.handle_lesson_completed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  lesson_language text;
  new_streak int;
begin
  -- XP comes from the lesson, not from the app.
  select l.xp_reward, m.language_id
    into new.xp_earned, lesson_language
  from public.lessons l
  join public.modules m on m.id = l.module_id
  where l.id = new.lesson_id;

  -- Add XP to this language's progress.
  insert into public.user_languages (user_id, language_id, xp)
  values (new.user_id, lesson_language, new.xp_earned)
  on conflict (user_id, language_id)
  do update set xp = public.user_languages.xp + excluded.xp;

  -- Streak: same day = unchanged, yesterday = +1, otherwise restart at 1.
  select case
           when last_active_date = current_date     then current_streak
           when last_active_date = current_date - 1 then current_streak + 1
           else 1
         end
    into new_streak
  from public.profiles
  where id = new.user_id;

  update public.profiles
  set total_xp         = total_xp + new.xp_earned,
      current_streak   = new_streak,
      longest_streak   = greatest(longest_streak, new_streak),
      last_active_date = current_date
  where id = new.user_id;

  return new;
end;
$$;

create trigger on_lesson_completed
  before insert on public.lesson_completions
  for each row execute function public.handle_lesson_completed();

-- Only the trigger should run this, never the API.
revoke execute on function public.handle_lesson_completed() from public, anon, authenticated;


-- -----------------------------------------------------------------------------
-- 5. Row Level Security
-- -----------------------------------------------------------------------------

alter table public.languages          enable row level security;
alter table public.modules            enable row level security;
alter table public.lessons            enable row level security;
alter table public.profiles           enable row level security;
alter table public.user_languages     enable row level security;
alter table public.lesson_completions enable row level security;
alter table public.user_words         enable row level security;
alter table public.friendships        enable row level security;
alter table public.activity_events    enable row level security;

-- Content: anyone can read (the language picker shows before sign-in).
create policy "Content is public" on public.languages for select to anon, authenticated using (true);
create policy "Content is public" on public.modules   for select to anon, authenticated using (true);
create policy "Content is public" on public.lessons   for select to anon, authenticated using (true);

-- Profiles: everyone signed in can see profiles (friends, search, league),
-- but you can only create/edit your own.
create policy "Profiles are visible" on public.profiles
  for select to authenticated using (true);
create policy "Create own profile" on public.profiles
  for insert to authenticated with check (id = (select auth.jwt()->>'sub'));
create policy "Update own profile" on public.profiles
  for update to authenticated using (id = (select auth.jwt()->>'sub'));

-- Progress: visible to everyone signed in (league + friend progress),
-- written only by yourself.
create policy "Progress is visible" on public.user_languages
  for select to authenticated using (true);
create policy "Start own language" on public.user_languages
  for insert to authenticated with check (user_id = (select auth.jwt()->>'sub'));

create policy "Completions are visible" on public.lesson_completions
  for select to authenticated using (true);
create policy "Complete own lessons" on public.lesson_completions
  for insert to authenticated with check (user_id = (select auth.jwt()->>'sub'));

-- Words: private to you.
create policy "Own words" on public.user_words
  for all to authenticated
  using (user_id = (select auth.jwt()->>'sub'))
  with check (user_id = (select auth.jwt()->>'sub'));

-- Friendships: you see requests you sent or received.
-- You send requests, the other person accepts, either side can remove.
create policy "See own friendships" on public.friendships
  for select to authenticated
  using ((select auth.jwt()->>'sub') in (requester_id, addressee_id));
create policy "Send friend request" on public.friendships
  for insert to authenticated
  with check (requester_id = (select auth.jwt()->>'sub') and status = 'pending');
create policy "Accept friend request" on public.friendships
  for update to authenticated
  using (addressee_id = (select auth.jwt()->>'sub'));
create policy "Remove friendship" on public.friendships
  for delete to authenticated
  using ((select auth.jwt()->>'sub') in (requester_id, addressee_id));

-- Activity: you see your own events and your accepted friends' events.
create policy "See own and friends' activity" on public.activity_events
  for select to authenticated
  using (
    user_id = (select auth.jwt()->>'sub')
    or exists (
      select 1 from public.friendships f
      where f.status = 'accepted'
        and (
          (f.requester_id = (select auth.jwt()->>'sub') and f.addressee_id = activity_events.user_id)
          or (f.addressee_id = (select auth.jwt()->>'sub') and f.requester_id = activity_events.user_id)
        )
    )
  );
create policy "Post own activity" on public.activity_events
  for insert to authenticated
  with check (user_id = (select auth.jwt()->>'sub'));


-- -----------------------------------------------------------------------------
-- 6. Column permissions
--
-- RLS decides WHICH rows you can touch; these grants decide WHICH columns.
-- XP and streak columns are only changed by the trigger above.
-- -----------------------------------------------------------------------------

revoke insert, update on public.profiles from authenticated;
grant insert (id, username, display_name, avatar_url, current_language_id) on public.profiles to authenticated;
grant update (username, display_name, avatar_url, current_language_id)     on public.profiles to authenticated;

revoke insert, update on public.user_languages from authenticated;
grant insert (user_id, language_id) on public.user_languages to authenticated;

revoke insert, update on public.lesson_completions from authenticated;
grant insert (user_id, lesson_id, accuracy) on public.lesson_completions to authenticated;

revoke update on public.friendships from authenticated;
grant update (status) on public.friendships to authenticated;


-- -----------------------------------------------------------------------------
-- 7. Profile pictures (Storage)
--
-- Public bucket: anyone can view an avatar by URL.
-- Users upload into a folder named after their Clerk id:
--   avatars/user_2abc.../avatar.jpg
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true);

create policy "Upload own avatar" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.jwt()->>'sub'));
create policy "Update own avatar" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.jwt()->>'sub'));
create policy "Delete own avatar" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.jwt()->>'sub'));
