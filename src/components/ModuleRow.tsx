import { Pressable, Text, View } from "react-native";

type ModuleRowProps = {
  number: string;
  title: string;
  description: string;
  completedLessons: number;
  totalLessons: number;
  onPress?: () => void;
};

export function ModuleRow({
  number,
  title,
  description,
  completedLessons,
  totalLessons,
  onPress,
}: ModuleRowProps) {
  return (
    <Pressable onPress={onPress} className="flex-row items-center gap-4 py-1 active:opacity-70">
      <View className="badge badge--accent">
        <Text className="font-inter-bold text-sm text-accent-ink">{number}</Text>
      </View>
      <View className="flex-1 gap-0.5">
        <Text className="font-inter-bold text-base text-ink">{title}</Text>
        <Text className="caption">{description}</Text>
        <Text className="font-inter-semibold text-[11px] text-primary">
          {completedLessons} / {totalLessons} lessons
        </Text>
      </View>
    </Pressable>
  );
}
