import { Mic, Square } from "lucide-react-native";
import { Pressable, View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";

import { colors } from "@/constants/colors";

// Microphone with a base line, as in the lesson screen design
// (the installed Lucide Mic has no base).
function MicIcon() {
  return (
    <Svg width={36} height={36} viewBox="0 0 24 24" fill="none">
      <Rect x={9} y={2} width={6} height={13} rx={3} stroke={colors.white} strokeWidth={1} />
      <Path
        d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3M8 22h8"
        stroke={colors.white}
        strokeWidth={1}
        strokeLinecap="round"
      />
    </Svg>
  );
}

type MicButtonProps = {
  recording?: boolean;
  /** md = design system button (88px), lg = lesson screen button (96px) */
  size?: "md" | "lg";
  onPress?: () => void;
};

export function MicButton({
  recording = false,
  size = "md",
  onPress,
}: MicButtonProps) {
  const isLarge = size === "lg";

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={recording ? "Stop recording" : "Start recording"}
      className={`items-center justify-center rounded-full active:opacity-85 ${
        isLarge ? "size-24" : "size-[88px]"
      } ${recording ? "bg-danger" : "bg-primary"}`}
    >
      {recording ? (
        <Square size={24} color={colors.white} fill={colors.white} />
      ) : isLarge ? (
        // The mic sits 4.5px above the circle's center, as in the design.
        <View className="-top-[4.5px]">
          <MicIcon />
        </View>
      ) : (
        <Mic size={30} color={colors.white} strokeWidth={1.75} />
      )}
    </Pressable>
  );
}
