import { Pressable, Text } from "react-native";

import { RadioIndicator } from "./RadioIndicator";

type AnswerOptionProps = {
  letter: string;
  text: string;
  selected?: boolean;
  onPress?: () => void;
};

export function AnswerOption({
  letter,
  text,
  selected = false,
  onPress,
}: AnswerOptionProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      className={`h-14 flex-row items-center gap-5 px-4 active:opacity-70 ${
        selected ? "surface--selected" : "surface"
      }`}
    >
      <Text
        className={`font-inter-semibold text-xs ${
          selected ? "text-primary" : "text-muted"
        }`}
      >
        {letter}
      </Text>
      <Text
        className={`flex-1 font-inter-semibold text-base ${
          selected ? "text-primary" : "text-ink"
        }`}
      >
        {text}
      </Text>
      <RadioIndicator selected={selected} />
    </Pressable>
  );
}
