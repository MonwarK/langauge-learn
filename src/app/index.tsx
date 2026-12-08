import { useAuth } from "@clerk/expo";
import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";

import { colors } from "@/constants/colors";
import { routes } from "@/constants/routes";
import { useProfileStore } from "@/store/profileStore";

// App entry:
// - signed out → onboarding
// - signed in, no username yet (Google sign-ups) → choose a username
// - signed in, no language yet → choose a language
// - signed in with a language → home (Learn tab)
// Right after signing in, the Supabase profile is still loading, so we wait.
export default function Index() {
  const { isSignedIn } = useAuth();
  const profile = useProfileStore((state) => state.profile);
  const profileLoaded = useProfileStore((state) => state.isLoaded);
  const needsUsername = useProfileStore((state) => state.needsUsername);

  if (!isSignedIn) return <Redirect href="/onboarding" />;

  if (!profileLoaded) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (needsUsername) return <Redirect href="/choose-username" />;
  if (!profile?.current_language_id) return <Redirect href="/choose-language" />;
  return <Redirect href={routes.learn} />;
}
