import { Volume2 } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { colors } from "@/constants/colors";

// Sharp-cornered speaker from the lesson screen design (Lucide's Volume2 is
// rounder). Drawn slightly right of center in its 24px box, as in the design.
function SpeakerIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 9h4.5L13 4.5v15L8.5 15H4Z"
        stroke={colors.primary}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <Path
        d="M16.75 7.5a7.5 7.5 0 0 1 0 9M19.5 4.5a11 11 0 0 1 0 15"
        stroke={colors.primary}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </Svg>
  );
}

type ListeningPromptProps = {
  phrase: string;
  /** Not shown on the sm card. */
  hint?: string;
  /**
   * sm = fill-in-the-blank card (speaker + phrase only),
   * md = design system card, lg = multiple choice card
   */
  size?: "sm" | "md" | "lg";
  onPlay?: () => void;
};

export function ListeningPrompt({
  phrase,
  hint,
  size = "md",
  onPlay,
}: ListeningPromptProps) {
  if (size === "sm") {
    return (
      <View className="prompt-card--sm flex-row items-center gap-[18px]">
        <Pressable
          onPress={onPlay}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={`Play “${phrase}”`}
          className="active:opacity-60"
        >
          <SpeakerIcon size={25} />
        </Pressable>
        <Text className="flex-1 font-inter-semibold text-[22px] leading-[27px] text-ink">
          {phrase}
        </Text>
      </View>
    );
  }

  if (size === "lg") {
    return (
      <View className="prompt-card--lg flex-row items-center gap-[17px]">
        <Pressable
          onPress={onPlay}
          accessibilityRole="button"
          accessibilityLabel={`Play “${phrase}”`}
          className="size-[50px] items-center justify-center rounded-2xl bg-white active:opacity-80"
        >
          <SpeakerIcon />
        </Pressable>
        <View className="flex-1 pt-1">
          <Text className="font-inter-semibold text-[23px] leading-[26px] text-ink">
            {phrase}
          </Text>
          <Text className="mt-2 font-inter text-xs leading-4 text-muted">
            {hint}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="prompt-card flex-row items-center gap-4">
      <Pressable
        onPress={onPlay}
        className="size-12 items-center justify-center rounded-xl bg-white active:opacity-80"
      >
        <Volume2 size={20} color={colors.primary} strokeWidth={2} />
      </Pressable>
      <View className="flex-1 gap-1">
        <Text className="font-inter-bold text-xl text-ink">{phrase}</Text>
        <Text className="caption">{hint}</Text>
      </View>
    </View>
  );
}
