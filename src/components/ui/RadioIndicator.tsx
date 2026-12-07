import { View } from "react-native";

type RadioIndicatorProps = {
  selected: boolean;
  /** md = 14px, lg = 16px */
  size?: "md" | "lg";
};

export function RadioIndicator({ selected, size = "md" }: RadioIndicatorProps) {
  const sizeClass = size === "lg" ? "size-4" : "size-3.5";

  if (selected) {
    return <View className={`${sizeClass} rounded-full bg-primary`} />;
  }

  return (
    <View
      className={`${sizeClass} rounded-full bg-white ${
        size === "lg" ? "border-[1.5px] border-faint" : "border border-faint"
      }`}
    />
  );
}
