import { useSignIn } from "@clerk/expo";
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

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [statusError, setStatusError] = useState("");

  const { signIn, errors, fetchStatus } = useSignIn();
  const isLoading = fetchStatus === "fetching";
  const globalError = errors.global?.[0];
  const google = useGoogleAuth();
  const globalErrorMessage =
    globalError?.longMessage ??
    globalError?.message ??
    (statusError || google.error);

  // TODO: connect to Clerk's reset password flow.
  const handleForgotPassword = () => {};

  const handleLogIn = async () => {
    setStatusError("");

    const { error } = await signIn.password({
      emailAddress: email.trim(),
      password,
    });
    if (error) return; // Field errors are shown from `errors` below.

    if (signIn.status === "complete") {
      // Signs the user in; the root layout then redirects into the app.
      await signIn.finalize();
      return;
    }

    // Clerk asks for an emailed code when signing in on a new device.
    const canUseEmailCode = signIn.supportedSecondFactors.some(
      (factor) => factor.strategy === "email_code",
    );

    if (
      (signIn.status === "needs_client_trust" ||
        signIn.status === "needs_second_factor") &&
      canUseEmailCode
    ) {
      const { error: sendError } = await signIn.mfa.sendEmailCode();
      if (!sendError) setIsVerifying(true);
      return;
    }

    setStatusError("We couldn't finish signing you in. Please try again.");
  };

  const handleVerify = async (code: string) => {
    const { error } = await signIn.mfa.verifyEmailCode({ code });
    if (error) return;

    if (signIn.status === "complete") {
      await signIn.finalize();
    }
  };

  const handleResend = () => {
    signIn.mfa.sendEmailCode();
  };

  const handleBack = () => {
    if (isVerifying) {
      signIn.reset();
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
                Welcome back.{"\n"}Let&apos;s keep going.
              </Text>

              <View className="mt-9">
                <GoogleButton
                  size="lg"
                  onPress={google.continueWithGoogle}
                  disabled={google.isLoading || isLoading}
                />
              </View>

              <Text className="auth__divider">or log in with email</Text>

              <View className="mt-5 gap-4">
                <TextField
                  size="lg"
                  label="Email address"
                  placeholder="monwar@example.com"
                  value={email}
                  onChangeText={setEmail}
                  error={errors.fields.identifier?.message}
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  textContentType="emailAddress"
                />
                <View>
                  <TextField
                    size="lg"
                    label="Password"
                    placeholder="Enter your password"
                    value={password}
                    onChangeText={setPassword}
                    error={errors.fields.password?.message}
                    secureTextEntry
                    autoCapitalize="none"
                    autoComplete="current-password"
                    textContentType="password"
                  />
                  <Pressable
                    onPress={handleForgotPassword}
                    hitSlop={8}
                    className="mt-2 self-end active:opacity-60"
                  >
                    <Text className="font-inter-semibold text-[11px] text-primary">
                      Forgot password?
                    </Text>
                  </Pressable>
                </View>
              </View>

              <View className="mt-12">
                <Button
                  title="Log in"
                  size="lg"
                  onPress={handleLogIn}
                  disabled={isLoading}
                />
              </View>

              {globalErrorMessage ? (
                <Text className="auth__error">{globalErrorMessage}</Text>
              ) : null}

              <Pressable
                onPress={() => router.replace("/sign-up")}
                className="auth__link"
              >
                <Text className="auth__link-label">
                  New here? Create an account
                </Text>
              </Pressable>
            </View>
          )}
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
