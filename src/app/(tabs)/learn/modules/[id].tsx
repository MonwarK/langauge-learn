import { Redirect, router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/components/ui/BackButton";
import { LessonRow, LessonStatus } from "@/components/learn/LessonRow";
import { ProgressHeader } from "@/components/learn/ProgressHeader";
import { colors } from "@/constants/colors";
import { routes } from "@/constants/routes";
import { activeModuleId, modules } from "@/data/modules";

// Module screen: the lessons inside one module.
export default function ModuleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const module = modules.find((item) => item.id === id);

  if (!module) return <Redirect href={routes.learn} />;

  const isActiveModule = module.id === activeModuleId;

  const getStatus = (index: number): LessonStatus => {
    if (index < module.completedLessons) return "completed";
    if (isActiveModule && index === module.completedLessons) return "current";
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
            overline={`Module ${module.number}`}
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
              status={getStatus(index)}
              onPress={
                getStatus(index) === "current"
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
