import type { WeeklyChallenge } from "@/types/friend";

// Progress (lessons finished this week by you + your friends) comes from
// the friends store. Only the copy and the goal live here.
export const weeklyChallenge: WeeklyChallenge = {
  title: "Good company.\nGreat progress.",
  description: "Finish 20 lessons together",
  total: 20,
};
