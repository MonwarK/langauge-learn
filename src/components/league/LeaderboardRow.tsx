import { Text, View } from "react-native";

import { Avatar } from "@/components/friends/Avatar";

type LeaderboardRowProps = {
  rank: number;
  name: string;
  avatarUrl: string | null;
  /** e.g. "14-day streak in French" */
  description: string;
  /** e.g. "12 min ago" */
  timeAgo: string;
  xp: number;
  /** Highlights the signed-in user's row in blue. */
  isYou?: boolean;
};

export function LeaderboardRow({
  rank,
  name,
  avatarUrl,
  description,
  timeAgo,
  xp,
  isYou = false,
}: LeaderboardRowProps) {
  const highlight = isYou ? "text-primary-deep" : "text-ink";

  return (
    <View className={`leaderboard-row ${isYou ? "leaderboard-row--you" : ""}`}>
      {/* First place gets a gold circle behind the number */}
      <View
        className={`leaderboard-row__rank ${
          rank === 1 ? "leaderboard-row__rank--first" : ""
        }`}
      >
        <Text className={`font-inter-bold text-[13px] ${highlight}`}>
          {rank}
        </Text>
      </View>

      <View className="ml-2">
        <Avatar name={name} url={avatarUrl} size="ranking" />
      </View>

      <View className="ml-2.5 flex-1 pr-2">
        <Text
          numberOfLines={1}
          className="font-inter-semibold text-sm leading-[18px] text-ink"
        >
          {isYou ? `${name} (you)` : name}
        </Text>
        <Text
          numberOfLines={1}
          className="mt-px font-inter text-xs leading-4 text-stone"
        >
          {description}
        </Text>
        <Text
          numberOfLines={1}
          className="mt-[3px] font-inter text-[11px] leading-[14px] text-stone"
        >
          {timeAgo}
        </Text>
      </View>

      <Text className={`font-inter-bold text-[13px] ${highlight}`}>
        {xp} XP
      </Text>
    </View>
  );
}
