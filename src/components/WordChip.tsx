import { Pressable, Text } from "react-native";

type WordChipProps = {
  word: string;
  chosen?: boolean;
  onPress?: () => void;
};

export function WordChip({ word, chosen = false, onPress }: WordChipProps) {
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
