import { ArrowRight, Check, Lock } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";

import { colors } from "@/constants/colors";

// Narrow padlock from the module screen design (Lucide's Lock is wider).
function PadlockIcon() {
  return (
    <Svg width={11} height={16.5} viewBox="0 0 11 16.5" fill="none">
      <Path
        d="M2.2 7.05V4.05a3.3 3.3 0 0 1 6.6 0v3"
        stroke={colors.lockedIcon}
        strokeWidth={1.5}
      />
      <Rect
        x={0.75}
        y={7.05}
        width={9.5}
        height={8.7}
        rx={1.25}
        stroke={colors.lockedIcon}
        strokeWidth={1.5}
      />
    </Svg>
  );
}

export type LessonStatus = "completed" | "current" | "locked";

type LessonRowProps = {
  number: string;
  title: string;
  subtitle: string;
  status: LessonStatus;
  /** md = design system row, lg = white card on the module screen */
  size?: "md" | "lg";
  onPress?: () => void;
};

export function LessonRow({
  number,
  title,
  subtitle,
  status,
  size = "md",
  onPress,
}: LessonRowProps) {
  const isCurrent = status === "current";
  const isLocked = status === "locked";

  if (size === "lg") {
    return (
      <Pressable
        onPress={onPress}
        disabled={isLocked}
        accessibilityState={{ disabled: isLocked }}
        className={`lesson-card ${
          isCurrent ? "lesson-card--current" : "lesson-card--default"
        }`}
      >
        {status === "completed" && (
          <View className="badge badge--md bg-accent">
            <Check size={20} color={colors.ink} strokeWidth={2} />
          </View>
        )}
        {isCurrent && (
          <View className="badge badge--md badge--primary">
            <Text className="font-inter-bold text-[15px] text-white">{number}</Text>
          </View>
        )}
        {isLocked && (
          <View className="badge badge--md bg-locked-badge">
            <PadlockIcon />
          </View>
        )}

        <View className="lesson-card__body">
          <Text
            className={`font-inter-semibold text-base leading-5 ${
              isLocked ? "text-muted" : "text-ink"
            }`}
          >
            {title}
          </Text>
          <Text className="font-inter text-xs leading-4 text-muted">
            {subtitle}
          </Text>
        </View>

        {isCurrent && (
          <ArrowRight size={20} color={colors.primary} strokeWidth={2} />
        )}
      </Pressable>
    );
  }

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
