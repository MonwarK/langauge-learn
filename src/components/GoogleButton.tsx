import { Pressable, Text } from "react-native";

type GoogleButtonProps = {
  onPress?: () => void;
  title?: string;
};

export function GoogleButton({
  onPress,
  title = "Continue with Google",
}: GoogleButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      className="surface h-12 flex-row items-center px-4 active:opacity-70"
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
