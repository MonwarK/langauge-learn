import { Pressable, Text, View } from "react-native";

import type { FillBlankQuestion as FillBlankQuestionData } from "@/types/lesson";

import { ListeningPrompt } from "@/components/lesson/ListeningPrompt";
import { WordChip } from "@/components/lesson/WordChip";
import { speakAnswer, speakPhrase } from "@/lib/speech";

type FillBlankQuestionProps = {
  question: FillBlankQuestionData;
  /** Course language, e.g. "es", so words are read in the right voice. */
  languageId: string;
  /** Index of the word placed in the blank, or null if it's empty. */
  selectedIndex: number | null;
  onSelect: (index: number | null) => void;
};

// Fill in the blank body: phrase card, the sentence with a blank,
// and a word bank. Tap a word to place it; tap the blank to take it back.
export function FillBlankQuestion({
  question,
  languageId,
  selectedIndex,
  onSelect,
}: FillBlankQuestionProps) {
  const placedWord =
    selectedIndex === null ? null : question.words[selectedIndex];

  // The full sentence in the course language, with the right word filled in.
  const answerSentence = [
    question.before,
    question.words[question.correctIndex],
    question.after,
  ].join(" ");

  return (
    // The card sits 1px lower here than on multiple choice, as in the design.
    <View className="pt-px">
      {/* Reads `say` if the question has it, otherwise the full sentence. */}
      <ListeningPrompt
        size="sm"
        phrase={question.phrase}
        hideSpeaker={question.say === ""}
        onPlay={() => speakPhrase(question.say ?? answerSentence, languageId)}
      />

      <View className="mt-[31px] flex-row flex-wrap items-center gap-[13px]">
        <Text className="fill-blank__word">{question.before}</Text>
        <Pressable
          onPress={() => onSelect(null)}
          disabled={placedWord === null}
          accessibilityRole="button"
          accessibilityLabel={placedWord ? `Remove “${placedWord}”` : "Blank"}
          className="fill-blank__slot"
        >
          {placedWord && (
            <Text className="font-inter-semibold text-[28px] text-primary">
              {placedWord}
            </Text>
          )}
        </Pressable>
        <Text className="fill-blank__word">{question.after}</Text>
      </View>

      <Text className="mt-14 overline--lg text-muted">Word bank</Text>
      <View className="mt-[33px] flex-row flex-wrap justify-center gap-x-[13px] gap-y-4">
        {question.words.map((word, index) => (
          <WordChip
            key={word}
            size="lg"
            word={word}
            chosen={selectedIndex === index}
            onPress={() => {
              onSelect(index);
              speakAnswer(word, languageId);
            }}
          />
        ))}
      </View>
    </View>
  );
}
