import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { Pressable } from "react-native";

import { colors } from "@/constants/colors";

type BackButtonProps = {
  /** Defaults to going back one screen. */
  onPress?: () => void;
};

export function BackButton({ onPress = router.back }: BackButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel="Go back"
      className="-ml-0.5 self-start active:opacity-50"
    >
      <ArrowLeft size={24} color={colors.ink} strokeWidth={2} />
    </Pressable>
  );
}
