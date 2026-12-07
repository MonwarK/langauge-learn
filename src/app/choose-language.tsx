import { useAuth } from "@clerk/expo";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ArrowRight } from "lucide-react-native";
import { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { LanguageOption } from "@/components/onboarding/LanguageOption";
import { colors } from "@/constants/colors";
import { routes } from "@/constants/routes";
import { useLearnStore } from "@/store/learnStore";
import { useProfileStore } from "@/store/profileStore";
import type { LanguageId } from "@/types/language";

// Only reachable when signed in (see the Stack.Protected guard in app/_layout.tsx).
export default function ChooseLanguage() {
  const { signOut } = useAuth();
  const languages = useLearnStore((state) => state.languages);
  const savedLanguageId = useProfileStore(
    (state) => state.profile?.current_language_id,
  );
  const setLanguage = useProfileStore((state) => state.setLanguage);
  // Start on the saved language when changing it from the home screen.
  const [selectedId, setSelectedId] = useState<LanguageId>(
    savedLanguageId ?? "es",
  );
  const [isSaving, setIsSaving] = useState(false);

  const selectedLanguage = languages.find(
    (language) => language.id === selectedId,
  );

  const handleBack = () => {
    // Right after signing in there is nothing to go back to,
    // so "back" signs the user out and returns them to onboarding.
    if (router.canGoBack()) router.back();
    else signOut();
  };

  const handleContinue = async () => {
    setIsSaving(true);
    try {
      await setLanguage(selectedId);
    } catch (error) {
      console.warn("Failed to save language:", error);
      Alert.alert("Couldn’t save your language", "Please try again.");
      return;
    } finally {
      setIsSaving(false);
    }

    // Opened from the home screen's flag button: just go back.
    // Opened right after signing in: replace this screen with home.
    if (router.canGoBack()) router.back();
    else router.replace(routes.learn);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <BackButton onPress={handleBack} />

        <Text className="mt-[18px] font-inter-bold text-[30px] leading-[44px] tracking-tight text-ink">
          What will you{"\n"}learn first?
        </Text>
        <Text className="mt-1 font-inter text-sm leading-5 text-muted">
          Your next conversation starts here.
        </Text>

        <View
          accessibilityRole="radiogroup"
          className="mt-[30px] gap-[11px]"
        >
          {languages.map((language) => (
            <LanguageOption
              key={language.id}
              size="lg"
              flag={language.flag}
              name={language.name}
              subtitle={language.tagline}
              selected={language.id === selectedId}
              onPress={() => setSelectedId(language.id)}
            />
          ))}
        </View>

        <View className="mt-auto pt-8">
          <Button
            title={`Let’s learn ${selectedLanguage?.name ?? ""}`}
            size="lg"
            disabled={!selectedLanguage || isSaving}
            onPress={handleContinue}
            icon={
              <View className="ml-1">
                <ArrowRight size={18} color={colors.white} strokeWidth={2.25} />
              </View>
            }
          />
        </View>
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
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 31,
  },
});
