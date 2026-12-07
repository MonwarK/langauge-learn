import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/components/ui/BackButton";
import { ModuleRow } from "@/components/learn/ModuleRow";
import { ProgressHeader } from "@/components/learn/ProgressHeader";
import { colors } from "@/constants/colors";
import { useLearningPath } from "@/hooks/useLearningPath";
import { useLearnStore } from "@/store/learnStore";
import { useProfileStore } from "@/store/profileStore";

// All modules: the full learning path ("View all" on the home screen).
export default function AllModulesScreen() {
  const languageId = useProfileStore(
    (state) => state.profile?.current_language_id,
  );
  const languages = useLearnStore((state) => state.languages);
  const { modules } = useLearningPath();
  const language = languages.find((item) => item.id === languageId);

  const completedLessons = modules.reduce(
    (sum, module) => sum + module.completedLessons,
    0,
  );
  const totalLessons = modules.reduce(
    (sum, module) => sum + module.lessons.length,
    0,
  );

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
            overline={language?.name ?? ""}
            title="Your learning path"
            subtitle="Every module, one step at a time."
            completedLessons={completedLessons}
            totalLessons={totalLessons}
          />
        </View>

        <View className="mt-7 gap-3">
          {modules.map((module) => (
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
    paddingTop: 14,
    paddingBottom: 24,
  },
});
