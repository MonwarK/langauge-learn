import { Text, View } from "react-native";

import { ProgressBar } from "@/components/ui/ProgressBar";

type WeeklyChallengeCardProps = {
  title: string;
  description: string;
  current: number;
  total: number;
};

export function WeeklyChallengeCard({
  title,
  description,
  current,
  total,
}: WeeklyChallengeCardProps) {
  return (
    <View className="hero-card">
      <Text className="overline text-white/80">The weekly challenge</Text>
      <Text className="hero-card__title leading-7">
        {title}
      </Text>
      <Text className="hero-card__subtitle mt-2">{description}</Text>
      <View className="mt-4 flex-row items-center gap-4">
        <View className="flex-1">
          <ProgressBar
            progress={current / total}
            trackClassName="bg-white/25"
            fillClassName="bg-accent-strong"
          />
        </View>
        <Text className="font-inter-bold text-[13px] text-white">
          {current} / {total}
        </Text>
      </View>
    </View>
  );
}
