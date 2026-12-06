import { StatusBar } from "expo-status-bar";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "@/constants/colors";

// Placeholder until the friends feature is built.
export default function Friends() {
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      edges={["top"]}
    >
      <StatusBar style="dark" />
      <View className="flex-1 px-6 pt-2">
        <Text className="font-inter-bold text-[30px] tracking-tight text-ink">
          Friends
        </Text>
        <Text className="mt-3 font-inter text-[15px] text-muted">
          Coming soon.
        </Text>
      </View>
    </SafeAreaView>
  );
}
