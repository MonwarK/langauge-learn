import { ArrowRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { colors } from "@/constants/colors";

type ResumeLessonCardProps = {
  title: string;
  subtitle: string;
  onContinue?: () => void;
};

export function ResumeLessonCard({
  title,
  subtitle,
  onContinue,
}: ResumeLessonCardProps) {
  return (
    <View className="hero-card">
      <Text className="overline text-white/80">Pick up where you left off</Text>
      <Text className="hero-card__title">{title}</Text>
      <Text className="hero-card__subtitle mt-1">{subtitle}</Text>
      <Pressable
        onPress={onContinue}
        className="mt-5 h-11 flex-row items-center justify-center gap-2 rounded-xl bg-white active:opacity-90"
      >
        <Text className="font-inter-semibold text-sm text-primary">
          Continue lesson
        </Text>
        <ArrowRight size={15} color={colors.primary} strokeWidth={2} />
      </Pressable>
    </View>
  );
}
