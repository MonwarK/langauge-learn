import { Volume2 } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { colors } from "@/constants/colors";

import { SpeakerIcon } from "@/components/ui/SpeakerIcon";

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
  /** For cards with nothing to read aloud (e.g. an English grammar rule). */
  hideSpeaker?: boolean;
};

export function ListeningPrompt({
  phrase,
  hint,
  size = "md",
  onPlay,
  hideSpeaker = false,
}: ListeningPromptProps) {
  if (size === "sm") {
    return (
      <View className="prompt-card--sm flex-row items-center gap-[18px]">
        {!hideSpeaker && (
          <Pressable
            onPress={onPlay}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={`Play “${phrase}”`}
            className="active:opacity-60"
          >
            <SpeakerIcon size={25} />
          </Pressable>
        )}
        <Text className="flex-1 font-inter-semibold text-[22px] leading-[27px] text-ink">
          {phrase}
        </Text>
      </View>
    );
  }

  if (size === "lg") {
    return (
      <View className="prompt-card--lg flex-row items-center gap-[17px]">
        {!hideSpeaker && (
          <Pressable
            onPress={onPlay}
            accessibilityRole="button"
            accessibilityLabel={`Play “${phrase}”`}
            className="size-[50px] items-center justify-center rounded-2xl bg-white active:opacity-80"
          >
            <SpeakerIcon />
          </Pressable>
        )}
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
