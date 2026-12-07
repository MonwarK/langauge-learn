import { CircleHelp, Lightbulb } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { colors } from "@/constants/colors";

type QuestionHeaderProps = {
  title: string;
  instruction: string;
  /** Shown in a tip bubble when the help button is tapped (no button if missing). */
  help?: string;
};

// Question title + instruction, with a help button that toggles a tip.
// Give it `key={question.id}` so the tip closes on the next question.
export function QuestionHeader({ title, instruction, help }: QuestionHeaderProps) {
  const [showHelp, setShowHelp] = useState(false);

  return (
    <View className="mt-12">
      <View className="flex-row items-start gap-3">
        <Text className="flex-1 font-inter-bold text-[29px] leading-9 text-ink">
          {title}
        </Text>
        {help && (
        <Pressable
          onPress={() => setShowHelp(!showHelp)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={showHelp ? "Hide help" : "Show help"}
          className={`question-help__button ${
            showHelp ? "question-help__button--open" : ""
          }`}
        >
          <CircleHelp
            size={20}
            color={showHelp ? colors.white : colors.primary}
            strokeWidth={2}
          />
        </Pressable>
        )}
      </View>

      <Text className="mt-3.5 font-inter text-[15px] leading-5 text-muted">
        {instruction}
      </Text>

      {showHelp && help && (
        <View accessibilityLiveRegion="polite" className="question-help__tip">
          <Lightbulb size={18} color={colors.accentInk} strokeWidth={2} />
          <Text className="flex-1 font-inter text-[14px] leading-5 text-ink">
            {help}
          </Text>
        </View>
      )}
    </View>
  );
}
