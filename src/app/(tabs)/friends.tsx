import { StatusBar } from "expo-status-bar";
import { Plus } from "lucide-react-native";
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ActivityRow } from "@/components/friends/ActivityRow";
import { FriendCard } from "@/components/friends/FriendCard";
import { SectionHeader } from "@/components/friends/SectionHeader";
import { WeeklyChallengeCard } from "@/components/learn/WeeklyChallengeCard";
import { colors } from "@/constants/colors";
import {
  friendActivities,
  friends,
  totalFriends,
  weeklyChallenge,
} from "@/data/friends";
import { useLearnStore } from "@/store/learnStore";
import type { LanguageId } from "@/types/language";

// Friends tab: weekly challenge, friends list and their recent activity.
export default function Friends() {
  const languages = useLearnStore((state) => state.languages);
  const getLanguageName = (languageId: LanguageId) =>
    languages.find((language) => language.id === languageId)?.name ?? "";

  // Opens the native share sheet so the user can invite a friend.
  const handleInvite = () => {
    Share.share({
      message: "Learn a new language with me on Lingo Learn! 🎉",
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center justify-between gap-4">
          {/* pb-1 lifts the title 2px above the button's center, as in the design */}
          <Text className="flex-1 pb-1 font-inter-bold text-[30px] leading-9 text-ink">
            Better together.
          </Text>
          <Pressable
            onPress={handleInvite}
            accessibilityRole="button"
            accessibilityLabel="Invite a friend"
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
            current={weeklyChallenge.current}
            total={weeklyChallenge.total}
          />
        </View>

        <View className="mt-[17px]">
          <SectionHeader
            title="Your friends"
            pillLabel={`${totalFriends} friends`}
          />
        </View>

        <View className="mt-[7px] flex-row gap-[9px]">
          {friends.map((friend) => (
            <FriendCard
              key={friend.id}
              name={friend.name}
              language={getLanguageName(friend.languageId)}
              avatar={friend.avatar}
            />
          ))}
        </View>

        <View className="mt-4">
          <SectionHeader title="Friends activity" pillLabel="Today" />
        </View>

        <View className="mt-1.5 rounded-2xl bg-white p-2.5">
          {friendActivities.map((activity, index) => (
            <ActivityRow
              key={activity.id}
              type={activity.type}
              title={activity.title}
              description={activity.description}
              timeAgo={activity.timeAgo}
              showDivider={index > 0}
            />
          ))}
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
