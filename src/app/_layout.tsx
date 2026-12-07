import "../../global.css";

import { ClerkProvider, useAuth } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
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

import { useLanguageStore } from "@/store/languageStore";

const clerkKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

if (!clerkKey) {
  throw new Error("Add EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY to your .env file");
}

const publishableKey: string = clerkKey;

// Keep the splash screen visible while fonts, the Clerk session
// and the saved language load.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <RootNavigator />
    </ClerkProvider>
  );
}

function RootNavigator() {
  const { isLoaded, isSignedIn } = useAuth();
  const languageLoaded = useLanguageStore((state) => state.hasHydrated);
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  // Never block the app forever: continue even if fonts failed to load.
  const fontsReady = fontsLoaded || fontError !== null;
  const isReady = fontsReady && isLoaded && languageLoaded;

  useEffect(() => {
    if (fontError) console.warn("Failed to load fonts:", fontError);
    if (isReady) SplashScreen.hideAsync();
  }, [isReady, fontError]);

  if (!isReady) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />

      {/* Only signed-out users can open the auth screens */}
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      {/* Only signed-in users can open these screens */}
      <Stack.Protected guard={!!isSignedIn}>
        <Stack.Screen name="choose-language" />
        <Stack.Screen name="(tabs)" />
        {/* Outside the tabs, so the lesson is full screen (no tab bar) */}
        <Stack.Screen name="lesson/[id]" />
      </Stack.Protected>
    </Stack>
  );
}
