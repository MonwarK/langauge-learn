import { Flame } from "lucide-react-native";
import { Text, View } from "react-native";

import { colors } from "@/constants/colors";

type StreakCardProps = {
  days: number;
  xp: number;
  message?: string;
  /** Custom title, e.g. "No streak yet". Defaults to "{days} day streak". */
  title?: string;
  /** md = learn home, lg = profile screen (bigger flame, rounder card) */
  size?: "md" | "lg";
};

export function StreakCard({
  days,
  xp,
  message = "Keep your spark going",
  title = `${days} day streak`,
  size = "md",
}: StreakCardProps) {
  if (size === "lg") {
    return (
      <View className="streak-card--lg">
        <View className="mt-[3px]">
          <Flame size={30} color={colors.ink} strokeWidth={2} />
        </View>
        <View className="flex-1">
          <Text className="font-inter-bold text-xl leading-6 text-ink">
            {title}
          </Text>
          <Text className="mt-[5px] font-inter text-xs leading-4 text-ink">
            {message}
          </Text>
        </View>
        <Text className="self-center font-inter-bold text-[13px] text-ink">
          +{xp} XP
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-row items-center gap-4 rounded-2xl bg-accent px-5 py-6">
      <Flame size={24} color={colors.ink} strokeWidth={2} />
      <View className="flex-1 gap-1">
        <Text className="font-inter-bold text-xl text-ink">{title}</Text>
        <Text className="font-inter text-[11px] text-ink">{message}</Text>
      </View>
      <Text className="font-inter-bold text-[13px] text-ink">+{xp} XP</Text>
    </View>
  );
}
