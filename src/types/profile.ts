import type { Tables } from "@/types/database";

// The signed-in user's row from the `profiles` table.
export type Profile = Tables<"profiles">;

// A finished lesson, used for progress and today's XP.
export type LessonCompletion = Pick<
  Tables<"lesson_completions">,
  "lesson_id" | "xp_earned" | "completed_at"
>;
