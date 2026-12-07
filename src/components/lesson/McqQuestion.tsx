import { View } from "react-native";

import type { McqQuestion as McqQuestionData } from "@/types/lesson";

import { AnswerOption } from "@/components/lesson/AnswerOption";
import { ListeningPrompt } from "@/components/lesson/ListeningPrompt";

type McqQuestionProps = {
  question: McqQuestionData;
  selectedIndex: number | null;
  onSelect: (index: number) => void;
};

// Multiple choice body: phrase card + lettered answers (A, B, C…).
export function McqQuestion({
  question,
  selectedIndex,
  onSelect,
}: McqQuestionProps) {
  return (
    <View>
      <ListeningPrompt size="lg" phrase={question.phrase} hint={question.hint} />

      <View className="mt-[45px] gap-3.5" accessibilityRole="radiogroup">
        {question.options.map((option, index) => (
          <AnswerOption
            key={option}
            size="lg"
            letter={String.fromCharCode(65 + index)}
            text={option}
            selected={selectedIndex === index}
            onPress={() => onSelect(index)}
          />
        ))}
      </View>
    </View>
  );
}
