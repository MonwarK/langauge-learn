import { Text, View } from "react-native";

import { ProgressBar } from "@/components/ui/ProgressBar";

type WeeklyChallengeCardProps = {
  title: string;
  description: string;
  current: number;
  total: number;
  /** md = design system card, lg = friends screen card */
  size?: "md" | "lg";
};

export function WeeklyChallengeCard({
  title,
  description,
  current,
  total,
  size = "md",
}: WeeklyChallengeCardProps) {
  const progress = total > 0 ? current / total : 0;

  if (size === "lg") {
    return (
      <View className="hero-card--lg">
        <Text className="font-inter-semibold text-[10px] uppercase leading-3 text-white/85">
          The weekly challenge
        </Text>
        <Text className="hero-card__title--lg mt-3">{title}</Text>
        <Text className="mt-[7px] font-inter text-xs leading-4 text-white/85">
          {description}
        </Text>
        <View className="mt-[9px] flex-row items-center gap-4 pr-2">
          <View className="flex-1">
            <ProgressBar
              progress={progress}
              trackClassName="bg-white/25"
              fillClassName="bg-accent"
            />
          </View>
          <Text className="font-inter-bold text-[13px] leading-4 text-white">
            {current} / {total}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="hero-card">
      <Text className="overline text-white/80">The weekly challenge</Text>
      <Text className="hero-card__title leading-7">{title}</Text>
      <Text className="hero-card__subtitle mt-2">{description}</Text>
      <View className="mt-4 flex-row items-center gap-4">
        <View className="flex-1">
          <ProgressBar
            progress={progress}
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
