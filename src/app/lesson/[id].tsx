import { Redirect, router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView, StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { AnswerFeedback } from "@/components/lesson/AnswerFeedback";
import { FillBlankQuestion } from "@/components/lesson/FillBlankQuestion";
import { LessonProgressHeader } from "@/components/lesson/LessonProgressHeader";
import { McqQuestion } from "@/components/lesson/McqQuestion";
import { QuestionHeader } from "@/components/lesson/QuestionHeader";
import { SpeakQuestion } from "@/components/lesson/SpeakQuestion";
import { colors } from "@/constants/colors";
import { routes } from "@/constants/routes";
import { useLessonQuestions } from "@/hooks/useLessonQuestions";
import { getQuestionHelp } from "@/lib/questionHelp";
import { useLearnStore } from "@/store/learnStore";
import { useLessonStore } from "@/store/lessonStore";
import { useProfileStore } from "@/store/profileStore";

// Lesson screen: the header (progress + hearts) and the "Check answer"
// button stay put; only the question in the middle changes.
export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = useLearnStore((state) =>
    state.modules
      .flatMap((module) => module.lessons)
      .find((item) => item.id === id),
  );
  const completeLesson = useLearnStore((state) => state.completeLesson);
  const refreshProfile = useProfileStore((state) => state.refreshProfile);
  const languageId = useProfileStore(
    (state) => state.profile?.current_language_id ?? "",
  );

  // Questions are AI-generated the first time anyone opens the module.
  const { questions, isLoading, isGenerating, error } = useLessonQuestions(
    lesson?.id,
    lesson?.module_id,
  );

  const { questionIndex, hearts, resetLesson, nextQuestion, loseHeart } =
    useLessonStore();
  // The picked answer only matters for the current question, so it's local.
  // It's an index: the option (multiple choice) or the bank word (fill in the blank).
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  // null until "Check answer" is pressed, then whether the answer was right.
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // Reset when leaving, so the next lesson starts fresh.
  useEffect(() => resetLesson, [resetLesson]);

  if (!lesson) return <Redirect href={routes.learn} />;

  // Still loading, or nothing to show yet: a simple centered message.
  if (isLoading || error || questions.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <StatusBar style="dark" />
        {isLoading ? (
          <View className="flex-1 items-center justify-center gap-4 px-6">
            <ActivityIndicator color={colors.primary} />
            {isGenerating && (
              <Text className="text-center font-inter text-[15px] leading-[22px] text-muted">
                Preparing your lesson…
              </Text>
            )}
          </View>
        ) : (
          <View className="flex-1 justify-center gap-3 px-6">
            <Text className="text-center font-inter-bold text-[24px] text-ink">
              {error ? "Something went wrong" : "Coming soon"}
            </Text>
            <Text className="mb-6 text-center font-inter text-[15px] leading-[22px] text-muted">
              {error ?? "Questions for this lesson aren’t ready yet."}
            </Text>
            <Button
              title="Back to lessons"
              size="xl"
              onPress={() => router.back()}
            />
          </View>
        )}
      </SafeAreaView>
    );
  }

  const question = questions[questionIndex];
  if (!question) return <Redirect href={routes.learn} />;

  // Saves the lesson (the database adds XP + streak) and refreshes the profile.
  const finishLesson = async () => {
    try {
      await completeLesson(lesson.id);
      await refreshProfile();
    } catch (error) {
      console.warn("Failed to save lesson:", error);
      Alert.alert("Couldn’t save your progress", "Please try again later.");
    }
    router.back();
  };

  // TODO: show a lesson-complete screen.
  const goToNextQuestion = () => {
    setSelectedIndex(null);
    setIsCorrect(null);
    if (questionIndex === questions.length - 1) finishLesson();
    else nextQuestion();
  };

  // Shows the feedback banner; "Continue" then moves on.
  const handleCheck = () => {
    if (selectedIndex === null || question.type === "speak") return;
    const correct = selectedIndex === question.correctIndex;
    if (!correct) loseHeart();
    setIsCorrect(correct);
  };

  // The right answer, written out for the feedback banner.
  const correctAnswer =
    question.type === "mcq"
      ? question.options[question.correctIndex]
      : question.type === "fill-blank"
        ? [question.before, question.words[question.correctIndex], question.after]
            .filter(Boolean)
            .join(" ")
        : question.phrase;

  // Speaking never costs a heart: a wrong try just shows the phrase, and the
  // learner can tap the mic again. Once it’s right, the mic locks.
  const handleSpeechResult = (correct: boolean) => setIsCorrect(correct);

  // Answers can't change once they've been checked.
  const selectAnswer = (index: number | null) => {
    if (isCorrect === null) setSelectedIndex(index);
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
          <QuestionHeader
            // key closes the tip when the next question appears
            key={question.id}
            title={question.title}
            instruction={question.instruction}
            help={getQuestionHelp(question)}
          />

          <View className="mt-[30px]">
            {question.type === "mcq" && (
              <McqQuestion
                question={question}
                languageId={languageId}
                selectedIndex={selectedIndex}
                onSelect={selectAnswer}
              />
            )}
            {question.type === "fill-blank" && (
              <FillBlankQuestion
                question={question}
                languageId={languageId}
                selectedIndex={selectedIndex}
                onSelect={selectAnswer}
              />
            )}
            {question.type === "speak" && (
              <SpeakQuestion
                // key resets the mic state for each new speaking question
                key={question.id}
                question={question}
                languageId={languageId}
                locked={isCorrect === true}
                onResult={handleSpeechResult}
              />
            )}
          </View>
        </ScrollView>

        {question.type === "speak" && isCorrect === null ? (
          <Button
            title="I can’t speak right now"
            variant="secondary"
            size="xl"
            onPress={goToNextQuestion}
          />
        ) : isCorrect === null ? (
          <Button
            title="Check answer"
            size="xl"
            disabled={selectedIndex === null}
            onPress={handleCheck}
          />
        ) : (
          <>
            <AnswerFeedback isCorrect={isCorrect} correctAnswer={correctAnswer} />
            <Button title="Continue" size="xl" onPress={goToNextQuestion} />
          </>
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
