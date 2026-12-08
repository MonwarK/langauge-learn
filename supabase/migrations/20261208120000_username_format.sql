-- =============================================================================
-- Usernames
--
-- `profiles.username` is already `unique`. This adds the format rule:
-- 3–20 characters, lowercase letters, numbers and underscores only.
-- Because usernames are always lowercase, "Maya" and "maya" can't both exist.
-- =============================================================================

alter table public.profiles
  add constraint profiles_username_format
  check (username ~ '^[a-z0-9_]{3,20}$');
