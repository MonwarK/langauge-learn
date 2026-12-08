import { Image, Text, View } from "react-native";

type AvatarProps = {
  name: string;
  /** Clerk profile picture. Falls back to the first letter of the name. */
  url: string | null;
  /** sm = 34px (friend card), md = 44px (list rows) */
  size?: "sm" | "md";
};

export function Avatar({ name, url, size = "sm" }: AvatarProps) {
  const sizeClass = size === "md" ? "size-11" : "size-[34px]";

  if (url) {
    return (
      <Image
        source={{ uri: url }}
        accessibilityIgnoresInvertColors
        className={`${sizeClass} rounded-full bg-locked`}
      />
    );
  }

  return (
    <View
      className={`${sizeClass} items-center justify-center rounded-full bg-primary-soft`}
    >
      <Text
        className={`font-inter-bold text-primary ${
          size === "md" ? "text-base" : "text-sm"
        }`}
      >
        {name.charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}
