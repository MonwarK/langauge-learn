import { Volume2 } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { colors } from "@/constants/colors";

type ListeningPromptProps = {
  phrase: string;
  hint: string;
  onPlay?: () => void;
};

export function ListeningPrompt({ phrase, hint, onPlay }: ListeningPromptProps) {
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
