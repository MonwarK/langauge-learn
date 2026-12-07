import { Check, X } from "lucide-react-native";
import { Text, View } from "react-native";

import { colors } from "@/constants/colors";

type AnswerFeedbackProps = {
  isCorrect: boolean;
  /** Shown when the answer was wrong. */
  correctAnswer: string;
};

// Banner above the "Continue" button after checking an answer.
export function AnswerFeedback({ isCorrect, correctAnswer }: AnswerFeedbackProps) {
  return (
    <View
      accessibilityLiveRegion="polite"
      className={`answer-feedback ${
        isCorrect ? "answer-feedback--correct" : "answer-feedback--wrong"
      }`}
    >
      <View
        className={`badge ${isCorrect ? "badge--lime" : "answer-feedback__badge--wrong"}`}
      >
        {isCorrect ? (
          <Check size={20} color={colors.accentInk} strokeWidth={2.5} />
        ) : (
          <X size={20} color={colors.white} strokeWidth={2.5} />
        )}
      </View>

      <View className="flex-1 gap-1">
        <Text
          className={`font-inter-bold text-[17px] ${
            isCorrect ? "text-accent-ink" : "text-danger"
          }`}
        >
          {isCorrect ? "Nice work!" : "Not quite"}
        </Text>
        {!isCorrect && (
          <Text className="font-inter text-[14px] leading-5 text-ink">
            Correct answer: {correctAnswer}
          </Text>
        )}
      </View>
    </View>
  );
}
