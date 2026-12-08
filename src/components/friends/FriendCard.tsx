import { Text, View } from "react-native";

import { Avatar } from "@/components/friends/Avatar";

type FriendCardProps = {
  name: string;
  /** Name of the language they're learning, e.g. "French". */
  language: string;
  avatarUrl: string | null;
};

export function FriendCard({ name, language, avatarUrl }: FriendCardProps) {
  return (
    <View className="flex-1 items-center rounded-[14px] bg-white px-2 py-2">
      <Avatar name={name} url={avatarUrl} />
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
