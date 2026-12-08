import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ChevronRight, Plus } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ActivityRow } from "@/components/friends/ActivityRow";
import { FriendCard } from "@/components/friends/FriendCard";
import { SectionHeader } from "@/components/friends/SectionHeader";
import { WeeklyChallengeCard } from "@/components/learn/WeeklyChallengeCard";
import { colors } from "@/constants/colors";
import { weeklyChallenge } from "@/data/friends";
import { formatTimeAgo } from "@/lib/time";
import { getFriends, useFriendsStore } from "@/store/friendsStore";
import { useLearnStore } from "@/store/learnStore";
import { useProfileStore } from "@/store/profileStore";

/** The design shows three friend cards in a row. */
const VISIBLE_FRIENDS = 3;

// Friends tab: weekly challenge, friends list and their activity today.
export default function Friends() {
  const userId = useProfileStore((state) => state.profile?.id);
  const languages = useLearnStore((state) => state.languages);
  const friendships = useFriendsStore((state) => state.friendships);
  const activities = useFriendsStore((state) => state.activities);
  const weeklyLessons = useFriendsStore((state) => state.weeklyLessons);
  const loadFriends = useFriendsStore((state) => state.loadFriends);
  // Only true while the user pulls to refresh, not during focus reloads.
  // (Setting `refreshing` from code makes iOS push the list down.)
  const [isRefreshing, setIsRefreshing] = useState(false);

  const friends = userId ? getFriends(friendships, userId) : [];
  const visibleFriends = friends.slice(0, VISIBLE_FRIENDS);
  const requestCount = friendships.filter(
    (item) => item.status === "pending" && item.addressee_id === userId,
  ).length;

  const refresh = useCallback(() => {
    if (userId) loadFriends(userId);
  }, [userId, loadFriends]);

  // Reload every time the tab is opened, so new activity shows up.
  useFocusEffect(refresh);

  const handlePullToRefresh = async () => {
    if (!userId) return;
    setIsRefreshing(true);
    await loadFriends(userId);
    setIsRefreshing(false);
  };

  const getLanguageName = (languageId: string | null) =>
    languages.find((language) => language.id === languageId)?.name ?? "";

  const openAddFriends = () => router.push("/add-friends");

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handlePullToRefresh}
            tintColor={colors.primary}
          />
        }
      >
        <View className="flex-row items-center justify-between gap-4">
          {/* pb-1 lifts the title 2px above the button's center, as in the design */}
          <Text className="flex-1 pb-1 font-inter-bold text-[30px] leading-9 text-ink">
            Better together.
          </Text>
          <Pressable
            onPress={openAddFriends}
            accessibilityRole="button"
            accessibilityLabel="Add friends"
            className="size-[42px] items-center justify-center rounded-2xl bg-white active:opacity-70"
          >
            <Plus size={24} color={colors.primary} strokeWidth={2} />
          </Pressable>
        </View>

        <Text className="mt-1.5 font-inter text-[15px] leading-5 text-muted">
          Little wins are worth sharing.
        </Text>

        <View className="mt-9">
          <WeeklyChallengeCard
            size="lg"
            title={weeklyChallenge.title}
            description={weeklyChallenge.description}
            current={Math.min(weeklyLessons, weeklyChallenge.total)}
            total={weeklyChallenge.total}
          />
        </View>

        {/* Only shown when someone is waiting for an answer */}
        {requestCount > 0 && (
          <Pressable
            onPress={openAddFriends}
            accessibilityRole="button"
            className="mt-[17px] h-12 flex-row items-center justify-between rounded-2xl bg-primary-soft px-4 active:opacity-70"
          >
            <Text className="font-inter-semibold text-sm text-primary">
              {requestCount === 1
                ? "1 friend request"
                : `${requestCount} friend requests`}
            </Text>
            <ChevronRight size={18} color={colors.primary} strokeWidth={2} />
          </Pressable>
        )}

        <View className="mt-[17px]">
          <SectionHeader
            title="Your friends"
            pillLabel={`${friends.length} friends`}
          />
        </View>

        <Pressable
          onPress={openAddFriends}
          accessibilityRole="button"
          accessibilityLabel="Manage friends"
          className="mt-[7px] active:opacity-80"
        >
          {friends.length > 0 ? (
            <View className="flex-row gap-[9px]">
              {visibleFriends.map((friend) => (
                <FriendCard
                  key={friend.id}
                  name={friend.display_name ?? "Learner"}
                  language={getLanguageName(friend.current_language_id)}
                  avatarUrl={friend.avatar_url}
                />
              ))}
              {/* Empty slots keep cards the same width with 1 or 2 friends */}
              {Array.from({ length: VISIBLE_FRIENDS - visibleFriends.length }).map(
                (_, index) => (
                  <View key={index} className="flex-1" />
                ),
              )}
            </View>
          ) : (
            <View className="items-center rounded-[14px] bg-white px-4 py-5">
              <Text className="font-inter-semibold text-sm text-ink">
                No friends yet
              </Text>
              <Text className="mt-1 font-inter text-xs text-stone">
                Tap here to find people and learn together.
              </Text>
            </View>
          )}
        </Pressable>

        <View className="mt-4">
          <SectionHeader title="Friends activity" pillLabel="Today" />
        </View>

        <View className="mt-1.5 rounded-2xl bg-white p-2.5">
          {activities.length > 0 ? (
            activities.map((activity, index) => (
              <ActivityRow
                key={activity.id}
                type={activity.type}
                title={activity.title}
                description={activity.description}
                timeAgo={formatTimeAgo(activity.created_at)}
                showDivider={index > 0}
              />
            ))
          ) : (
            <Text className="py-4 text-center font-inter text-xs text-stone">
              {friends.length > 0
                ? "No activity from your friends yet today."
                : "Your friends' wins will show up here."}
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 17,
    paddingBottom: 24,
  },
});
