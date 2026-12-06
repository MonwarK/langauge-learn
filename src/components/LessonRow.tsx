import { ArrowRight, Check, Lock } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { colors } from "@/constants/colors";

export type LessonStatus = "completed" | "current" | "locked";

type LessonRowProps = {
  number: string;
  title: string;
  subtitle: string;
  status: LessonStatus;
  onPress?: () => void;
};

export function LessonRow({
  number,
  title,
  subtitle,
  status,
  onPress,
}: LessonRowProps) {
  const isCurrent = status === "current";
  const isLocked = status === "locked";

  const containerClass = isCurrent
    ? "surface--selected"
    : isLocked
      ? "rounded-xl bg-locked"
      : "rounded-xl";

  return (
    <Pressable
      onPress={onPress}
      disabled={isLocked}
      accessibilityState={{ disabled: isLocked }}
      className={`flex-row items-center gap-4 px-4 py-3.5 active:opacity-70 ${containerClass}`}
    >
      {status === "completed" && (
        <View className="badge badge--accent">
          <Check size={18} color={colors.accentInk} strokeWidth={2.5} />
        </View>
      )}
      {isCurrent && (
        <View className="badge badge--primary">
          <Text className="font-inter-bold text-sm text-white">{number}</Text>
        </View>
      )}
      {isLocked && (
        <View className="badge badge--locked">
          <Lock size={15} color={colors.faint} strokeWidth={2} />
        </View>
      )}

      <View className="flex-1 gap-0.5">
        <Text
          className={`text-base ${
            isLocked ? "font-inter-medium text-muted" : "font-inter-bold text-ink"
          }`}
        >
          {title}
        </Text>
        <Text className="caption">{subtitle}</Text>
      </View>

      {isCurrent && (
        <ArrowRight size={18} color={colors.primary} strokeWidth={2} />
      )}
    </Pressable>
  );
}
