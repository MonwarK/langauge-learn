import { ReactNode } from "react";
import { Pressable, Text } from "react-native";

type ButtonProps = {
  title: string;
  onPress?: () => void;
  variant?: "primary" | "secondary";
  /** md = 48px, lg = 56px, xl = 56px with rounder corners and a 16px label */
  size?: "md" | "lg" | "xl";
  /** Optional icon rendered after the label (e.g. an arrow). */
  icon?: ReactNode;
  disabled?: boolean;
};

const sizeClasses = {
  md: "",
  lg: "button--lg",
  xl: "button--xl",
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
        sizeClasses[size]
      } ${disabled ? "opacity-50" : ""}`}
    >
      <Text
        className={`${
          isPrimary ? "button__label--primary" : "button__label--secondary"
        } ${size === "xl" ? "button__label--xl" : ""}`}
      >
        {title}
      </Text>
      {icon}
    </Pressable>
  );
}
