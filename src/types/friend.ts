import type { ImageSourcePropType } from "react-native";

import type { LanguageId } from "@/types/language";

export type Friend = {
  id: string;
  name: string;
  /** The language this friend is learning. */
  languageId: LanguageId;
  avatar: ImageSourcePropType;
};

/** Decides the icon and tile color of an activity row. */
export type FriendActivityType = "streak" | "module" | "words";

export type FriendActivity = {
  id: string;
  friendId: string;
  type: FriendActivityType;
  title: string;
  description: string;
  /** Mock relative time, e.g. "12 min ago". */
  timeAgo: string;
};

export type WeeklyChallenge = {
  title: string;
  description: string;
  current: number;
  total: number;
};
