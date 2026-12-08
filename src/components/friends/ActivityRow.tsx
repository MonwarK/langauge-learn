import { BookOpen, Check, Flame, LucideIcon } from "lucide-react-native";
import { Text, View } from "react-native";

import { colors } from "@/constants/colors";
import type { FriendActivityType } from "@/types/friend";

// Icon, icon size and tile color for each kind of activity.
const ACTIVITY_STYLES: Record<
  FriendActivityType,
  { icon: LucideIcon; iconSize: number; badgeClassName: string }
> = {
  streak: { icon: Flame, iconSize: 18, badgeClassName: "badge--peach" },
  module: { icon: Check, iconSize: 16, badgeClassName: "badge--lime" },
  words: { icon: BookOpen, iconSize: 17, badgeClassName: "badge--primary-soft" },
  lesson: { icon: BookOpen, iconSize: 17, badgeClassName: "badge--primary-soft" },
};

type ActivityRowProps = {
  type: FriendActivityType;
  title: string;
  description: string;
  timeAgo: string;
  /** Draws a hairline above the row (every row except the first). */
  showDivider?: boolean;
};

export function ActivityRow({
  type,
  title,
  description,
  timeAgo,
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
      <Text className="font-inter-semibold text-[11px] text-stone">
        {timeAgo}
      </Text>
    </View>
  );
}
