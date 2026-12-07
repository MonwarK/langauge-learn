import { ReactNode, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "@/constants/colors";
import { AnswerOption } from "@/components/lesson/AnswerOption";
import { BottomTabBar, TabName } from "@/components/ui/BottomTabBar";
import { Button } from "@/components/ui/Button";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { LanguageOption } from "@/components/onboarding/LanguageOption";
import { LessonProgressHeader } from "@/components/lesson/LessonProgressHeader";
import { LessonRow } from "@/components/learn/LessonRow";
import { ListeningPrompt } from "@/components/lesson/ListeningPrompt";
import { MicButton } from "@/components/lesson/MicButton";
import { ModuleRow } from "@/components/learn/ModuleRow";
import { ResumeLessonCard } from "@/components/learn/ResumeLessonCard";
import { SpeakingPrompt } from "@/components/lesson/SpeakingPrompt";
import { StreakCard } from "@/components/learn/StreakCard";
import { TextField } from "@/components/ui/TextField";
import { WeeklyChallengeCard } from "@/components/learn/WeeklyChallengeCard";
import { WordChip } from "@/components/lesson/WordChip";

// Page-only layout helpers (not reused elsewhere, so they live here).
function Section({
  number,
  title,
  description,
  children,
}: {
  number: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <View className="rounded-3xl border border-line bg-white p-5">
      <Text className="font-inter-semibold text-[10px] text-primary">{number}</Text>
      <Text className="mt-2 font-inter-bold text-2xl text-ink">{title}</Text>
      <Text className="mt-1 font-inter text-[13px] text-muted">{description}</Text>
      <View className="my-5 h-px bg-line" />
      <View className="gap-6">{children}</View>
    </View>
  );
}

function Specimen({
  label,
  variants,
  children,
}: {
  label: string;
  variants?: string;
  children: ReactNode;
}) {
  return (
    <View className="gap-3">
      <View className="flex-row items-center justify-between">
        <Text className="label">{label}</Text>
        {variants && (
          <Text className="font-inter text-[10px] text-muted">{variants}</Text>
        )}
      </View>
      {children}
    </View>
  );
}

export default function DesignScreen() {
  const [name, setName] = useState("Alex Morgan");
  const [language, setLanguage] = useState<"first" | "second">("second");
  const [answer, setAnswer] = useState<"first" | "second">("second");
  const [chosenChips, setChosenChips] = useState([false, true]);
  const [isRecording, setIsRecording] = useState(false);
  const [activeTab, setActiveTab] = useState<TabName>("learn");
  const [secondActiveTab, setSecondActiveTab] = useState<TabName>("friends");

  const toggleChip = (index: number) =>
    setChosenChips((chips) =>
      chips.map((chosen, i) => (i === index ? !chosen : chosen)),
    );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* 01 — Actions & inputs */}
        <Section
          number="01"
          title="Actions & inputs"
          description="Sign-up, onboarding, and primary actions."
        >
          <Specimen label="Action button" variants="Primary · Secondary">
            <View className="gap-3">
              <Button title="Check answer" />
              <Button title="I can't speak right now" variant="secondary" />
            </View>
          </Specimen>

          <Specimen label="Google sign-in">
            <GoogleButton />
          </Specimen>

          <Specimen label="Text field" variants="Label + value">
            <TextField label="Your name" value={name} onChangeText={setName} />
          </Specimen>

          <Specimen label="Language option" variants="Default · Selected">
            <View className="gap-3">
              <LanguageOption
                flag="🇪🇸"
                name="Spanish"
                subtitle="500M+ speakers"
                selected={language === "first"}
                onPress={() => setLanguage("first")}
              />
              <LanguageOption
                flag="🇪🇸"
                name="Spanish"
                subtitle="500M+ speakers"
                selected={language === "second"}
                onPress={() => setLanguage("second")}
              />
            </View>
          </Specimen>
        </Section>

        {/* 02 — Exercise controls */}
        <Section
          number="02"
          title="Exercise controls"
          description="Answer selection, pronunciation, and speaking."
        >
          <Specimen label="Answer option" variants="Default · Selected">
            <View className="gap-3">
              <AnswerOption
                letter="B"
                text="Buenos días"
                selected={answer === "first"}
                onPress={() => setAnswer("first")}
              />
              <AnswerOption
                letter="B"
                text="Buenos días"
                selected={answer === "second"}
                onPress={() => setAnswer("second")}
              />
            </View>
          </Specimen>

          <Specimen label="Word chip" variants="Available · Chosen">
            <View className="flex-row gap-3">
              <WordChip
                word="soy"
                chosen={chosenChips[0]}
                onPress={() => toggleChip(0)}
              />
              <WordChip
                word="soy"
                chosen={chosenChips[1]}
                onPress={() => toggleChip(1)}
              />
            </View>
          </Specimen>

          <Specimen label="Listening prompt">
            <ListeningPrompt phrase="Good morning." hint="A fresh start to your day" />
          </Specimen>

          <Specimen label="Speaking prompt">
            <SpeakingPrompt phrase="Mucho gusto." translation="Nice to meet you." />
          </Specimen>

          <Specimen label="Microphone button">
            <MicButton
              recording={isRecording}
              onPress={() => setIsRecording((recording) => !recording)}
            />
          </Specimen>
        </Section>

        {/* 03 — Learning cards */}
        <Section
          number="03"
          title="Learning cards"
          description="Motivation, modules, and lesson availability."
        >
          <Specimen label="Streak card">
            <StreakCard days={7} xp={20} />
          </Specimen>

          <Specimen label="Resume lesson card">
            <ResumeLessonCard
              title="Your first conversations"
              subtitle="Module 1 · Lesson 3 of 5"
            />
          </Specimen>

          <Specimen label="Module row">
            <ModuleRow
              number="01"
              title="The essentials"
              description="Greetings, names & everyday words"
              completedLessons={2}
              totalLessons={5}
            />
          </Specimen>

          <Specimen label="Lesson row" variants="Completed · Current · Locked">
            <View className="gap-3">
              <LessonRow
                number="01"
                title="Hello, world!"
                subtitle="Greetings & goodbyes"
                status="completed"
              />
              <LessonRow
                number="03"
                title="Let's talk"
                subtitle="Your first conversation"
                status="current"
              />
              <LessonRow
                number="04"
                title="Everyday phrases"
                subtitle="Please, thanks & more"
                status="locked"
              />
            </View>
          </Specimen>
        </Section>

        {/* 04 — Navigation & progress */}
        <Section
          number="04"
          title="Navigation & progress"
          description="Tab selection, lesson progress, and social goals."
        >
          <Specimen label="Bottom tab bar" variants="Learn · Friends">
            <View className="gap-3">
              <BottomTabBar activeTab={activeTab} onTabPress={setActiveTab} />
              <BottomTabBar
                activeTab={secondActiveTab}
                onTabPress={setSecondActiveTab}
              />
            </View>
          </Specimen>

          <Specimen
            label="Lesson progress header"
            variants="3 of 10 · 5 of 10 · 7 of 10"
          >
            <View className="gap-5">
              <LessonProgressHeader
                current={3}
                total={10}
                hearts={5}
                lessonTitle="Let's talk"
              />
              <LessonProgressHeader
                current={5}
                total={10}
                hearts={5}
                lessonTitle="Let's talk"
              />
              <LessonProgressHeader
                current={7}
                total={10}
                hearts={5}
                lessonTitle="Let's talk"
              />
            </View>
          </Specimen>

          <Specimen label="Weekly challenge card">
            <WeeklyChallengeCard
              title={"Good company.\nGreat progress."}
              description="Finish 20 lessons together"
              current={14}
              total={20}
            />
          </Specimen>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  content: {
    padding: 16,
    paddingBottom: 48,
    gap: 16,
  },
});
