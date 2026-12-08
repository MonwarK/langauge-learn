import type { Tables } from "@/types/database";

/** The public profile fields we show for other users. */
export type PublicProfile = Pick<
  Tables<"profiles">,
  "id" | "display_name" | "avatar_url" | "current_language_id"
>;

/** A row from `friendships`, with both people's profiles attached. */
export type Friendship = Pick<
  Tables<"friendships">,
  "id" | "status" | "requester_id" | "addressee_id" | "created_at"
> & {
  requester: PublicProfile;
  addressee: PublicProfile;
};

/** How the signed-in user relates to another person. */
export type FriendStatus = "none" | "friends" | "sent" | "received";

/** Decides the icon and tile color of an activity row. */
export type FriendActivityType = "streak" | "module" | "words" | "lesson";

/** Every kind of activity row: friends' events plus your own lesson history. */
export type ActivityRowType = FriendActivityType | "completed" | "review";

/** A row from `activity_events` (written by the database, see migrations). */
export type FriendActivity = Omit<Tables<"activity_events">, "type"> & {
  type: FriendActivityType;
};

export type WeeklyChallenge = {
  title: string;
  description: string;
  total: number;
};
