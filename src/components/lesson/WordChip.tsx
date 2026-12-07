import { Pressable, Text } from "react-native";

type WordChipProps = {
  word: string;
  chosen?: boolean;
  /**
   * md = design system chip (chosen = blue).
   * lg = lesson word bank chip (chosen = greyed out, the word is in the blank).
   */
  size?: "md" | "lg";
  onPress?: () => void;
};

export function WordChip({
  word,
  chosen = false,
  size = "md",
  onPress,
}: WordChipProps) {
  if (size === "lg") {
    return (
      <Pressable
        onPress={onPress}
        disabled={chosen}
        accessibilityRole="button"
        accessibilityState={{ disabled: chosen }}
        className={`word-chip--lg ${
          chosen ? "word-chip--lg-chosen" : "word-chip--lg-idle"
        }`}
      >
        <Text
          className={`font-inter-medium text-[17px] ${
            chosen ? "text-locked-icon" : "text-ink"
          }`}
        >
          {word}
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: chosen }}
      className={`h-12 min-w-[92px] items-center justify-center rounded-xl px-5 active:opacity-70 ${
        chosen
          ? "border-[1.5px] border-primary-border bg-primary-soft"
          : "border border-line bg-white"
      }`}
    >
      <Text
        className={
          chosen
            ? "font-inter-semibold text-xl text-primary"
            : "font-inter-semibold text-[15px] text-ink"
        }
      >
        {word}
      </Text>
    </Pressable>
  );
}
