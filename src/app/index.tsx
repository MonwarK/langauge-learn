import { useAuth } from "@clerk/expo";
import { Redirect } from "expo-router";

// App entry: signed-in users pick a language, everyone else sees onboarding.
// The root layout waits for Clerk to load, so isSignedIn is known here.
export default function Index() {
  const { isSignedIn } = useAuth();

  return <Redirect href={isSignedIn ? "/choose-language" : "/onboarding"} />;
}
