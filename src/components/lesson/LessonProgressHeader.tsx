import { Heart, X } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { colors } from "@/constants/colors";

import { ProgressBar } from "@/components/ui/ProgressBar";

// md = design system header, lg = lesson screen header.
const sizes = {
  md: {
    container: "gap-3",
    row: "gap-4",
    iconSize: 20,
    closeColor: colors.ink,
    bar: "flex-1",
    heartStroke: 2,
    // Hearts sit on the same center line as the bar.
    hearts: "flex-row items-center gap-1.5",
    heartCount: "font-inter-bold text-base text-ink",
    titleRow: "flex-row justify-between",
    titleText: "overline text-muted",
  },
  lg: {
    container: "gap-6",
    row: "",
    iconSize: 24,
    closeColor: colors.muted,
    bar: "ml-4 mr-[13px] flex-1",
    heartStroke: 1.75,
    // Fixed-width count, and the hearts sit 2px above the bar's center line,
    // as in the design.
    hearts: "-top-0.5 flex-row items-center gap-1.5",
    heartCount: "w-5 font-inter-semibold text-[18px] leading-[22px] text-ink",
    // The step count lines up with the heart icon, not the screen edge.
    titleRow: "flex-row justify-between pr-[27px]",
    titleText: "overline--lg text-muted",
  },
};

type LessonProgressHeaderProps = {
  current: number;
  total: number;
  hearts: number;
  lessonTitle?: string;
  size?: "md" | "lg";
  onClose?: () => void;
};

export function LessonProgressHeader({
  current,
  total,
  hearts,
  lessonTitle,
  size = "md",
  onClose,
}: LessonProgressHeaderProps) {
  const style = sizes[size];

  return (
    <View className={style.container}>
      <View className={`flex-row items-center ${style.row}`}>
        <Pressable
          onPress={onClose}
          hitSlop={12}
          accessibilityLabel="Close lesson"
          className="active:opacity-50"
        >
          <X size={style.iconSize} color={style.closeColor} strokeWidth={1.75} />
        </Pressable>
        <View className={style.bar}>
          <ProgressBar progress={current / total} />
        </View>
        <View className={style.hearts}>
          <Heart
            size={style.iconSize}
            color={colors.danger}
            strokeWidth={style.heartStroke}
          />
          <Text className={style.heartCount}>{hearts}</Text>
        </View>
      </View>

      {lessonTitle && (
        <View className={style.titleRow}>
          <Text className={style.titleText}>{lessonTitle}</Text>
          <Text className={style.titleText}>
            {current} of {total}
          </Text>
        </View>
      )}
    </View>
  );
}
