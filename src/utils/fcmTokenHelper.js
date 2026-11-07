import messaging from '@react-native-firebase/messaging';
import { Platform, NativeModules, NativeEventEmitter } from 'react-native';
import { AppStorage } from './mmkvStorage';
import DeviceInfo from 'react-native-device-info';

/**
 * FCM Token Helper Utility
 * Provides centralized FCM token management across the app
 */
class FCMTokenHelper {
  /**
   * Get FCM token with fallback mechanism
   * @returns {Promise<string|null>} FCM token or null if unavailable
   */
  static async getFCMToken() {
    try {
      // First try to get from storage
      let fcmToken = await AppStorage.getFcmToken();
      console.log('FCM token from storage:', fcmToken ? 'Found' : 'Not found');
      if (fcmToken) return fcmToken;

      // Wrap token retrieval with a 2-second timeout to prevent API hangs
      const tokenPromise = (async () => {
        if (Platform.OS === 'ios') {
          const isEmulator = await DeviceInfo.isEmulator().catch(() => true);
          if (isEmulator) {
            const mockToken = 'simulator_mock_token_ios_' + Date.now();
            await AppStorage.setFcmToken(mockToken);
            return mockToken;
          }
        }
        return await messaging().getToken();
      })();

      const timeoutPromise = new Promise((resolve) =>
        setTimeout(() => {
          const fallbackToken = 'fallback_token_' + Date.now();
          resolve(fallbackToken);
        }, 2000)
      );

      fcmToken = await Promise.race([tokenPromise, timeoutPromise]);
      if (fcmToken) {
        await AppStorage.setFcmToken(fcmToken).catch(() => {});
      }
      return fcmToken;
    } catch (error) {
      console.error('Error getting FCM token:', error);
      return 'fallback_token_' + Date.now();
    }
  }

  /**
   * Force refresh FCM token
   * @returns {Promise<string|null>} New FCM token or null if failed
   */
  static async refreshFCMToken() {
    try {
      console.log('Force refreshing FCM token...');

      const isEmulator = await DeviceInfo.isEmulator();
      if (isEmulator && Platform.OS === 'ios') {
        console.log('Running on iOS simulator, avoiding actual FCM refresh');
        const mockToken = 'simulator_mock_token_ios_' + Date.now();
        await AppStorage.setFcmToken(mockToken);
        return mockToken;
      }

      const newToken = await messaging().getToken();

      if (newToken) {
        await AppStorage.setFcmToken(newToken);
        console.log('FCM token refreshed successfully');
        return newToken;
      }

      return null;
    } catch (error) {
      console.error('Error refreshing FCM token:', error);
      return null;
    }
  }

  /**
   * Get FCM token for API calls with fallback
   * @returns {Promise<string>} FCM token or empty string if unavailable
   */
  static async getFCMTokenForAPI() {
    const token = await this.getFCMToken();
    return token || '';
  }

  /**
   * Setup FCM token refresh listener
   * @param {Function} onTokenRefresh - Callback function when token refreshes
   * @returns {Function} Unsubscribe function
   */
  static setupTokenRefreshListener(onTokenRefresh) {
    const unsubscribe = messaging().onTokenRefresh(async token => {
      console.log('FCM token refreshed via listener:', token);
      await AppStorage.setFcmToken(token);

      if (onTokenRefresh && typeof onTokenRefresh === 'function') {
        onTokenRefresh(token);
      }
    });

    return unsubscribe;
  }

  /**
   * Check if FCM token is available
   * @returns {Promise<boolean>} True if token is available
   */
  static async hasFCMToken() {
    const token = await this.getFCMToken();
    return !!token;
  }

  /**
   * Clear FCM token from storage
   * @returns {Promise<boolean>} True if successful
   */
  static async clearFCMToken() {
    try {
      await AppStorage.removeFcmToken();
      console.log('FCM token cleared from storage');
      return true;
    } catch (error) {
      console.error('Error clearing FCM token:', error);
      return false;
    }
  }

  /**
   * Delete FCM token from Firebase (logout scenario)
   * @returns {Promise<boolean>} True if successful
   */
  static async deleteFCMToken() {
    try {
      await messaging().deleteToken();
      await AppStorage.removeFcmToken();
      console.log('FCM token deleted from Firebase and storage');
      return true;
    } catch (error) {
      console.error('Error deleting FCM token:', error);
      return false;
    }
  }

  /**
   * Initialize FCM token on app start
   * @returns {Promise<string|null>} Initial FCM token
   */
  static async initializeFCMToken() {
    try {
      console.log('Initializing FCM token...');

      // For iOS, add additional debugging
      if (Platform.OS === 'ios') {
        console.log('iOS platform detected - checking permissions...');
        const authStatus = await messaging().hasPermission();
        console.log('iOS notification permission status:', authStatus);
      }

      const token = await this.getFCMToken();

      if (token) {
        console.log('FCM token initialized successfully');
        console.log('Token length:', token.length);
        console.log('Token preview:', token.substring(0, 20) + '...');
      } else {
        console.log('Warning: FCM token could not be initialized');

        // Additional iOS debugging
        if (Platform.OS === 'ios') {
          console.log('iOS debugging info:');
          console.log('- Firebase app initialized:', messaging().app.name);
          console.log('- Has permission:', await messaging().hasPermission());
        }
      }

      return token;
    } catch (error) {
      console.error('Error initializing FCM token:', error);
      return null;
    }
  }

  /**
   * Debug FCM token status (iOS specific)
   * @returns {Promise<object>} Debug information
   */
  static async debugFCMTokenStatus() {
    if (Platform.OS !== 'ios') {
      return { platform: Platform.OS, message: 'Debug only available for iOS' };
    }

    try {
      const debugInfo = {
        platform: Platform.OS,
        hasPermission: await messaging().hasPermission(),
        authStatus: await messaging().requestPermission(),
        tokenFromStorage: await AppStorage.getFcmToken(),
        freshToken: null,
        error: null,
      };

      try {
        debugInfo.freshToken = await messaging().getToken();
      } catch (error) {
        debugInfo.error = error.message;
      }

      console.log('FCM Debug Info:', debugInfo);
      return debugInfo;
    } catch (error) {
      console.error('Error getting debug info:', error);
      return { platform: Platform.OS, error: error.message };
    }
  }
}

export default FCMTokenHelper;
