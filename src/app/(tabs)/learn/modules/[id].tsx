import { Redirect, router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/components/ui/BackButton";
import { LessonRow, LessonStatus } from "@/components/learn/LessonRow";
import { ProgressHeader } from "@/components/learn/ProgressHeader";
import { colors } from "@/constants/colors";
import { routes } from "@/constants/routes";
import { useLearningPath } from "@/hooks/useLearningPath";
import { ensureModuleQuestions } from "@/lib/questions";

// Module screen: the lessons inside one module.
export default function ModuleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { modules, completedIds, currentLesson } = useLearningPath();
  const module = modules.find((item) => item.id === id);

  // Start generating this module's questions in the background, so they're
  // usually ready by the time a lesson is opened.
  useEffect(() => {
    if (!id) return;
    ensureModuleQuestions(id).catch((error) =>
      console.warn("Failed to generate questions:", error),
    );
  }, [id]);

  if (!module) return <Redirect href={routes.learn} />;

  // Finished lessons can be replayed; of the unfinished ones, only the
  // first in the whole path can be started.
  const getStatus = (lessonId: string): LessonStatus => {
    if (completedIds.has(lessonId)) return "completed";
    if (currentLesson?.lesson.id === lessonId) return "current";
    return "locked";
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <BackButton />

        <View className="mt-[26px]">
          <ProgressHeader
            overline={`Module ${String(module.position).padStart(2, "0")}`}
            title={module.title}
            subtitle={module.tagline}
            completedLessons={module.completedLessons}
            totalLessons={module.lessons.length}
          />
        </View>

        <View className="mt-7 gap-[11px]">
          {module.lessons.map((lesson, index) => (
            <LessonRow
              key={lesson.id}
              size="lg"
              number={String(index + 1).padStart(2, "0")}
              title={lesson.title}
              subtitle={lesson.subtitle}
              status={getStatus(lesson.id)}
              // The current lesson and finished ones (to replay) can be opened.
              onPress={
                getStatus(lesson.id) !== "locked"
                  ? () =>
                      router.push({
                        pathname: "/lesson/[id]",
                        params: { id: lesson.id },
                      })
                  : undefined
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
    paddingTop: 14,
    paddingBottom: 24,
  },
});
