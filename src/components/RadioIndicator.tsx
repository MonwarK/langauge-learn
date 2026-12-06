import { View } from "react-native";

type RadioIndicatorProps = {
  selected: boolean;
};

export function RadioIndicator({ selected }: RadioIndicatorProps) {
  if (selected) {
    return <View className="size-3.5 rounded-full bg-primary" />;
  }

  return <View className="size-3.5 rounded-full border border-faint bg-white" />;
}
