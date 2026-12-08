import { create } from "zustand";

import { supabase } from "@/lib/supabase";
import { startOfWeek } from "@/lib/time";
import type { FriendActivityType } from "@/types/friend";
import type { LeaderboardEntry } from "@/types/leaderboard";

type LeaderboardState = {
  /** You and your accepted friends, highest weekly XP first. */
  entries: LeaderboardEntry[];
  /** true once the leaderboard has been fetched (even if it failed). */
  isLoaded: boolean;
  isLoading: boolean;
  loadLeaderboard: (userId: string) => Promise<void>;
  clearLeaderboard: () => void;
};

export const useLeaderboardStore = create<LeaderboardState>()((set) => ({
  entries: [],
  isLoaded: false,
  isLoading: false,

  loadLeaderboard: async (userId) => {
    set({ isLoading: true });

    // 1. Who's on the board: you + accepted friends (RLS returns only yours).
    const { data: friendships, error: friendsError } = await supabase
      .from("friendships")
      .select("requester_id, addressee_id")
      .eq("status", "accepted");
    if (friendsError) {
      console.warn("Failed to load friends:", friendsError.message);
    }

    const friendIds = (friendships ?? []).map((item) =>
      item.requester_id === userId ? item.addressee_id : item.requester_id,
    );
    const ids = [userId, ...friendIds];
    const weekStart = startOfWeek().toISOString();

    // 2. Profiles, this week's XP and this week's activity, all at once.
    const [profilesResult, completionsResult, activityResult] =
      await Promise.all([
        supabase
          .from("profiles")
          .select(
            "id, display_name, avatar_url, current_language_id, current_streak",
          )
          .in("id", ids),
        supabase
          .from("lesson_completions")
          .select("user_id, xp_earned, completed_at")
          .in("user_id", ids)
          .gte("completed_at", weekStart)
          .order("completed_at", { ascending: false }),
        supabase
          .from("activity_events")
          .select("user_id, type")
          .in("user_id", ids)
          .gte("created_at", weekStart)
          .order("created_at", { ascending: false }),
      ]);

    for (const result of [profilesResult, completionsResult, activityResult]) {
      if (result.error) {
        console.warn("Failed to load leaderboard:", result.error.message);
      }
    }

    const completions = completionsResult.data ?? [];
    const activities = activityResult.data ?? [];

    // Both lists are newest first, so `find` returns the latest one.
    const entries: LeaderboardEntry[] = (profilesResult.data ?? []).map(
      (profile) => {
        const own = completions.filter((item) => item.user_id === profile.id);
        const activity = activities.find((item) => item.user_id === profile.id);

        return {
          profile,
          weeklyXp: own.reduce((sum, item) => sum + item.xp_earned, 0),
          latestActivity: (activity?.type as FriendActivityType) ?? null,
          lastActiveAt: own[0]?.completed_at ?? null,
        };
      },
    );

    // Most XP first; ties are sorted by name so the order doesn't jump around.
    entries.sort(
      (a, b) =>
        b.weeklyXp - a.weeklyXp ||
        (a.profile.display_name ?? "").localeCompare(
          b.profile.display_name ?? "",
        ),
    );

    set({ entries, isLoaded: true, isLoading: false });
  },

  clearLeaderboard: () =>
    set({ entries: [], isLoaded: false, isLoading: false }),
}));
