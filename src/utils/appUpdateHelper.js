import SpInAppUpdates, { IAUUpdateKind } from 'sp-react-native-in-app-updates';
import { Platform, Linking, Alert } from 'react-native';

const IS_DEBUG = true; // Set to true ONLY for UI/Simulator testing to force-show the banner. Set to false for production checks.

const inAppUpdates = new SpInAppUpdates(IS_DEBUG);

let updateAvailable = false;
const listeners = new Set();

/**
 * Subscribe to update availability changes.
 */
export const subscribeToUpdate = (listener) => {
  listeners.add(listener);
  // Call listener with current state immediately
  listener(updateAvailable);
  return () => {
    listeners.delete(listener);
  };
};

/**
 * Manually trigger the Play Store / App Store update prompt.
 */
export const triggerUpdateFlow = async () => {
  try {
    if (Platform.OS === 'ios') {
      const url = 'itms-apps://itunes.apple.com/app/id6744390328';
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        // Fallback to web link if itms-apps is not supported (e.g. simulator without App Store)
        await Linking.openURL('https://apps.apple.com/app/id6744390328');
      }
    } else {
      const updateOptions = {
        updateType: IAUUpdateKind.IMMEDIATE,
      };
      await inAppUpdates.startUpdate(updateOptions);
    }
  } catch (error) {
    console.warn('[UpdateService] Failed to trigger update:', error);
  }
};

/**
 * Checks if the application needs an update based on Play Store / App Store versions.
 * If yes, it updates the state and notifies all subscribers.
 */
export const checkForUpdates = async () => {
  try {
    const result = await inAppUpdates.checkNeedsUpdate();
    // For debugging/simulation, if isDebug is true, we force shouldUpdate to true.
    const shouldUpdate = result.shouldUpdate || IS_DEBUG;

    if (shouldUpdate !== updateAvailable) {
      updateAvailable = shouldUpdate;
      listeners.forEach((listener) => listener(updateAvailable));
    }
  } catch (error) {
    console.warn('[UpdateService] Update check failed:', error);
    // In debug mode, fall back to true to let user test UI
    if (IS_DEBUG && !updateAvailable) {
      updateAvailable = true;
      listeners.forEach((listener) => listener(true));
    }
  }
};

/**
 * Check the store and, if a newer version exists, open the update flow.
 * silent: true  -> say nothing when already up to date (used on app launch).
 * silent: false -> tell the user they're up to date / that the check failed (manual "Update" button).
 */
export const checkForAppUpdate = async ({ silent = false } = {}) => {
  try {
    const result = await inAppUpdates.checkNeedsUpdate();
    const shouldUpdate = result.shouldUpdate || IS_DEBUG;

    if (shouldUpdate !== updateAvailable) {
      updateAvailable = shouldUpdate;
      listeners.forEach((listener) => listener(updateAvailable));
    }

    if (shouldUpdate) {
      await triggerUpdateFlow();
    } else if (!silent) {
      Alert.alert('Up to date', 'You are using the latest version of the app.');
    }
  } catch (error) {
    console.warn('[UpdateService] Update check failed:', error);
    if (!silent) {
      Alert.alert('Update check failed', 'Please try again later.');
    }
  }
};
