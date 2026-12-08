import { Image, Text, View } from "react-native";

// Circle size and fallback letter size for each avatar size.
const SIZES = {
  sm: { circle: "size-[34px]", letter: "text-sm" }, // friend card
  ranking: { circle: "size-9", letter: "text-sm" }, // leaderboard rows (36px)
  md: { circle: "size-11", letter: "text-base" }, // list rows (44px)
  xl: { circle: "size-16", letter: "text-2xl" }, // profile card (64px)
};

type AvatarProps = {
  name: string;
  /** Clerk profile picture. Falls back to the first letter of the name. */
  url: string | null;
  size?: keyof typeof SIZES;
};

export function Avatar({ name, url, size = "sm" }: AvatarProps) {
  const { circle, letter } = SIZES[size];

  if (url) {
    return (
      <Image
        source={{ uri: url }}
        accessibilityIgnoresInvertColors
        className={`${circle} rounded-full bg-locked`}
      />
    );
  }

  return (
    <View
      className={`${circle} items-center justify-center rounded-full bg-primary-soft`}
    >
      <Text className={`font-inter-bold text-primary ${letter}`}>
        {name.charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}
