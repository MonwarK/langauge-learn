import { useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Trophy } from "lucide-react-native";
import { Fragment, useCallback, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { SectionHeader } from "@/components/friends/SectionHeader";
import { LeaderboardRow } from "@/components/league/LeaderboardRow";
import { colors } from "@/constants/colors";
import { describeEntry, getStandingTip } from "@/lib/leaderboard";
import { formatTimeAgo } from "@/lib/time";
import { useLeaderboardStore } from "@/store/leaderboardStore";
import { useLearnStore } from "@/store/learnStore";
import { useProfileStore } from "@/store/profileStore";

// League tab: you and your friends ranked by XP earned this week.
export default function League() {
  const userId = useProfileStore((state) => state.profile?.id);
  const languages = useLearnStore((state) => state.languages);
  const entries = useLeaderboardStore((state) => state.entries);
  const isLoaded = useLeaderboardStore((state) => state.isLoaded);
  const loadLeaderboard = useLeaderboardStore((state) => state.loadLeaderboard);
  // Only true while the user pulls to refresh, not during focus reloads.
  // (Setting `refreshing` from code makes iOS push the list down.)
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refresh = useCallback(() => {
    if (userId) loadLeaderboard(userId);
  }, [userId, loadLeaderboard]);

  // Reload every time the tab is opened, so new XP shows up.
  useFocusEffect(refresh);

  const handlePullToRefresh = async () => {
    if (!userId) return;
    setIsRefreshing(true);
    await loadLeaderboard(userId);
    setIsRefreshing(false);
  };

  const myIndex = entries.findIndex((entry) => entry.profile.id === userId);
  const me = entries[myIndex];
  const tip = userId ? getStandingTip(entries, userId) : null;

  const getLanguageName = (languageId: string | null) =>
    languages.find((language) => language.id === languageId)?.name ?? "";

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
        <Text className="font-inter-bold text-[32px] leading-10 text-ink">
          Leaderboard
        </Text>
        <Text className="mt-1 font-inter text-[15px] leading-5 text-stone">
          See how your friends are doing this week.
        </Text>

        <View className="hero-card--standing mt-6">
          <View className="flex-1">
            <Text className="font-inter-semibold text-[11px] uppercase leading-[14px] text-white/90">
              Your weekly standing
            </Text>
            <Text className="mt-[5px] font-inter-bold text-[28px] leading-[34px] text-white">
              {me ? `#${myIndex + 1} this week` : "– this week"}
            </Text>
            <Text className="mt-[5px] font-inter text-[13px] leading-4 text-white">
              {me?.weeklyXp ?? 0} XP earned
            </Text>
          </View>
          <View className="badge badge--xl badge--lime">
            <Trophy size={22} color={colors.ink} strokeWidth={2} />
          </View>
        </View>

        <View className="mt-[23px]">
          <SectionHeader title="Friends ranking" pillLabel="This week" />
        </View>

        <View className="leaderboard mt-[11px]">
          {!isLoaded ? (
            <View className="py-6">
              <ActivityIndicator color={colors.primary} />
            </View>
          ) : (
            entries.map((entry, index) => {
              const language = getLanguageName(
                entry.profile.current_language_id,
              );

              return (
                <Fragment key={entry.profile.id}>
                  {index > 0 && <View className="leaderboard__divider" />}
                  <LeaderboardRow
                    rank={index + 1}
                    name={entry.profile.display_name ?? "Learner"}
                    avatarUrl={entry.profile.avatar_url}
                    description={describeEntry(entry, language)}
                    timeAgo={
                      entry.lastActiveAt
                        ? formatTimeAgo(entry.lastActiveAt)
                        : language
                          ? `Learning ${language}`
                          : "Just getting started"
                    }
                    xp={entry.weeklyXp}
                    isYou={entry.profile.id === userId}
                  />
                </Fragment>
              );
            })
          )}
        </View>

        <Text className="mt-[9px] font-inter text-xs leading-4 text-stone">
          Ranked by XP earned this week.
        </Text>

        {isLoaded && tip && (
          <View className="leaderboard-tip mt-[13px]">
            <Text className="font-inter-semibold text-[13px] leading-4 text-ink">
              {tip.title}
            </Text>
            <Text className="mt-1 font-inter text-xs leading-4 text-stone">
              {tip.description}
            </Text>
          </View>
        )}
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
    paddingTop: 14,
    paddingBottom: 24,
  },
});
