import { ActivityIndicator, Text, View } from "react-native";

import type { SpeakQuestion as SpeakQuestionData } from "@/types/lesson";

import { MicButton } from "@/components/lesson/MicButton";
import { SpeakingPrompt } from "@/components/lesson/SpeakingPrompt";
import { colors } from "@/constants/colors";
import { useSpeechCheck } from "@/hooks/useSpeechCheck";
import { checkSpeech, speakPhrase } from "@/lib/speech";

type SpeakQuestionProps = {
  question: SpeakQuestionData;
  /** Course language, e.g. "es", for the voice and the speech check. */
  languageId: string;
  /** true once the phrase was said correctly: the mic is done. */
  locked: boolean;
  /** Called each time the learner's answer has been checked. */
  onResult: (isCorrect: boolean) => void;
};

// Tap to speak body: phrase card + mic. Tap the mic, say the phrase,
// tap again to stop, and the answer is checked.
export function SpeakQuestion({
  question,
  languageId,
  locked,
  onResult,
}: SpeakQuestionProps) {
  const { status, transcript, error, start, stop } = useSpeechCheck({
    languageId,
    onFinished: (transcripts) =>
      onResult(
        checkSpeech(
          question.phrase,
          transcripts,
          languageId,
          question.accepted,
        ),
      ),
  });

  const handleMicPress = () => {
    if (locked || status === "checking") return;
    if (status === "recording") stop();
    else start();
  };

  // Under the mic: what we heard, then any problem, then encouragement.
  const message = transcript
    ? `We heard: “${transcript}”`
    : (error ??
      "Don’t worry about being perfect.\nA little practice goes a long way.");

  return (
    <View>
      <SpeakingPrompt
        size="lg"
        phrase={question.phrase}
        translation={question.translation}
        onListen={() => speakPhrase(question.phrase, languageId)}
      />

      <View className="mt-[49px] items-center">
        <MicButton
          size="lg"
          recording={status === "recording"}
          onPress={handleMicPress}
        />
        <View className="mt-[17px] h-[25px] flex-row items-center gap-2">
          {status === "checking" && (
            <ActivityIndicator color={colors.primary} />
          )}
          <Text className="font-inter-bold text-xl leading-[25px] text-ink">
            {status === "recording"
              ? "Tap to stop"
              : status === "checking"
                ? "Checking…"
                : "Tap to speak"}
          </Text>
        </View>
        <Text
          className={`mt-3.5 text-center font-inter text-sm leading-[18px] ${
            error && !transcript ? "text-danger" : "text-muted"
          }`}
        >
          {message}
        </Text>
      </View>
    </View>
  );
}
