import { useAuth } from "@clerk/expo";
import { StatusBar } from "expo-status-bar";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { colors } from "@/constants/colors";

// Profile tab. For now it only lets the user sign out.
export default function You() {
  const { signOut } = useAuth();

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      edges={["top"]}
    >
      <StatusBar style="dark" />
      <View className="flex-1 px-6 pt-2">
        <Text className="font-inter-bold text-[30px] tracking-tight text-ink">
          You
        </Text>
        <View className="mt-auto pb-6">
          {/* The Stack.Protected guard sends signed-out users back to onboarding. */}
          <Button title="Sign out" variant="secondary" onPress={() => signOut()} />
        </View>
      </View>
    </SafeAreaView>
  );
}
