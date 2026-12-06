import { Stack } from "expo-router";

// Stack inside the Learn tab, so the module screens keep the bottom tab bar.
export default function LearnLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
