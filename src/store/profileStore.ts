import { create } from "zustand";

import { supabase } from "@/lib/supabase";
import { USERNAME_PATTERN } from "@/lib/username";
import type { LanguageId } from "@/types/language";
import type { Profile } from "@/types/profile";

// The Clerk user fields we copy into a new profile.
type ClerkUser = {
  id: string;
  firstName: string | null;
  imageUrl: string;
  /** Email sign-ups store the username they picked here. */
  unsafeMetadata: { username?: unknown };
};

// Postgres error code for a unique constraint violation.
const UNIQUE_VIOLATION = "23505";

type ProfileState = {
  profile: Profile | null;
  /** true once we've tried to load the profile for the signed-in user. */
  isLoaded: boolean;
  /** No username yet (e.g. Google sign-ups): pick one before using the app. */
  needsUsername: boolean;
  loadProfile: (user: ClerkUser) => Promise<void>;
  refreshProfile: () => Promise<void>;
  setLanguage: (languageId: LanguageId) => Promise<void>;
  /** Saves the username. Returns false if someone else already has it. */
  setUsername: (username: string) => Promise<boolean>;
  clearProfile: () => void;
};

export const useProfileStore = create<ProfileState>()((set, get) => ({
  profile: null,
  isLoaded: false,
  needsUsername: false,

  loadProfile: async (user) => {
    const pickedUsername = user.unsafeMetadata.username;
    const newProfile = {
      id: user.id,
      display_name: user.firstName,
      avatar_url: user.imageUrl,
      username:
        typeof pickedUsername === "string" &&
        USERNAME_PATTERN.test(pickedUsername)
          ? pickedUsername
          : null,
    };

    // First sign-in creates the row; later sign-ins leave it untouched.
    const createProfile = (profile: typeof newProfile) =>
      supabase
        .from("profiles")
        .upsert(profile, { onConflict: "id", ignoreDuplicates: true });

    let { error: createError } = await createProfile(newProfile);

    // Someone took the username after it was checked on the sign-up screen.
    // Create the profile without it; the user picks another one next.
    if (createError?.code === UNIQUE_VIOLATION) {
      ({ error: createError } = await createProfile({
        ...newProfile,
        username: null,
      }));
    }
    if (createError) console.warn("Failed to create profile:", createError.message);

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();
    if (error) console.warn("Failed to load profile:", error.message);

    set({
      profile: data,
      isLoaded: true,
      needsUsername: data !== null && !data.username,
    });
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

  setUsername: async (username) => {
    const id = get().profile?.id;
    if (!id) throw new Error("No profile loaded");

    const { data, error } = await supabase
      .from("profiles")
      .update({ username })
      .eq("id", id)
      .select()
      .single();
    if (error?.code === UNIQUE_VIOLATION) return false;
    if (error) throw error;

    set({ profile: data, needsUsername: false });
    return true;
  },

  clearProfile: () =>
    set({ profile: null, isLoaded: false, needsUsername: false }),
}));
