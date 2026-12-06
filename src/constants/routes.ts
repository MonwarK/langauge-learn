import type { Href } from "expo-router";

// Links to nested index routes (app/(tabs)/learn/index.tsx, .../modules/index.tsx).
// On Windows, Expo's typed-routes generator types these as "/learn/index"
// instead of "/learn", so we cast them once here. They work fine at runtime.
export const routes = {
  learn: "/learn" as Href,
  allModules: "/learn/modules" as Href,
};
