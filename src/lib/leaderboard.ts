import type { LeaderboardEntry } from "@/types/leaderboard";

const ORDINALS = [
  "first",
  "second",
  "third",
  "fourth",
  "fifth",
  "sixth",
  "seventh",
  "eighth",
  "ninth",
  "tenth",
];

/** 1 → "first", 2 → "second" ... 11 → "11th", 22 → "22nd" */
export function formatOrdinal(position: number): string {
  if (position <= ORDINALS.length) return ORDINALS[position - 1];

  const lastTwo = position % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${position}th`;
  const suffix = ["th", "st", "nd", "rd"][position % 10] ?? "th";
  return `${position}${suffix}`;
}

/** "14-day streak in French", "Finished a Japanese module"... */
export function describeEntry(entry: LeaderboardEntry, language: string) {
  const { latestActivity, profile, lastActiveAt } = entry;
  const inLanguage = language ? ` ${language}` : "";

  switch (latestActivity) {
    case "streak":
      return `${profile.current_streak}-day streak${language ? ` in ${language}` : ""}`;
    case "module":
      return `Finished a${inLanguage} module`;
    case "words":
      return `Learned new${inLanguage} words`;
    case "lesson":
      return `Finished a${inLanguage} lesson`;
  }

  // Replayed lessons earn XP but don't post activity.
  return lastActiveAt ? `Practised${inLanguage}` : "No lessons yet this week";
}

/** Grey card under the ranking: how far you are from the next spot. */
export function getStandingTip(entries: LeaderboardEntry[], userId: string) {
  const index = entries.findIndex((entry) => entry.profile.id === userId);
  const me = entries[index];

  if (!me || entries.length === 1) {
    return {
      title: "No friends to race yet",
      description: "Add friends to see how you stack up each week.",
    };
  }

  // First place: compare with whoever is second.
  if (index === 0) {
    const second = entries[1];
    const name = second.profile.display_name ?? "your friend";
    const lead = me.weeklyXp - second.weeklyXp;

    return lead > 0
      ? {
          title: `${lead} XP ahead of ${name}`,
          description: "You're in first place. Keep it up!",
        }
      : {
          title: `Tied with ${name}`,
          description: "Finish a lesson to take first place.",
        };
  }

  const above = entries[index - 1];
  const name = above.profile.display_name ?? "your friend";
  const gap = above.weeklyXp - me.weeklyXp;
  const place = formatOrdinal(index);

  return gap > 0
    ? {
        title: `${gap} XP behind ${name}`,
        description: `You're ${gap} XP away from tying for ${place}.`,
      }
    : {
        title: `Tied with ${name}`,
        description: `Finish a lesson to move up to ${place}.`,
      };
}
