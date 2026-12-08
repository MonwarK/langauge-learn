import { useAuth } from "@clerk/expo";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ArrowLeft } from "lucide-react-native";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { colors } from "@/constants/colors";
import { USERNAME_HINT, USERNAME_PATTERN } from "@/lib/username";
import { useProfileStore } from "@/store/profileStore";

// Shown when the signed-in user has no username: after signing up with
// Google, or if the one picked at sign-up was taken in the meantime
// (see the Stack.Protected guard in app/_layout.tsx).
export default function ChooseUsername() {
  const { signOut } = useAuth();
  const setUsername = useProfileStore((state) => state.setUsername);
  const [username, setUsernameText] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Usernames are lowercase, so convert as the user types.
  const handleChange = (text: string) => {
    setUsernameText(text.toLowerCase().trim());
    setError("");
  };

  const handleContinue = async () => {
    if (!USERNAME_PATTERN.test(username)) {
      setError(`Use ${USERNAME_HINT}.`);
      return;
    }

    setIsSaving(true);
    try {
      const saved = await setUsername(username);
      if (!saved) {
        setError("That username is taken. Try another one.");
        return;
      }
    } catch (saveError) {
      console.warn("Failed to save username:", saveError);
      setError("We couldn't save your username. Please try again.");
      return;
    } finally {
      setIsSaving(false);
    }

    // The entry route sends the user on to choose a language or home.
    router.replace("/");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Nothing to go back to, so "back" signs the user out. */}
          <Pressable
            onPress={() => signOut()}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Sign out"
            className="self-start active:opacity-50"
          >
            <ArrowLeft size={22} color={colors.ink} strokeWidth={2} />
          </Pressable>

          <Text className="auth__title">Pick a{"\n"}username.</Text>
          <Text className="auth__subtitle">
            Friends use it to find you. You can&apos;t share it with anyone
            else.
          </Text>

          <View className="mt-9">
            <TextField
              size="lg"
              label="Username"
              placeholder="monwar_k"
              value={username}
              onChangeText={handleChange}
              onSubmitEditing={handleContinue}
              error={error}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              textContentType="username"
              maxLength={20}
              returnKeyType="done"
            />
            {!error && (
              <Text className="caption mt-2">{USERNAME_HINT}</Text>
            )}
          </View>

          <View className="mt-12">
            <Button
              title="Continue"
              size="lg"
              onPress={handleContinue}
              disabled={isSaving || username.length === 0}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
  },
});
