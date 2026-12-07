import { getClerkInstance } from "@clerk/expo";
import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY to your .env file",
  );
}

// Clerk handles sign-in, Supabase handles data.
// Every request sends the Clerk session token, so the database knows who
// is asking (auth.jwt()->>'sub' = Clerk user id) and RLS policies apply.
export const supabase = createClient<Database>(supabaseUrl, supabaseKey, {
  accessToken: async () => {
    const token = await getClerkInstance().session?.getToken();
    return token ?? null;
  },
});
