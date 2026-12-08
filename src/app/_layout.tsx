import "../../global.css";

import { ClerkProvider, useAuth, useUser } from "@clerk/expo";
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

import { useFriendsStore } from "@/store/friendsStore";
import { useLeaderboardStore } from "@/store/leaderboardStore";
import { useLearnStore } from "@/store/learnStore";
import { useProfileStore } from "@/store/profileStore";

const clerkKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

if (!clerkKey) {
  throw new Error("Add EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY to your .env file");
}

const publishableKey: string = clerkKey;

// Keep the splash screen visible while fonts, the Clerk session
// and the language list load.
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
  const { user } = useUser();
  const languagesLoaded = useLearnStore((state) => state.languagesLoaded);
  const loadLanguages = useLearnStore((state) => state.loadLanguages);
  const clearLearningPath = useLearnStore((state) => state.clearLearningPath);
  const loadProfile = useProfileStore((state) => state.loadProfile);
  const clearProfile = useProfileStore((state) => state.clearProfile);
  const needsUsername = useProfileStore((state) => state.needsUsername);
  const clearFriends = useFriendsStore((state) => state.clearFriends);
  const clearLeaderboard = useLeaderboardStore(
    (state) => state.clearLeaderboard,
  );
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  // Never block the app forever: continue even if fonts failed to load.
  const fontsReady = fontsLoaded || fontError !== null;
  const isReady = fontsReady && isLoaded && languagesLoaded;

  useEffect(() => {
    loadLanguages();
  }, [loadLanguages]);

  // Signed in: load (or create) the Supabase profile. Signed out: forget it.
  useEffect(() => {
    if (user) {
      loadProfile(user);
    } else {
      clearProfile();
      clearLearningPath();
      clearFriends();
      clearLeaderboard();
    }
  }, [
    user,
    loadProfile,
    clearProfile,
    clearLearningPath,
    clearFriends,
    clearLeaderboard,
  ]);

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

      {/* Users without a username (e.g. Google sign-ups) pick one first */}
      <Stack.Protected guard={!!isSignedIn && needsUsername}>
        <Stack.Screen name="choose-username" />
      </Stack.Protected>

      {/* Only signed-in users with a username can open these */}
      <Stack.Protected guard={!!isSignedIn && !needsUsername}>
        <Stack.Screen name="choose-language" />
        <Stack.Screen name="(tabs)" />
        {/* Outside the tabs, so the lesson is full screen (no tab bar) */}
        <Stack.Screen name="lesson/[id]" />
        <Stack.Screen name="add-friends" />
      </Stack.Protected>
    </Stack>
  );
}
