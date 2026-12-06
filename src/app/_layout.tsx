import "../../global.css";

import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/inter";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

// Keep the splash screen visible while fonts load.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  const isReady = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (fontError) console.warn("Failed to load fonts:", fontError);
    if (isReady) SplashScreen.hideAsync();
  }, [isReady, fontError]);

  // Never block the app forever: render even if fonts failed to load.
  if (!isReady) return null;

  return <Stack screenOptions={{ headerShown: false }} />;
}
