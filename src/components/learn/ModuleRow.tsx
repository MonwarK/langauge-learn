import { Pressable, Text, View } from "react-native";

type ModuleRowProps = {
  number: string;
  title: string;
  description: string;
  completedLessons: number;
  totalLessons: number;
  /** md = design system row, lg = white card on the home screen */
  size?: "md" | "lg";
  onPress?: () => void;
};

export function ModuleRow({
  number,
  title,
  description,
  completedLessons,
  totalLessons,
  size = "md",
  onPress,
}: ModuleRowProps) {
  if (size === "lg") {
    const notStarted = completedLessons === 0;

    return (
      <Pressable
        onPress={onPress}
        className="flex-row items-center gap-3.5 rounded-2xl bg-white px-[13px] py-[11px] active:opacity-70"
      >
        <View
          className={`badge badge--lg ${notStarted ? "badge--peach" : "badge--accent"}`}
        >
          <Text className="font-inter-bold text-base text-ink">{number}</Text>
        </View>
        <View className="flex-1 gap-1">
          <Text className="font-inter-semibold text-base leading-5 text-ink">
            {title}
          </Text>
          <Text className="caption leading-[14px]">{description}</Text>
          <Text className="font-inter-semibold text-[10px] leading-[14px] text-primary">
            {notStarted
              ? `${totalLessons} lessons`
              : `${completedLessons} / ${totalLessons} lessons`}
          </Text>
        </View>
      </Pressable>
    );
  }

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
