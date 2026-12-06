import { Mic, Square } from "lucide-react-native";
import { Pressable } from "react-native";

import { colors } from "@/constants/colors";

type MicButtonProps = {
  recording?: boolean;
  onPress?: () => void;
};

export function MicButton({ recording = false, onPress }: MicButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={recording ? "Stop recording" : "Start recording"}
      className={`size-[88px] items-center justify-center rounded-full active:opacity-85 ${
        recording ? "bg-danger" : "bg-primary"
      }`}
    >
      {recording ? (
        <Square size={24} color={colors.white} fill={colors.white} />
      ) : (
        <Mic size={30} color={colors.white} strokeWidth={1.75} />
      )}
    </Pressable>
  );
}
