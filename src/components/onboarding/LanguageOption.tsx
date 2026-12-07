import { Pressable, Text, View } from "react-native";

import { RadioIndicator } from "@/components/ui/RadioIndicator";

type LanguageOptionProps = {
  flag: string;
  name: string;
  subtitle: string;
  selected?: boolean;
  /** md = design system card, lg = choose-language screen card */
  size?: "md" | "lg";
  onPress?: () => void;
};

export function LanguageOption({
  flag,
  name,
  subtitle,
  selected = false,
  size = "md",
  onPress,
}: LanguageOptionProps) {
  const isLarge = size === "lg";

  const containerClass = isLarge
    ? `language-option--lg ${
        selected ? "language-option--lg-selected" : "language-option--lg-idle"
      }`
    : `gap-4 px-4 ${selected ? "surface--selected" : "surface"}`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      className={`h-[68px] flex-row items-center active:opacity-70 ${containerClass}`}
    >
      <Text className={isLarge ? "w-[43px] text-[22px]" : "text-xl"}>
        {flag}
      </Text>
      <View className={`flex-1 ${isLarge ? "gap-1" : "gap-0.5"}`}>
        <Text
          className={
            isLarge
              ? "font-inter-semibold text-base leading-5 text-ink"
              : "font-inter-semibold text-[15px] text-ink"
          }
        >
          {name}
        </Text>
        <Text
          className={
            isLarge ? "font-inter text-xs leading-4 text-muted" : "caption"
          }
        >
          {subtitle}
        </Text>
      </View>
      <RadioIndicator selected={selected} size={size} />
    </Pressable>
  );
}
