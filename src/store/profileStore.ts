import { create } from "zustand";

import { supabase } from "@/lib/supabase";
import type { LanguageId } from "@/types/language";
import type { Profile } from "@/types/profile";

// The Clerk user fields we copy into a new profile.
type ClerkUser = {
  id: string;
  firstName: string | null;
  imageUrl: string;
};

type ProfileState = {
  profile: Profile | null;
  /** true once we've tried to load the profile for the signed-in user. */
  isLoaded: boolean;
  loadProfile: (user: ClerkUser) => Promise<void>;
  refreshProfile: () => Promise<void>;
  setLanguage: (languageId: LanguageId) => Promise<void>;
  clearProfile: () => void;
};

export const useProfileStore = create<ProfileState>()((set, get) => ({
  profile: null,
  isLoaded: false,

  loadProfile: async (user) => {
    // First sign-in creates the row; later sign-ins leave it untouched.
    const { error: createError } = await supabase.from("profiles").upsert(
      {
        id: user.id,
        display_name: user.firstName,
        avatar_url: user.imageUrl,
      },
      { onConflict: "id", ignoreDuplicates: true },
    );
    if (createError) console.warn("Failed to create profile:", createError.message);

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();
    if (error) console.warn("Failed to load profile:", error.message);

    set({ profile: data, isLoaded: true });
  },

  // Re-fetch after XP or streak change (they're updated by the database).
  refreshProfile: async () => {
    const id = get().profile?.id;
    if (!id) return;

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", id)
      .single();
    if (error) console.warn("Failed to refresh profile:", error.message);
    else set({ profile: data });
  },

  setLanguage: async (languageId) => {
    const id = get().profile?.id;
    if (!id) throw new Error("No profile loaded");

    // Remember when the user started this language (skipped if already started).
    const { error: startError } = await supabase
      .from("user_languages")
      .upsert(
        { language_id: languageId },
        { onConflict: "user_id,language_id", ignoreDuplicates: true },
      );
    if (startError) throw startError;

    const { data, error } = await supabase
      .from("profiles")
      .update({ current_language_id: languageId })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;

    set({ profile: data });
  },

  clearProfile: () => set({ profile: null, isLoaded: false }),
}));
