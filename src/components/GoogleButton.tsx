import { Pressable, Text } from "react-native";

type GoogleButtonProps = {
  onPress?: () => void;
  title?: string;
  /** md = 48px tall, lg = 52px tall */
  size?: "md" | "lg";
  disabled?: boolean;
};

export function GoogleButton({
  onPress,
  title = "Continue with Google",
  size = "md",
  disabled,
}: GoogleButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`surface flex-row items-center px-4 active:opacity-70 ${
        size === "lg" ? "h-[52px]" : "h-12"
      } ${disabled ? "opacity-50" : ""}`}
    >
      <Text className="font-inter-extrabold text-[17px] text-primary">G</Text>
      <Text className="flex-1 text-center font-inter-semibold text-sm text-ink">
        {title}
      </Text>
      {/* Spacer so the title stays visually centered */}
      <Text className="w-[11px]" />
    </Pressable>
  );
}
