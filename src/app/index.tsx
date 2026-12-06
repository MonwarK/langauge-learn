import { useAuth } from "@clerk/expo";
import { Redirect } from "expo-router";

import { routes } from "@/constants/routes";
import { useLanguageStore } from "@/store/languageStore";

// App entry:
// - signed out → onboarding
// - signed in, no language yet → choose a language
// - signed in with a language → home (Learn tab)
// The root layout waits for Clerk and the saved language, so both are known here.
export default function Index() {
  const { isSignedIn } = useAuth();
  const selectedLanguageId = useLanguageStore(
    (state) => state.selectedLanguageId,
  );

  if (!isSignedIn) return <Redirect href="/onboarding" />;
  if (!selectedLanguageId) return <Redirect href="/choose-language" />;
  return <Redirect href={routes.learn} />;
}
