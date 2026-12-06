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

import { Button } from "@/components/Button";
import { GoogleButton } from "@/components/GoogleButton";
import { TextField } from "@/components/TextField";
import { colors } from "@/constants/colors";

export default function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // TODO: connect these to Clerk once it is installed.
  const handleGoogle = () => {};
  const handleCreateAccount = () => {};

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/onboarding");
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
          <Pressable
            onPress={handleBack}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            className="self-start active:opacity-50"
          >
            <ArrowLeft size={22} color={colors.ink} strokeWidth={2} />
          </Pressable>

          <Text className="auth__title">
            Your next chapter{"\n"}starts here.
          </Text>

          <View className="mt-9">
            <GoogleButton size="lg" onPress={handleGoogle} />
          </View>

          <Text className="auth__divider">or sign up with email</Text>

          <View className="mt-5 gap-4">
            <TextField
              size="lg"
              label="Your name"
              placeholder="Monwar K"
              value={name}
              onChangeText={setName}
              autoComplete="name"
              textContentType="name"
            />
            <TextField
              size="lg"
              label="Email address"
              placeholder="monwar@example.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
            />
            <View>
              <TextField
                size="lg"
                label="Password"
                placeholder="Create a password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
              />
              <Text className="caption mt-2">At least 8 characters</Text>
            </View>
          </View>

          <View className="mt-12">
            <Button
              title="Create account"
              size="lg"
              onPress={handleCreateAccount}
            />
          </View>

          <Text className="caption mt-4 text-center">
            By joining, you agree to our Terms & Privacy Policy.
          </Text>

          <Pressable
            onPress={() => router.replace("/sign-in")}
            className="auth__link"
          >
            <Text className="auth__link-label">
              Already have an account? Log in
            </Text>
          </Pressable>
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
