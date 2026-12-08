import { useAuth } from "@clerk/expo";
import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ChevronRight, Languages, LogOut } from "lucide-react-native";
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
import { Avatar } from "@/components/friends/Avatar";
import { StreakCard } from "@/components/learn/StreakCard";
import { colors } from "@/constants/colors";
import { useRecentActivity } from "@/hooks/useRecentActivity";
import {
  describeRecentActivity,
  getProfileStats,
  getStreakCopy,
} from "@/lib/profile";
import { useLeaderboardStore } from "@/store/leaderboardStore";
import { useLearnStore } from "@/store/learnStore";
import { useProfileStore } from "@/store/profileStore";

// Profile tab: who you are, your stats, streak and latest activity.
export default function You() {
  const { signOut } = useAuth();
  const profile = useProfileStore((state) => state.profile);
  const refreshProfile = useProfileStore((state) => state.refreshProfile);
  const languages = useLearnStore((state) => state.languages);
  const completions = useLearnStore((state) => state.completions);
  const entries = useLeaderboardStore((state) => state.entries);
  const leaderboardLoaded = useLeaderboardStore((state) => state.isLoaded);
  const loadLeaderboard = useLeaderboardStore((state) => state.loadLeaderboard);
  const { activity, isLoaded, loadActivity } = useRecentActivity(profile?.id);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const userId = profile?.id;
  const name = profile?.display_name ?? profile?.username ?? "Learner";
  const language = languages.find(
    (item) => item.id === profile?.current_language_id,
  );
  const stats = getProfileStats(completions);
  const streak = getStreakCopy(profile?.current_streak ?? 0, stats.lessonsToday);
  const rankIndex = entries.findIndex((entry) => entry.profile.id === userId);

  // Reload rank and activity every time the tab is opened.
  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      loadLeaderboard(userId);
      loadActivity();
    }, [userId, loadLeaderboard, loadActivity]),
  );

  const handleRefresh = async () => {
    if (!userId) return;
    setIsRefreshing(true);
    await Promise.all([
      refreshProfile(),
      loadLeaderboard(userId),
      loadActivity(),
    ]);
    setIsRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
      >
        <Text className="font-inter-bold text-[32px] leading-10 text-ink">
          Your profile
        </Text>
        <Text className="mt-1 font-inter text-[15px] leading-5 text-stone">
          A little progress, every day.
        </Text>

        <View className="profile-card mt-[19px]">
          <Avatar name={name} url={profile?.avatar_url ?? null} size="xl" />
          <View className="flex-1">
            <Text
              numberOfLines={1}
              className="font-inter-bold text-2xl leading-[30px] text-ink"
            >
              {name}
            </Text>
            <Text
              numberOfLines={1}
              className="mt-1 font-inter text-[13px] leading-4 text-stone"
            >
              {language ? `Learning ${language.name}` : "No language yet"}
            </Text>
          </View>
          {leaderboardLoaded && rankIndex >= 0 && (
            <View className="rank-pill">
              <Text className="font-inter-semibold text-[11px] text-primary-deep">
                #{rankIndex + 1} this week
              </Text>
            </View>
          )}
        </View>

        <Text className="mt-[18px] font-inter-bold text-xl leading-7 text-ink">
          Learning stats
        </Text>

        <View className="mt-2.5 flex-row gap-[9px]">
          <View className="stat-card">
            <Text className="font-inter-bold text-2xl leading-[30px] text-primary-deep">
              {stats.weeklyXp}
            </Text>
            <Text className="mt-0.5 font-inter-semibold text-xs leading-4 text-stone">
              Weekly XP
            </Text>
          </View>
          <View className="stat-card">
            <Text className="font-inter-bold text-2xl leading-[30px] text-primary-deep">
              {stats.lessonsDone}
            </Text>
            <Text className="mt-0.5 font-inter-semibold text-xs leading-4 text-stone">
              Lessons done
            </Text>
          </View>
        </View>

        <View className="mt-2.5">
          <StreakCard
            size="lg"
            days={profile?.current_streak ?? 0}
            xp={stats.todayXp}
            title={streak.title}
            message={streak.message}
          />
        </View>

        <Text className="mt-[19px] font-inter-bold text-xl leading-7 text-ink">
          Recent activity
        </Text>

        <View className="mt-2 rounded-2xl bg-white p-2.5">
          {activity.length > 0 ? (
            activity.map((item, index) => {
              const row = describeRecentActivity(item, completions);
              return (
                <ActivityRow
                  key={item.id}
                  type={row.type}
                  title={row.title}
                  description={row.description}
                  xp={row.xp}
                  showDivider={index > 0}
                />
              );
            })
          ) : (
            <Text className="py-4 text-center font-inter text-xs text-stone">
              {isLoaded
                ? "Finish your first lesson to see it here."
                : "Loading your activity…"}
            </Text>
          )}
        </View>

        {/* Extra: account actions (not in the design) */}
        <Text className="mt-[19px] font-inter-bold text-xl leading-7 text-ink">
          Account
        </Text>

        <View className="settings-list mt-2">
          <Pressable
            onPress={() => router.push("/choose-language")}
            accessibilityRole="button"
            className="settings-list__row"
          >
            <Languages size={20} color={colors.ink} strokeWidth={2} />
            <Text className="flex-1 font-inter-semibold text-sm text-ink">
              Change language
            </Text>
            <Text className="text-lg">{language?.flag}</Text>
            <ChevronRight size={18} color={colors.faint} strokeWidth={2} />
          </Pressable>
          <View className="h-px bg-line" />
          {/* The Stack.Protected guard sends signed-out users back to onboarding. */}
          <Pressable
            onPress={() => signOut()}
            accessibilityRole="button"
            className="settings-list__row"
          >
            <LogOut size={20} color={colors.danger} strokeWidth={2} />
            <Text className="flex-1 font-inter-semibold text-sm text-danger">
              Sign out
            </Text>
          </Pressable>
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
    paddingTop: 14,
    paddingBottom: 24,
  },
});
