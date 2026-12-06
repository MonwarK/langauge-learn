import { Pressable, Text } from "react-native";

type ButtonProps = {
  title: string;
  onPress?: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
};

export function Button({
  title,
  onPress,
  variant = "primary",
  disabled,
}: ButtonProps) {
  const isPrimary = variant === "primary";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`button ${isPrimary ? "button--primary" : "button--secondary"} ${
        disabled ? "opacity-50" : ""
      }`}
    >
      <Text
        className={
          isPrimary ? "button__label--primary" : "button__label--secondary"
        }
      >
        {title}
      </Text>
    </Pressable>
  );
}
