import { Tabs } from "expo-router/js-tabs";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BottomTabBar, TabName } from "@/components/ui/BottomTabBar";

// Each tab file name matches a TabName ("learn", "friends", "league", "you"),
// so the custom BottomTabBar can drive navigation directly.
export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state, navigateToTab }) => {
        const activeTab = state.routes[state.index].name as TabName;

        const handleTabPress = (tab: TabName) => {
          const route = state.routes.find((r) => r.name === tab);
          if (route) navigateToTab(route.key);
        };

        return (
          // White background extends under the home indicator.
          <View className="bg-white" style={{ paddingBottom: insets.bottom }}>
            <BottomTabBar activeTab={activeTab} onTabPress={handleTabPress} />
          </View>
        );
      }}
    >
      <Tabs.Screen name="learn" />
      <Tabs.Screen name="friends" />
      <Tabs.Screen name="league" />
      <Tabs.Screen name="you" />
    </Tabs>
  );
}
