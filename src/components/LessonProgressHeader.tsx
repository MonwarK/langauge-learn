import { Heart, X } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { colors } from "@/constants/colors";

import { ProgressBar } from "./ProgressBar";

type LessonProgressHeaderProps = {
  current: number;
  total: number;
  hearts: number;
  lessonTitle?: string;
  onClose?: () => void;
};

export function LessonProgressHeader({
  current,
  total,
  hearts,
  lessonTitle,
  onClose,
}: LessonProgressHeaderProps) {
  return (
    <View className="gap-3">
      <View className="flex-row items-center gap-4">
        <Pressable
          onPress={onClose}
          hitSlop={12}
          accessibilityLabel="Close lesson"
          className="active:opacity-50"
        >
          <X size={20} color={colors.ink} strokeWidth={1.75} />
        </Pressable>
        <View className="flex-1">
          <ProgressBar progress={current / total} />
        </View>
        <View className="flex-row items-center gap-1.5">
          <Heart size={20} color={colors.danger} strokeWidth={2} />
          <Text className="font-inter-bold text-base text-ink">{hearts}</Text>
        </View>
      </View>

      {lessonTitle && (
        <View className="flex-row justify-between">
          <Text className="overline text-muted">{lessonTitle}</Text>
          <Text className="overline text-muted">
            {current} of {total}
          </Text>
        </View>
      )}
    </View>
  );
}
