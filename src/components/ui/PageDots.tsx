import { View } from "react-native";

type PageDotsProps = {
  total: number;
  /** Zero-based index of the current page */
  activeIndex: number;
};

export function PageDots({ total, activeIndex }: PageDotsProps) {
  return (
    <View className="flex-row items-center justify-center gap-1.5">
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          className={`h-1.5 rounded-full ${
            index === activeIndex ? "w-4 bg-primary" : "w-1.5 bg-track"
          }`}
        />
      ))}
    </View>
  );
}
