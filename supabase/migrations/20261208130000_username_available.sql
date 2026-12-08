-- =============================================================================
-- Username availability check
--
-- The sign-up screen checks the username before the account exists, so the
-- user isn't signed in yet and can't read `profiles` (RLS). This function
-- only answers "is this username free?" and reveals nothing else.
-- =============================================================================

create function public.is_username_available(name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1 from public.profiles where username = lower(name)
  );
$$;

grant execute on function public.is_username_available(text) to anon, authenticated;
