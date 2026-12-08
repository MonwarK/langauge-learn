import {
  BookOpen,
  Check,
  Flame,
  LucideIcon,
  RotateCcw,
} from "lucide-react-native";
import { Text, View } from "react-native";

import { colors } from "@/constants/colors";
import type { ActivityRowType } from "@/types/friend";

// Icon, icon size and tile color for each kind of activity.
const ACTIVITY_STYLES: Record<
  ActivityRowType,
  { icon: LucideIcon; iconSize: number; badgeClassName: string }
> = {
  streak: { icon: Flame, iconSize: 18, badgeClassName: "badge--peach" },
  module: { icon: Check, iconSize: 16, badgeClassName: "badge--lime" },
  words: { icon: BookOpen, iconSize: 17, badgeClassName: "badge--primary-soft" },
  lesson: { icon: BookOpen, iconSize: 17, badgeClassName: "badge--primary-soft" },
  // Your own lesson history (profile screen)
  completed: { icon: Check, iconSize: 16, badgeClassName: "badge--lime" },
  review: { icon: RotateCcw, iconSize: 16, badgeClassName: "badge--primary-tint" },
};

type ActivityRowProps = {
  type: ActivityRowType;
  title: string;
  description: string;
  /** Grey label on the right, e.g. "12 min ago". */
  timeAgo?: string;
  /** Blue "+20 XP" label on the right (shown instead of timeAgo). */
  xp?: number;
  /** Draws a hairline above the row (every row except the first). */
  showDivider?: boolean;
};

export function ActivityRow({
  type,
  title,
  description,
  timeAgo,
  xp,
  showDivider = false,
}: ActivityRowProps) {
  const { icon: Icon, iconSize, badgeClassName } = ACTIVITY_STYLES[type];

  return (
    // The 1px divider sits on top of the 50px row, so divided rows are 51px.
    <View
      className={`flex-row items-center gap-[11px] ${
        showDivider ? "h-[51px] border-t border-line" : "h-[50px]"
      }`}
    >
      <View className={`badge ${badgeClassName}`}>
        <Icon size={iconSize} color={colors.ink} strokeWidth={2} />
      </View>
      <View className="flex-1">
        <Text
          numberOfLines={1}
          className="font-inter-semibold text-sm leading-[18px] text-ink"
        >
          {title}
        </Text>
        <Text
          numberOfLines={1}
          className="mt-0.5 font-inter text-xs leading-4 text-stone"
        >
          {description}
        </Text>
      </View>
      {xp !== undefined ? (
        <Text className="font-inter-semibold text-[11px] text-primary-deep">
          +{xp} XP
        </Text>
      ) : (
        timeAgo && (
          <Text className="font-inter-semibold text-[11px] text-stone">
            {timeAgo}
          </Text>
        )
      )}
    </View>
  );
}
