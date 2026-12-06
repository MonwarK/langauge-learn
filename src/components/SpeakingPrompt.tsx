import { Volume2 } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { colors } from "@/constants/colors";

type SpeakingPromptProps = {
  phrase: string;
  translation: string;
  onListen?: () => void;
};

export function SpeakingPrompt({
  phrase,
  translation,
  onListen,
}: SpeakingPromptProps) {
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
