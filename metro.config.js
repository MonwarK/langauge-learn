const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");
const { withNativewind } = require("nativewind/metro");

/** @type {import('expo/metro-config').MetroConfig} */
const config = withNativewind(getDefaultConfig(__dirname));

// NativeWind redirects every `react-native` import to its own proxy module,
// but that proxy does not re-export `AssetRegistry` (added in RN 0.88).
// expo-asset needs it to load fonts and images, so let expo-asset import
// the real `react-native` module.
const nativewindResolveRequest = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  const isFromExpoAsset = context.originModulePath.includes(
    `${path.sep}expo-asset${path.sep}`,
  );

  if (moduleName === "react-native" && isFromExpoAsset) {
    return context.resolveRequest(context, moduleName, platform);
  }

  return nativewindResolveRequest(context, moduleName, platform);
};

module.exports = config;
