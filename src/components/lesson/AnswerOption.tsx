import { Pressable, Text } from "react-native";

import { RadioIndicator } from "@/components/ui/RadioIndicator";

type AnswerOptionProps = {
  letter: string;
  text: string;
  selected?: boolean;
  /** md = design system row (56px), lg = lesson screen row (64px) */
  size?: "md" | "lg";
  onPress?: () => void;
};

export function AnswerOption({
  letter,
  text,
  selected = false,
  size = "md",
  onPress,
}: AnswerOptionProps) {
  if (size === "lg") {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        className={`answer-option--lg ${
          selected ? "answer-option--lg-selected" : "answer-option--lg-idle"
        }`}
      >
        {/* Fixed width so every answer starts at the same x, whatever the letter */}
        <Text
          className={`w-5 font-inter-medium text-sm ${
            selected ? "text-primary" : "text-muted"
          }`}
        >
          {letter}
        </Text>
        <Text
          className={`flex-1 font-inter-semibold text-[17px] ${
            selected ? "text-primary" : "text-ink"
          }`}
        >
          {text}
        </Text>
        <RadioIndicator selected={selected} />
      </Pressable>
    );
  }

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
