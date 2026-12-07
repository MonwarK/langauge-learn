import { Text, View } from "react-native";

type SectionHeaderProps = {
  title: string;
  /** Small grey pill on the right, e.g. "12 friends" or "Today". */
  pillLabel: string;
};

export function SectionHeader({ title, pillLabel }: SectionHeaderProps) {
  return (
    <View className="flex-row items-center justify-between">
      <Text className="font-inter-bold text-xl leading-7 text-ink">{title}</Text>
      <View className="pill">
        <Text className="pill__label">{pillLabel}</Text>
      </View>
    </View>
  );
}
