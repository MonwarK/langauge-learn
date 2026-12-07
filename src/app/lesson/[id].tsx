import { Redirect, router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { FillBlankQuestion } from "@/components/lesson/FillBlankQuestion";
import { LessonProgressHeader } from "@/components/lesson/LessonProgressHeader";
import { McqQuestion } from "@/components/lesson/McqQuestion";
import { SpeakQuestion } from "@/components/lesson/SpeakQuestion";
import { colors } from "@/constants/colors";
import { routes } from "@/constants/routes";
import { lessonQuestions } from "@/data/lessons";
import { modules } from "@/data/modules";
import { useLessonStore } from "@/store/lessonStore";

// Lesson screen: the header (progress + hearts) and the "Check answer"
// button stay put; only the question in the middle changes.
export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = modules
    .flatMap((module) => module.lessons)
    .find((item) => item.id === id);
  const questions = lessonQuestions[id] ?? [];

  const { questionIndex, hearts, resetLesson, nextQuestion, loseHeart } =
    useLessonStore();
  // The picked answer only matters for the current question, so it's local.
  // It's an index: the option (multiple choice) or the bank word (fill in the blank).
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  // Reset when leaving, so the next lesson starts fresh.
  useEffect(() => resetLesson, [resetLesson]);

  const question = questions[questionIndex];
  if (!lesson || !question) return <Redirect href={routes.learn} />;

  // TODO: show correct / wrong feedback and a lesson-complete screen.
  const goToNextQuestion = () => {
    setSelectedIndex(null);
    if (questionIndex === questions.length - 1) router.back();
    else nextQuestion();
  };

  const handleCheck = () => {
    if (selectedIndex === null || question.type === "speak") return;
    if (selectedIndex !== question.correctIndex) loseHeart();
    goToNextQuestion();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <View className="flex-1 px-6 pb-[18px] pt-3">
        <LessonProgressHeader
          size="lg"
          current={questionIndex + 1}
          total={questions.length}
          hearts={hearts}
          lessonTitle={lesson.title}
          onClose={() => router.back()}
        />

        <ScrollView
          style={styles.questionArea}
          showsVerticalScrollIndicator={false}
        >
          <Text className="mt-12 font-inter-bold text-[29px] leading-9 text-ink">
            {question.title}
          </Text>
          <Text className="mt-3.5 font-inter text-[15px] leading-5 text-muted">
            {question.instruction}
          </Text>

          <View className="mt-[30px]">
            {question.type === "mcq" && (
              <McqQuestion
                question={question}
                selectedIndex={selectedIndex}
                onSelect={setSelectedIndex}
              />
            )}
            {question.type === "fill-blank" && (
              <FillBlankQuestion
                question={question}
                selectedIndex={selectedIndex}
                onSelect={setSelectedIndex}
              />
            )}
            {question.type === "speak" && (
              <SpeakQuestion
                // key resets the mic state for each new speaking question
                key={question.id}
                question={question}
                onDone={goToNextQuestion}
              />
            )}
          </View>
        </ScrollView>

        {question.type === "speak" ? (
          <Button
            title="I can’t speak right now"
            variant="secondary"
            size="xl"
            onPress={goToNextQuestion}
          />
        ) : (
          <Button
            title="Check answer"
            size="xl"
            disabled={selectedIndex === null}
            onPress={handleCheck}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  questionArea: {
    flex: 1,
  },
});
