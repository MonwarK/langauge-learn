import { Redirect } from "expo-router";

// App entry: send new users to onboarding.
// Later this will check Clerk auth and route signed-in users to the tabs.
export default function Index() {
  return <Redirect href="/onboarding" />;
}
