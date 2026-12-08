import { useSignUp } from "@clerk/expo";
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
import { GoogleButton } from "@/components/auth/GoogleButton";
import { TextField } from "@/components/ui/TextField";
import { VerifyEmailForm } from "@/components/auth/VerifyEmailForm";
import { colors } from "@/constants/colors";
import { useGoogleAuth } from "@/hooks/useGoogleAuth";
import {
  isUsernameAvailable,
  USERNAME_HINT,
  USERNAME_PATTERN,
} from "@/lib/username";

export default function SignUp() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const { signUp, errors, fetchStatus } = useSignUp();
  const isLoading = fetchStatus === "fetching" || isCheckingUsername;
  const globalError = errors.global?.[0];
  const google = useGoogleAuth();
  const globalErrorMessage =
    globalError?.longMessage ?? globalError?.message ?? google.error;

  // Usernames are lowercase, so convert as the user types.
  const handleUsernameChange = (text: string) => {
    setUsername(text.toLowerCase().trim());
    setUsernameError("");
  };

  // Check the username before creating the account, so a taken one
  // doesn't cost the user an email verification round.
  const checkUsername = async () => {
    if (!USERNAME_PATTERN.test(username)) {
      setUsernameError(`Use ${USERNAME_HINT}.`);
      return false;
    }

    setIsCheckingUsername(true);
    try {
      if (await isUsernameAvailable(username)) return true;
      setUsernameError("That username is taken. Try another one.");
    } catch (error) {
      console.warn("Failed to check username:", error);
      setUsernameError("We couldn't check this username. Please try again.");
    } finally {
      setIsCheckingUsername(false);
    }
    return false;
  };

  // Step 1: create the account, then email a verification code.
  const handleCreateAccount = async () => {
    if (!(await checkUsername())) return;

    // Clerk copies unsafeMetadata onto the new user. The profile store
    // saves it to Supabase on first sign-in (see loadProfile).
    const { error } = await signUp.password({
      emailAddress: email.trim(),
      password,
      firstName: name.trim() || undefined,
      unsafeMetadata: { username },
    });
    if (error) return; // Field errors are shown from `errors` below.

    const { error: sendError } = await signUp.verifications.sendEmailCode();
    if (sendError) return;

    setIsVerifying(true);
  };

  // Step 2: check the code. When the sign up is complete, finalize() signs
  // the user in and the root layout redirects them into the app.
  const handleVerify = async (code: string) => {
    const { error } = await signUp.verifications.verifyEmailCode({ code });
    if (error) return;

    if (signUp.status === "complete") {
      await signUp.finalize();
    }
  };

  const handleResend = () => {
    signUp.verifications.sendEmailCode();
  };

  const handleBack = () => {
    if (isVerifying) {
      // Back to the form so the user can fix their email.
      signUp.reset();
      setIsVerifying(false);
    } else if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/onboarding");
    }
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

          {isVerifying ? (
            <VerifyEmailForm
              email={email.trim()}
              error={errors.fields.code?.message}
              globalError={globalErrorMessage}
              isLoading={isLoading}
              onVerify={handleVerify}
              onResend={handleResend}
            />
          ) : (
            <View>
              <Text className="auth__title">
                Your next chapter{"\n"}starts here.
              </Text>

              <View className="mt-9">
                <GoogleButton
                  size="lg"
                  onPress={google.continueWithGoogle}
                  disabled={google.isLoading || isLoading}
                />
              </View>

              <Text className="auth__divider">or sign up with email</Text>

              <View className="mt-5 gap-4">
                <TextField
                  size="lg"
                  label="Your name"
                  placeholder="Monwar K"
                  value={name}
                  onChangeText={setName}
                  error={errors.fields.firstName?.message}
                  autoComplete="name"
                  textContentType="name"
                />
                <View>
                  <TextField
                    size="lg"
                    label="Username"
                    placeholder="monwar_k"
                    value={username}
                    onChangeText={handleUsernameChange}
                    error={usernameError}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="username-new"
                    textContentType="username"
                    maxLength={20}
                  />
                  {!usernameError && (
                    <Text className="caption mt-2">{USERNAME_HINT}</Text>
                  )}
                </View>
                <TextField
                  size="lg"
                  label="Email address"
                  placeholder="monwar@example.com"
                  value={email}
                  onChangeText={setEmail}
                  error={errors.fields.emailAddress?.message}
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
                    error={errors.fields.password?.message}
                    secureTextEntry
                    autoCapitalize="none"
                    autoComplete="new-password"
                    textContentType="newPassword"
                  />
                  {!errors.fields.password && (
                    <Text className="caption mt-2">At least 8 characters</Text>
                  )}
                </View>
              </View>

              <View className="mt-12">
                <Button
                  title="Create account"
                  size="lg"
                  onPress={handleCreateAccount}
                  disabled={isLoading}
                />
              </View>

              {globalErrorMessage ? (
                <Text className="auth__error">{globalErrorMessage}</Text>
              ) : null}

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
            </View>
          )}

          {/* Mount point for Clerk's bot protection (CAPTCHA) */}
          <View nativeID="clerk-captcha" />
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
