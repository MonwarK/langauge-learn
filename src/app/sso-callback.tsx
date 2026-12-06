import { Redirect } from "expo-router";

// Google sign-in returns to the app at lingolearn://sso-callback.
// Clerk handles the result, so just send the user to the entry route.
export default function SSOCallback() {
  return <Redirect href="/" />;
}
