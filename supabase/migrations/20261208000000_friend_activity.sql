-- =============================================================================
-- Friends activity feed
--
-- Activity events are written by the database when a lesson is completed,
-- never by the app. That way nobody can post fake activity for themselves.
--
-- Events:
--   lesson  "Maya finished a lesson"   first time a lesson is completed
--   module  "Leo finished a module"    the last lesson of a module is completed
--   streak  "Sofia is on a roll"       the streak reaches a milestone (3, 7, 14...)
-- =============================================================================


-- 1. Allow the new 'lesson' event type ('words' is kept for vocabulary later).
alter table public.activity_events drop constraint activity_events_type_check;
alter table public.activity_events
  add constraint activity_events_type_check
  check (type in ('streak', 'module', 'words', 'lesson'));


-- 2. Only the trigger below may create events.
drop policy "Post own activity" on public.activity_events;
revoke insert, update, delete on public.activity_events from authenticated, anon;


-- 3. Accepting a request must set the status to 'accepted'.
drop policy "Accept friend request" on public.friendships;
create policy "Accept friend request" on public.friendships
  for update to authenticated
  using (addressee_id = (select auth.jwt()->>'sub'))
  with check (status = 'accepted');


-- 4. Post activity after each lesson completion.
create function public.handle_lesson_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  user_name       text;
  user_streak     int;
  lesson_title    text;
  lesson_module   uuid;
  module_title    text;
  language_name   text;
  times_completed int;
  completed_today int;
  module_lessons  int;
  module_done     int;
begin
  select coalesce(p.display_name, 'A friend'), p.current_streak
    into user_name, user_streak
  from public.profiles p
  where p.id = new.user_id;

  select l.title, l.module_id, m.title, lang.name
    into lesson_title, lesson_module, module_title, language_name
  from public.lessons l
  join public.modules m on m.id = l.module_id
  join public.languages lang on lang.id = m.language_id
  where l.id = new.lesson_id;

  -- Streak milestone: only on the first lesson of the day, which is the one
  -- that just raised the streak (see handle_lesson_completed).
  select count(*) into completed_today
  from public.lesson_completions
  where user_id = new.user_id
    and completed_at::date = new.completed_at::date;

  if completed_today = 1 and user_streak in (3, 7, 14, 30, 50, 100, 200, 365) then
    insert into public.activity_events (user_id, type, title, description)
    values (
      new.user_id,
      'streak',
      user_name || ' is on a roll',
      'Reached a ' || user_streak || '-day streak in ' || language_name || '.'
    );
  end if;

  -- Replaying a lesson doesn't post anything else.
  select count(*) into times_completed
  from public.lesson_completions
  where user_id = new.user_id and lesson_id = new.lesson_id;

  if times_completed > 1 then
    return null;
  end if;

  -- Was this the last unfinished lesson of the module?
  select count(*) into module_lessons
  from public.lessons
  where module_id = lesson_module;

  select count(distinct c.lesson_id) into module_done
  from public.lesson_completions c
  join public.lessons l on l.id = c.lesson_id
  where c.user_id = new.user_id and l.module_id = lesson_module;

  if module_done = module_lessons then
    insert into public.activity_events (user_id, type, title, description)
    values (
      new.user_id,
      'module',
      user_name || ' finished a module',
      module_title || ' · ' || language_name
    );
  else
    insert into public.activity_events (user_id, type, title, description)
    values (
      new.user_id,
      'lesson',
      user_name || ' finished a lesson',
      lesson_title || ' · ' || language_name
    );
  end if;

  return null;
end;
$$;

create trigger on_lesson_activity
  after insert on public.lesson_completions
  for each row execute function public.handle_lesson_activity();

-- Only the trigger should run this, never the API.
revoke execute on function public.handle_lesson_activity() from public, anon, authenticated;
