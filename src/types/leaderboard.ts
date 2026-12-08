import type { Tables } from "@/types/database";
import type { FriendActivityType } from "@/types/friend";

/** Profile fields the leaderboard shows for each person. */
export type LeaderboardProfile = Pick<
  Tables<"profiles">,
  "id" | "display_name" | "avatar_url" | "current_language_id" | "current_streak"
>;

/** One person on the leaderboard (you or an accepted friend). */
export type LeaderboardEntry = {
  profile: LeaderboardProfile;
  /** XP earned since Monday. */
  weeklyXp: number;
  /** Their newest activity event this week, if any. */
  latestActivity: FriendActivityType | null;
  /** When they last finished a lesson this week (ISO date), if ever. */
  lastActiveAt: string | null;
};
