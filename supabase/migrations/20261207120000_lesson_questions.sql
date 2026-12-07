-- AI-generated questions for each lesson.
-- Filled by `npm run generate:questions` (uses the service role key, so it
-- bypasses RLS). The app can only read them.

create table public.lesson_questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  type text not null check (type in ('mcq', 'fill-blank', 'speak')),
  -- The question itself, in the same shape as the `Question` type in
  -- src/types/lesson.ts (without the id, which comes from this row).
  data jsonb not null,
  created_at timestamptz not null default now()
);

create index lesson_questions_lesson_id_idx on public.lesson_questions (lesson_id);

alter table public.lesson_questions enable row level security;

create policy "Questions are readable by everyone"
  on public.lesson_questions for select
  to anon, authenticated
  using (true);

grant select on public.lesson_questions to anon, authenticated;
