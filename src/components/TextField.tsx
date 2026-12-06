import { useState } from "react";
import { Text, TextInput, TextInputProps, View } from "react-native";

import { colors } from "@/constants/colors";

type TextFieldProps = TextInputProps & {
  label: string;
};

export function TextField({ label, onFocus, onBlur, ...inputProps }: TextFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View className="gap-2">
      <Text className="label">{label}</Text>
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
        className={`h-12 rounded-xl border bg-white px-4 font-inter text-sm text-ink ${
          isFocused ? "border-primary" : "border-line"
        }`}
        {...inputProps}
      />
    </View>
  );
}
