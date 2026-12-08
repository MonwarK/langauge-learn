import { View } from "react-native";

import type { McqQuestion as McqQuestionData } from "@/types/lesson";

import { AnswerOption } from "@/components/lesson/AnswerOption";
import { ListeningPrompt } from "@/components/lesson/ListeningPrompt";
import { speakAnswer, speakPhrase } from "@/lib/speech";

type McqQuestionProps = {
  question: McqQuestionData;
  /** Course language, e.g. "es", so the phrase is read in the right voice. */
  languageId: string;
  selectedIndex: number | null;
  onSelect: (index: number) => void;
};

// Multiple choice body: phrase card + lettered answers (A, B, C…).
export function McqQuestion({
  question,
  languageId,
  selectedIndex,
  onSelect,
}: McqQuestionProps) {
  return (
    <View>
      <ListeningPrompt
        size="lg"
        phrase={question.phrase}
        hint={question.hint}
        // Reads `say` (course-language text for this question), or the
        // correct option, which is in the course language for most questions.
        hideSpeaker={question.say === ""}
        onPlay={() =>
          speakPhrase(
            question.say ?? question.options[question.correctIndex],
            languageId,
          )
        }
      />

      <View className="mt-[45px] gap-3.5" accessibilityRole="radiogroup">
        {question.options.map((option, index) => (
          <AnswerOption
            key={option}
            size="lg"
            letter={String.fromCharCode(65 + index)}
            text={option}
            selected={selectedIndex === index}
            onPress={() => {
              onSelect(index);
              speakAnswer(option, languageId);
            }}
          />
        ))}
      </View>
    </View>
  );
}
