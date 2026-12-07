import { Image, ImageSourcePropType, Text, View } from "react-native";

type FriendCardProps = {
  name: string;
  /** Name of the language they're learning, e.g. "French". */
  language: string;
  avatar: ImageSourcePropType;
};

export function FriendCard({ name, language, avatar }: FriendCardProps) {
  return (
    <View className="flex-1 items-center rounded-[14px] bg-white px-2 py-2">
      <Image
        source={avatar}
        accessibilityIgnoresInvertColors
        className="size-[34px] rounded-full"
      />
      <Text
        numberOfLines={1}
        className="mt-[3px] font-inter-semibold text-[13px] leading-4 text-ink"
      >
        {name}
      </Text>
      <Text
        numberOfLines={1}
        className="mt-1 font-inter text-[11px] leading-[14px] text-stone"
      >
        {language}
      </Text>
    </View>
  );
}
