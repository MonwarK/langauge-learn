import { router } from "expo-router";
import { Text, View } from "react-native";

import { Button } from "@/components/Button";

export default function Index() {
  return (
    <View className="flex-1 justify-center gap-6 bg-canvas px-6">
      <Text className="text-center font-inter-bold text-2xl text-ink">
        Lingo Learn
      </Text>
      <Button title="Open design system" onPress={() => router.push("/design")} />
    </View>
  );
}
