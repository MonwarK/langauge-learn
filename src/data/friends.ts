import { images } from "@/constants/images";
import type { Friend, FriendActivity, WeeklyChallenge } from "@/types/friend";

// Mock friends data. A real friend system comes later.

/** Total friend count (the screen only shows the first few). */
export const totalFriends = 12;

export const friends: Friend[] = [
  { id: "maya", name: "Maya", languageId: "fr", avatar: images.avatarMaya },
  { id: "leo", name: "Leo", languageId: "ja", avatar: images.avatarLeo },
  { id: "sofia", name: "Sofia", languageId: "it", avatar: images.avatarSofia },
];

export const friendActivities: FriendActivity[] = [
  {
    id: "maya-streak",
    friendId: "maya",
    type: "streak",
    title: "Maya is on a roll",
    description: "Reached a 14-day streak in French.",
    timeAgo: "12 min ago",
  },
  {
    id: "leo-module",
    friendId: "leo",
    type: "module",
    title: "Leo finished a module",
    description: "The essentials · Japanese",
    timeAgo: "48 min ago",
  },
  {
    id: "sofia-words",
    friendId: "sofia",
    type: "words",
    title: "Sofia learned 12 new words",
    description: "Making moves in Italian.",
    timeAgo: "2 hours ago",
  },
];

export const weeklyChallenge: WeeklyChallenge = {
  title: "Good company.\nGreat progress.",
  description: "Finish 20 lessons together",
  current: 14,
  total: 20,
};
