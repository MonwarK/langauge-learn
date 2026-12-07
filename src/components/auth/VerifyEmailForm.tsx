import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";

type VerifyEmailFormProps = {
  email: string;
  /** Field error for the code (e.g. "Incorrect code"). */
  error?: string;
  /** Error that isn't tied to the code field. */
  globalError?: string;
  isLoading?: boolean;
  onVerify: (code: string) => void;
  onResend: () => void;
};

// The "enter the 6-digit code we emailed you" step.
// Used by sign up (verify the new email) and sign in (verify a new device).
export function VerifyEmailForm({
  email,
  error,
  globalError,
  isLoading,
  onVerify,
  onResend,
}: VerifyEmailFormProps) {
  const [code, setCode] = useState("");

  return (
    <View>
      <Text className="auth__title">Check your email.</Text>
      <Text className="auth__subtitle">
        We sent a 6-digit code to {email}.
      </Text>

      <View className="mt-9">
        <TextField
          size="lg"
          label="Verification code"
          placeholder="123456"
          value={code}
          onChangeText={setCode}
          error={error}
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          maxLength={6}
          autoFocus
        />
      </View>

      <View className="mt-12">
        <Button
          title="Verify"
          size="lg"
          onPress={() => onVerify(code)}
          disabled={isLoading || code.length < 6}
        />
      </View>

      {globalError ? <Text className="auth__error">{globalError}</Text> : null}

      <Pressable onPress={onResend} disabled={isLoading} className="auth__link">
        <Text className="auth__link-label">Didn&apos;t get it? Resend code</Text>
      </Pressable>
    </View>
  );
}
