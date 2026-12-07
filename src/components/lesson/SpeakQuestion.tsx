import { useState } from "react";
import { Text, View } from "react-native";

import type { SpeakQuestion as SpeakQuestionData } from "@/types/lesson";

import { MicButton } from "@/components/lesson/MicButton";
import { SpeakingPrompt } from "@/components/lesson/SpeakingPrompt";

type SpeakQuestionProps = {
  question: SpeakQuestionData;
  /** Called when the user stops recording. */
  onDone: () => void;
};

// Tap to speak body: phrase card + mic. Tap the mic to start,
// tap again to stop. (Recording and pronunciation scoring come later.)
export function SpeakQuestion({ question, onDone }: SpeakQuestionProps) {
  const [recording, setRecording] = useState(false);

  const handleMicPress = () => {
    if (recording) onDone();
    setRecording(!recording);
  };

  return (
    <View>
      <SpeakingPrompt
        size="lg"
        phrase={question.phrase}
        translation={question.translation}
      />

      <View className="mt-[49px] items-center">
        <MicButton size="lg" recording={recording} onPress={handleMicPress} />
        <Text className="mt-[17px] font-inter-bold text-xl leading-[25px] text-ink">
          Tap to speak
        </Text>
        <Text className="mt-3.5 text-center font-inter text-sm leading-[18px] text-muted">
          {"Don’t worry about being perfect.\nA little practice goes a long way."}
        </Text>
      </View>
    </View>
  );
}
