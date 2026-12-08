import { supabase } from "@/lib/supabase";

// Usernames: 3–20 lowercase letters, numbers or underscores.
// The database checks the same rule (see the username_format migration).
export const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;

export const USERNAME_HINT = "3–20 letters, numbers or underscores";

/** Works before sign-in too, so the sign-up screen can check early. */
export async function isUsernameAvailable(username: string) {
  const { data, error } = await supabase.rpc("is_username_available", {
    name: username,
  });
  if (error) throw error;
  return data;
}
