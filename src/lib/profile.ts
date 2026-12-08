import { formatDayLabel, startOfToday, startOfWeek } from "@/lib/time";
import type { ActivityRowType } from "@/types/friend";
import type { LessonCompletion, RecentActivity } from "@/types/profile";

/** Weekly XP, today's XP and how many different lessons were finished. */
export function getProfileStats(completions: LessonCompletion[]) {
  const weekStart = startOfWeek().getTime();
  const todayStart = startOfToday().getTime();
  let weeklyXp = 0;
  let todayXp = 0;
  let lessonsToday = 0;

  for (const completion of completions) {
    const time = new Date(completion.completed_at).getTime();
    if (time >= weekStart) weeklyXp += completion.xp_earned;
    if (time >= todayStart) {
      todayXp += completion.xp_earned;
      lessonsToday += 1;
    }
  }

  // Replays add another row, so count each lesson once.
  const lessonsDone = new Set(completions.map((item) => item.lesson_id)).size;

  return { weeklyXp, todayXp, lessonsToday, lessonsDone };
}

/** Title + message for the streak card. */
export function getStreakCopy(streak: number, lessonsToday: number) {
  if (streak === 0) {
    return { title: "No streak yet", message: "Finish a lesson to start one" };
  }

  return {
    title: `${streak} day streak`,
    message:
      lessonsToday > 0
        ? "Keep your spark going"
        : "Finish a lesson to keep it alive",
  };
}

/** What an activity row on the profile screen shows. */
export function describeRecentActivity(
  item: RecentActivity,
  completions: LessonCompletion[],
): { type: ActivityRowType; title: string; description: string; xp?: number } {
  const day = formatDayLabel(item.date);

  if (item.kind === "streak") {
    return {
      type: "streak",
      title: `Reached a ${item.days}-day streak`,
      description: `${item.language} · ${day}`,
    };
  }

  // Finished this lesson before? Then it was a review.
  const time = new Date(item.date).getTime();
  const isReview = completions.some(
    (completion) =>
      completion.lesson_id === item.lessonId &&
      new Date(completion.completed_at).getTime() < time,
  );

  return {
    type: isReview ? "review" : "completed",
    title: isReview ? "Reviewed a lesson" : "Finished a lesson",
    description: `${item.lessonTitle} · ${day}`,
    xp: item.xp,
  };
}
