import { create } from "zustand";

import { supabase } from "@/lib/supabase";
import { startOfToday, startOfWeek } from "@/lib/time";
import type {
  FriendActivity,
  Friendship,
  PublicProfile,
} from "@/types/friend";

const PROFILE_FIELDS = "id, display_name, avatar_url, current_language_id";

// Each friendship row points at `profiles` twice, so we name each join
// after the foreign key it follows.
const FRIENDSHIP_QUERY = `
  id, status, requester_id, addressee_id, created_at,
  requester:profiles!friendships_requester_id_fkey(${PROFILE_FIELDS}),
  addressee:profiles!friendships_addressee_id_fkey(${PROFILE_FIELDS})
`;

type FriendsState = {
  /** Every friendship you're part of: accepted, sent and received. */
  friendships: Friendship[];
  /** Today's activity from accepted friends, newest first. */
  activities: FriendActivity[];
  /** Lessons finished this week by you and your friends. */
  weeklyLessons: number;
  isLoading: boolean;
  /** Friendships, then the activity + weekly challenge of accepted friends. */
  loadFriends: (userId: string) => Promise<void>;
  searchProfiles: (query: string, userId: string) => Promise<PublicProfile[]>;
  sendRequest: (addresseeId: string) => Promise<void>;
  acceptRequest: (friendshipId: string) => Promise<void>;
  /** Decline, cancel or unfriend: all three delete the row. */
  removeFriendship: (friendshipId: string) => Promise<void>;
  clearFriends: () => void;
};

export const useFriendsStore = create<FriendsState>()((set) => ({
  friendships: [],
  activities: [],
  weeklyLessons: 0,
  isLoading: false,

  loadFriends: async (userId) => {
    set({ isLoading: true });

    // RLS only returns friendships you're part of.
    const { data, error } = await supabase
      .from("friendships")
      .select(FRIENDSHIP_QUERY)
      .order("created_at", { ascending: false });
    if (error) console.warn("Failed to load friends:", error.message);

    const friendships = data ?? [];
    const friendIds = getFriends(friendships, userId).map((friend) => friend.id);

    // RLS only returns activity from accepted friends (and yourself).
    const activityRequest = supabase
      .from("activity_events")
      .select("*")
      .in("user_id", friendIds)
      .gte("created_at", startOfToday().toISOString())
      .order("created_at", { ascending: false })
      .limit(20);

    // Weekly challenge: count only, no rows downloaded.
    const weeklyRequest = supabase
      .from("lesson_completions")
      .select("id", { count: "exact", head: true })
      .in("user_id", [userId, ...friendIds])
      .gte("completed_at", startOfWeek().toISOString());

    const [activityResult, weeklyResult] = await Promise.all([
      activityRequest,
      weeklyRequest,
    ]);
    if (activityResult.error) {
      console.warn("Failed to load activity:", activityResult.error.message);
    }
    if (weeklyResult.error) {
      console.warn("Failed to load weekly challenge:", weeklyResult.error.message);
    }

    set({
      friendships,
      activities: (activityResult.data ?? []) as FriendActivity[],
      weeklyLessons: weeklyResult.count ?? 0,
      isLoading: false,
    });
  },

  searchProfiles: async (query, userId) => {
    // Escape LIKE wildcards so "%" or "_" are searched literally.
    const pattern = `%${query.trim().replace(/[\\%_]/g, "\\$&")}%`;

    const { data, error } = await supabase
      .from("profiles")
      .select(PROFILE_FIELDS)
      .ilike("display_name", pattern)
      .neq("id", userId)
      .limit(20);
    if (error) throw error;

    return data;
  },

  sendRequest: async (addresseeId) => {
    // requester_id defaults to the signed-in user, status to 'pending'.
    const { data, error } = await supabase
      .from("friendships")
      .insert({ addressee_id: addresseeId })
      .select(FRIENDSHIP_QUERY)
      .single();
    if (error) throw error;

    set((state) => ({ friendships: [data, ...state.friendships] }));
  },

  acceptRequest: async (friendshipId) => {
    const { data, error } = await supabase
      .from("friendships")
      .update({ status: "accepted" })
      .eq("id", friendshipId)
      .select(FRIENDSHIP_QUERY)
      .single();
    if (error) throw error;

    set((state) => ({
      friendships: state.friendships.map((item) =>
        item.id === friendshipId ? data : item,
      ),
    }));
  },

  removeFriendship: async (friendshipId) => {
    const { error } = await supabase
      .from("friendships")
      .delete()
      .eq("id", friendshipId);
    if (error) throw error;

    set((state) => ({
      friendships: state.friendships.filter((item) => item.id !== friendshipId),
    }));
  },

  clearFriends: () => set({ friendships: [], activities: [], weeklyLessons: 0 }),
}));

// ---------- Helpers: read the friendships list from your point of view ----------

/** The other person in a friendship. */
export function getOtherPerson(friendship: Friendship, userId: string) {
  return friendship.requester_id === userId
    ? friendship.addressee
    : friendship.requester;
}

/** Profiles of accepted friends. */
export function getFriends(friendships: Friendship[], userId: string) {
  return friendships
    .filter((item) => item.status === "accepted")
    .map((item) => getOtherPerson(item, userId));
}
