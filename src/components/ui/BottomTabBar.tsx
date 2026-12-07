import {
  BookOpen,
  ChartNoAxesColumnIncreasing,
  LucideIcon,
  User,
  Users,
} from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { colors } from "@/constants/colors";

export type TabName = "learn" | "friends" | "league" | "you";

const TABS: { name: TabName; label: string; icon: LucideIcon }[] = [
  { name: "learn", label: "Learn", icon: BookOpen },
  { name: "friends", label: "Friends", icon: Users },
  { name: "league", label: "League", icon: ChartNoAxesColumnIncreasing },
  { name: "you", label: "You", icon: User },
];

type BottomTabBarProps = {
  activeTab: TabName;
  onTabPress?: (tab: TabName) => void;
};

export function BottomTabBar({ activeTab, onTabPress }: BottomTabBarProps) {
  return (
    <View className="flex-row bg-white py-2">
      {TABS.map(({ name, label, icon: Icon }) => {
        const isActive = name === activeTab;
        return (
          <Pressable
            key={name}
            onPress={() => onTabPress?.(name)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            className="flex-1 items-center gap-1.5 py-1 active:opacity-60"
          >
            <Icon
              size={20}
              color={isActive ? colors.primary : colors.ink}
              strokeWidth={1.75}
            />
            <Text
              className={`text-[10px] ${
                isActive ? "font-inter-semibold text-primary" : "font-inter text-ink"
              }`}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
