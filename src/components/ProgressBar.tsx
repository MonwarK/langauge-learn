import { View } from "react-native";

type ProgressBarProps = {
  /** Value between 0 and 1 */
  progress: number;
  trackClassName?: string;
  fillClassName?: string;
};

export function ProgressBar({
  progress,
  trackClassName = "bg-track",
  fillClassName = "bg-primary",
}: ProgressBarProps) {
  const percent = Math.min(Math.max(progress, 0), 1) * 100;

  return (
    <View className={`h-2 overflow-hidden rounded-full ${trackClassName}`}>
      <View
        className={`h-full rounded-full ${fillClassName}`}
        style={{ width: `${percent}%` }}
      />
    </View>
  );
}
