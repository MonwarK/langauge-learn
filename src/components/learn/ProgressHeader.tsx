import { Text, View } from "react-native";

import { ProgressBar } from "@/components/ui/ProgressBar";

type ProgressHeaderProps = {
  overline: string;
  title: string;
  subtitle: string;
  completedLessons: number;
  totalLessons: number;
};

// Page header with lesson progress (module screen, all-modules screen).
export function ProgressHeader({
  overline,
  title,
  subtitle,
  completedLessons,
  totalLessons,
}: ProgressHeaderProps) {
  const progress = totalLessons > 0 ? completedLessons / totalLessons : 0;

  return (
    <View>
      <Text className="font-inter-semibold text-[11px] uppercase leading-4 text-primary">
        {overline}
      </Text>
      <Text className="mt-[9px] font-inter-bold text-[31px] leading-9 text-ink">
        {title}
      </Text>
      <Text className="mt-2.5 font-inter text-sm leading-5 text-muted">
        {subtitle}
      </Text>

      <View className="mt-[34px]">
        <ProgressBar progress={progress} />
      </View>

      <View className="mt-3 flex-row items-center justify-between">
        <Text className="font-inter text-xs leading-4 text-muted">
          {completedLessons} of {totalLessons} lessons complete
        </Text>
        <Text className="font-inter-semibold text-xs leading-4 text-primary">
          {Math.round(progress * 100)}%
        </Text>
      </View>
    </View>
  );
}
