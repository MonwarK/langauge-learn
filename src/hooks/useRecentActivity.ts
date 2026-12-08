import { useCallback, useState } from "react";

import { supabase } from "@/lib/supabase";
import type { RecentActivity } from "@/types/profile";

/** How many items the profile screen shows. */
const LIMIT = 3;

// Streak events are written by the database (see the friend_activity migration):
// "Reached a 7-day streak in Spanish."
const STREAK_PATTERN = /^Reached a (\d+)-day streak in (.+)\.$/;

/** Your latest lessons and streak milestones, newest first. */
export function useRecentActivity(userId: string | undefined) {
  const [activity, setActivity] = useState<RecentActivity[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const loadActivity = useCallback(async () => {
    if (!userId) return;

    const [completionsResult, streaksResult] = await Promise.all([
      supabase
        .from("lesson_completions")
        .select("id, lesson_id, xp_earned, completed_at, lessons(title)")
        .eq("user_id", userId)
        .order("completed_at", { ascending: false })
        .limit(LIMIT),
      supabase
        .from("activity_events")
        .select("id, description, created_at")
        .eq("user_id", userId)
        .eq("type", "streak")
        .order("created_at", { ascending: false })
        .limit(LIMIT),
    ]);

    if (completionsResult.error) {
      console.warn("Failed to load activity:", completionsResult.error.message);
    }
    if (streaksResult.error) {
      console.warn("Failed to load streaks:", streaksResult.error.message);
    }

    const lessons: RecentActivity[] = (completionsResult.data ?? []).map(
      (item) => ({
        kind: "lesson",
        id: item.id,
        lessonId: item.lesson_id,
        lessonTitle: item.lessons.title,
        xp: item.xp_earned,
        date: item.completed_at,
      }),
    );

    const streaks: RecentActivity[] = [];
    for (const event of streaksResult.data ?? []) {
      const match = STREAK_PATTERN.exec(event.description);
      if (!match) continue;
      streaks.push({
        kind: "streak",
        id: event.id,
        days: Number(match[1]),
        language: match[2],
        date: event.created_at,
      });
    }

    // Mix both lists by date and keep the newest few.
    const merged = [...lessons, ...streaks]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, LIMIT);

    setActivity(merged);
    setIsLoaded(true);
  }, [userId]);

  return { activity, isLoaded, loadActivity };
}
