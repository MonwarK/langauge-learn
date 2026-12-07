import { Flame } from "lucide-react-native";
import { Text, View } from "react-native";

import { colors } from "@/constants/colors";

type StreakCardProps = {
  days: number;
  xp: number;
  message?: string;
};

export function StreakCard({
  days,
  xp,
  message = "Keep your spark going",
}: StreakCardProps) {
  return (
    <View className="flex-row items-center gap-4 rounded-2xl bg-accent px-5 py-6">
      <Flame size={24} color={colors.ink} strokeWidth={2} />
      <View className="flex-1 gap-1">
        <Text className="font-inter-bold text-xl text-ink">{days} day streak</Text>
        <Text className="font-inter text-[11px] text-ink">{message}</Text>
      </View>
      <Text className="font-inter-bold text-[13px] text-ink">+{xp} XP</Text>
    </View>
  );
}
