import { useState } from "react";
import { Text, TextInput, TextInputProps, View } from "react-native";

import { colors } from "@/constants/colors";

type TextFieldProps = TextInputProps & {
  label: string;
  /** md = 48px input + 12px semibold label, lg = 52px input + 13px bold label */
  size?: "md" | "lg";
  /** Shown under the input with a red border when set. */
  error?: string;
};

export function TextField({
  label,
  size = "md",
  error,
  onFocus,
  onBlur,
  ...inputProps
}: TextFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  const borderClass = error
    ? "border-danger"
    : isFocused
      ? "border-primary"
      : "border-line";

  return (
    <View className="gap-2">
      <Text className={size === "lg" ? "label--lg" : "label"}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.faint}
        onFocus={(event) => {
          setIsFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setIsFocused(false);
          onBlur?.(event);
        }}
        className={`rounded-xl border bg-white px-4 font-inter text-sm text-ink ${
          size === "lg" ? "h-[52px]" : "h-12"
        } ${borderClass}`}
        {...inputProps}
      />
      {error ? <Text className="text-field__error">{error}</Text> : null}
    </View>
  );
}
