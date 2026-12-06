import { ReactNode } from "react";
import { Pressable, Text } from "react-native";

type ButtonProps = {
  title: string;
  onPress?: () => void;
  variant?: "primary" | "secondary";
  size?: "md" | "lg";
  /** Optional icon rendered after the label (e.g. an arrow). */
  icon?: ReactNode;
  disabled?: boolean;
};

export function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  icon,
  disabled,
}: ButtonProps) {
  const isPrimary = variant === "primary";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`button ${isPrimary ? "button--primary" : "button--secondary"} ${
        size === "lg" ? "button--lg" : ""
      } ${disabled ? "opacity-50" : ""}`}
    >
      <Text
        className={
          isPrimary ? "button__label--primary" : "button__label--secondary"
        }
      >
        {title}
      </Text>
      {icon}
    </Pressable>
  );
}
