import { useUser } from "@clerk/expo";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ModuleRow } from "@/components/learn/ModuleRow";
import { ResumeLessonCard } from "@/components/learn/ResumeLessonCard";
import { StreakCard } from "@/components/learn/StreakCard";
import { colors } from "@/constants/colors";
import { routes } from "@/constants/routes";
import { useLearningPath } from "@/hooks/useLearningPath";
import { useLearnStore } from "@/store/learnStore";
import { useProfileStore } from "@/store/profileStore";

// Home screen (Learn tab).
export default function Learn() {
  const { user } = useUser();
  const profile = useProfileStore((state) => state.profile);
  const languages = useLearnStore((state) => state.languages);
  const { modules, currentLesson, todayXp, isLoading } = useLearningPath();

  const language = languages.find(
    (item) => item.id === profile?.current_language_id,
  );

  // e.g. "Monday, May 19" (shown uppercase)
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text className="font-inter-semibold text-[11px] uppercase text-muted">
          {today}
        </Text>

        <View className="mt-4 flex-row items-center justify-between gap-4">
          <Text className="flex-1 font-inter-bold text-[30px] leading-9 tracking-tight text-ink">
            {language?.greeting ?? "Hello"}, {user?.firstName ?? "friend"}!
          </Text>

          <Pressable
            onPress={() => router.push("/choose-language")}
            accessibilityRole="button"
            accessibilityLabel={`Learning ${language?.name ?? ""}. Change language`}
            className="h-9 flex-row items-center gap-3 rounded-full bg-white px-6 active:opacity-70"
          >
            <Text className="text-lg">{language?.flag}</Text>
            <Text className="text-[10px] text-ink">▼</Text>
          </Pressable>
        </View>

        <Text className="mt-3 font-inter text-[15px] text-muted">
          A little progress, every day.
        </Text>

        <View className="mt-8">
          <StreakCard days={profile?.current_streak ?? 0} xp={todayXp} />
        </View>

        {/* Hidden once every lesson is finished. */}
        {currentLesson && (
          <View className="mt-5">
            <ResumeLessonCard
              title={currentLesson.lesson.title}
              subtitle={`Module ${currentLesson.module.position} · Lesson ${currentLesson.lessonNumber} of ${currentLesson.module.lessons.length}`}
              onContinue={() =>
                router.push({
                  pathname: "/lesson/[id]",
                  params: { id: currentLesson.lesson.id },
                })
              }
            />
          </View>
        )}

        <View className="mt-8 flex-row items-center justify-between">
          <Text className="font-inter-bold text-[22px] text-ink">
            Your learning path
          </Text>
          <Pressable
            onPress={() => router.push(routes.allModules)}
            hitSlop={8}
            className="px-3.5 active:opacity-60"
          >
            <Text className="font-inter-semibold text-[13px] text-primary">
              View all
            </Text>
          </Pressable>
        </View>

        <View className="mt-4 gap-3">
          {isLoading && modules.length === 0 && (
            <ActivityIndicator color={colors.primary} />
          )}
          {/* Home shows the first two modules; "View all" lists every module. */}
          {modules.slice(0, 2).map((module) => (
            <ModuleRow
              key={module.id}
              size="lg"
              number={String(module.position).padStart(2, "0")}
              title={module.title}
              description={module.description}
              completedLessons={module.completedLessons}
              totalLessons={module.lessons.length}
              onPress={() =>
                router.push({
                  pathname: "/learn/modules/[id]",
                  params: { id: module.id },
                })
              }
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
    paddingTop: 8,
    paddingBottom: 24,
  },
});
