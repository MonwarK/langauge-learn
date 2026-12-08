import { ReactNode } from "react";
import { Text, View } from "react-native";

import { Avatar } from "@/components/friends/Avatar";

type PersonRowProps = {
  name: string;
  /** Name of the language they're learning, e.g. "French". */
  language: string;
  avatarUrl: string | null;
  /** Buttons on the right (Add, Accept, Remove...). */
  actions: ReactNode;
  /** Draws a hairline above the row (every row except the first). */
  showDivider?: boolean;
};

// One person in a list on the add friends screen.
export function PersonRow({
  name,
  language,
  avatarUrl,
  actions,
  showDivider = false,
}: PersonRowProps) {
  return (
    <View
      className={`flex-row items-center gap-3 py-3 ${
        showDivider ? "border-t border-line" : ""
      }`}
    >
      <Avatar name={name} url={avatarUrl} size="md" />
      <View className="flex-1">
        <Text
          numberOfLines={1}
          className="font-inter-semibold text-[15px] leading-5 text-ink"
        >
          {name}
        </Text>
        {language ? (
          <Text
            numberOfLines={1}
            className="mt-0.5 font-inter text-xs leading-4 text-stone"
          >
            Learning {language}
          </Text>
        ) : null}
      </View>
      <View className="flex-row items-center gap-2">{actions}</View>
    </View>
  );
}
