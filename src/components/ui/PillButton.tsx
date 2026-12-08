import { Pressable, Text } from "react-native";

type PillButtonProps = {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
};

// Small rounded button, e.g. "Add" or "Accept" next to a person.
export function PillButton({
  title,
  onPress,
  variant = "primary",
  disabled,
}: PillButtonProps) {
  const isPrimary = variant === "primary";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      className={`pill-button ${
        isPrimary ? "pill-button--primary" : "pill-button--secondary"
      } ${disabled ? "opacity-50" : ""}`}
    >
      <Text
        className={
          isPrimary
            ? "pill-button__label--primary"
            : "pill-button__label--secondary"
        }
      >
        {title}
      </Text>
    </Pressable>
  );
}
