import { Pressable, Text, View } from "react-native";

import { RadioIndicator } from "./RadioIndicator";

type LanguageOptionProps = {
  flag: string;
  name: string;
  speakers: string;
  selected?: boolean;
  onPress?: () => void;
};

export function LanguageOption({
  flag,
  name,
  speakers,
  selected = false,
  onPress,
}: LanguageOptionProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      className={`h-[68px] flex-row items-center gap-4 px-4 active:opacity-70 ${
        selected ? "surface--selected" : "surface"
      }`}
    >
      <Text className="text-xl">{flag}</Text>
      <View className="flex-1 gap-0.5">
        <Text className="font-inter-semibold text-[15px] text-ink">{name}</Text>
        <Text className="caption">{speakers}</Text>
      </View>
      <RadioIndicator selected={selected} />
    </Pressable>
  );
}
