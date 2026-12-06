import { isClerkAPIResponseError, useSSO } from "@clerk/expo";
import { useState } from "react";

// "Continue with Google" for both sign up and sign in.
// Clerk opens Google in a browser and signs the user in (or creates the
// account if it's new). Works in Expo Go, no development build needed.
export function useGoogleAuth() {
  const { startSSOFlow } = useSSO();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const continueWithGoogle = async () => {
    setIsLoading(true);
    setError("");

    try {
      const { createdSessionId, setActive, signUp } = await startSSOFlow({
        strategy: "oauth_google",
      });

      if (createdSessionId && setActive) {
        // Activates the session; the root layout then redirects into the app.
        await setActive({ session: createdSessionId });
      } else if (signUp?.status === "missing_requirements") {
        setError("We need a few more details to create your account.");
      }
      // No session and nothing missing = the user closed the browser.
    } catch (err) {
      setError(
        isClerkAPIResponseError(err)
          ? (err.errors[0]?.longMessage ?? err.errors[0]?.message ?? "")
          : "Google sign in failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return { continueWithGoogle, isLoading, error };
}
