import { Platform } from "react-native";
import DeviceInfo from "react-native-device-info";

let cachedVersion = null;

/**
 * Helper to format version string
 */
const formatVersionString = (version, buildNumber) => {
  if (version && buildNumber) {
    return `v ${version} (${buildNumber})`;
  }
  if (version) {
    return `v ${version}`;
  }
  // Platform fallback if native version fails to load
  return Platform.OS === "ios" ? "v 1.5 (1)" : "v 1.0 (1)";
};

/**
 * Get app version with build number dynamically for iOS and Android
 * @returns {Promise<string>} Version string in format "v {version} ({buildNumber})"
 */
export const getAppVersion = async () => {
  // Return cached version if available
  if (cachedVersion) {
    return cachedVersion;
  }

  try {
    const version = await DeviceInfo.getVersion();
    const buildNumber = await DeviceInfo.getBuildNumber();
    if (version) {
      cachedVersion = formatVersionString(version, buildNumber);
      return cachedVersion;
    }
  } catch (error) {
    console.error("Error getting app version asynchronously:", error);
  }

  cachedVersion = formatVersionString(null, null);
  return cachedVersion;
};

/**
 * Get app version synchronously dynamically for iOS and Android
 * Use this for immediate display in useState initial value
 * @returns {string} Version string
 */
export const getAppVersionSync = () => {
  if (cachedVersion) {
    return cachedVersion;
  }

  try {
    const version = DeviceInfo.getVersion();
    const buildNumber = DeviceInfo.getBuildNumber();
    if (version) {
      cachedVersion = formatVersionString(version, buildNumber);
      return cachedVersion;
    }
  } catch (error) {
    // DeviceInfo may fail in some environments
  }

  return formatVersionString(null, null);
};
