import { Volume2 } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { colors } from "@/constants/colors";

import { SpeakerIcon } from "@/components/ui/SpeakerIcon";

type SpeakingPromptProps = {
  phrase: string;
  translation: string;
  /** md = design system card, lg = lesson screen card */
  size?: "md" | "lg";
  onListen?: () => void;
};

export function SpeakingPrompt({
  phrase,
  translation,
  size = "md",
  onListen,
}: SpeakingPromptProps) {
  if (size === "lg") {
    return (
      <View className="speaking-prompt--lg">
        <Text className="font-inter-semibold text-[28px] leading-[33px] text-ink">
          {phrase}
        </Text>
        <Text className="mt-2.5 font-inter text-[15px] leading-[21px] text-muted">
          {translation}
        </Text>
        <Pressable
          onPress={onListen}
          accessibilityRole="button"
          className="mt-[15px] flex-row items-center gap-[11px] self-start active:opacity-70"
        >
          {/* -ml-px and -top-[1.5px] place the icon and label exactly as in the design */}
          <View className="-ml-px">
            <SpeakerIcon />
          </View>
          <Text className="-top-[1.5px] font-inter-semibold text-xs text-primary">
            Listen to pronunciation
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="prompt-card gap-1.5">
      <Text className="font-inter-bold text-[26px] text-ink">{phrase}</Text>
      <Text className="font-inter text-sm text-muted">{translation}</Text>
      <Pressable
        onPress={onListen}
        className="mt-3 flex-row items-center gap-2 self-start active:opacity-70"
      >
        <Volume2 size={15} color={colors.primary} strokeWidth={2} />
        <Text className="font-inter-semibold text-xs text-primary">
          Listen to pronunciation
        </Text>
      </Pressable>
    </View>
  );
}
