import { createMMKV } from 'react-native-mmkv';

// Create MMKV instance
const storage = createMMKV();

const key = {
  SAVE_FCM_TOKEN: 'SAVE_FCM_TOKEN',
  TOKEN: 'token',
  SELECTED_CLINIC_ID: 'selectedClinicId',
  APP_THEME: 'app_theme',
  APP_LANGUAGE: 'app_language',
  ADDRESS: 'address',
  INFO: 'info',
  ALL_IMAGES: 'AllImages',
  CLINICAL_DATA_HOLIDAYS: 'ClinicalDataHolidays',
  REQUEST_AGENT_DATA: 'requestAgentData',
};

const deleteStorageKey = (keyName) => {
  if (storage && typeof storage.delete === 'function') {
    storage.delete(keyName);
  } else if (storage && typeof storage.removeItem === 'function') {
    storage.removeItem(keyName);
  } else if (storage && typeof storage.set === 'function') {
    storage.set(keyName, '');
  }
};

const AppStorage = {
  // Save a string value
  async saveKey(keyName, value) {
    try {
      if (value === undefined || value === null) {
        deleteStorageKey(keyName);
      } else {
        storage.set(keyName, value);
      }
    } catch (error) {
      console.error('Error saving to MMKV:', error);
    }
  },

  // Get a string value
  async getKey(keyName) {
    try {
      return storage.getString(keyName);
    } catch (error) {
      console.error('Error getting from MMKV:', error);
      return null;
    }
  },

  // Save an object (JSON)
  async saveObject(keyName, object) {
    try {
      if (object === undefined || object === null) {
        deleteStorageKey(keyName);
      } else {
        storage.set(keyName, JSON.stringify(object));
      }
    } catch (error) {
      console.error('Error saving object to MMKV:', error);
    }
  },

  // Get an object (JSON)
  async getObject(keyName) {
    try {
      const value = storage.getString(keyName);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Error getting object from MMKV:', error);
      return null;
    }
  },

  // Remove a key
  async removeItemKey(keyName) {
    try {
      deleteStorageKey(keyName);
      return true;
    } catch (error) {
      console.error('Error removing from MMKV:', error);
      return false;
    }
  },

  // Clear all data
  async clearItem() {
    try {
      if (storage && typeof storage.clearAll === 'function') {
        storage.clearAll();
      } else if (storage && typeof storage.clear === 'function') {
        storage.clear();
      }
      return true;
    } catch (error) {
      console.error('Error clearing MMKV:', error);
      return false;
    }
  },

  // Get FCM token
  async getFcmToken() {
    try {
      return storage.getString(key.SAVE_FCM_TOKEN);
    } catch (error) {
      console.error('Error getting FCM token from MMKV:', error);
      return null;
    }
  },

  // Save FCM token
  async setFcmToken(token) {
    try {
      if (token === undefined || token === null) {
        deleteStorageKey(key.SAVE_FCM_TOKEN);
      } else {
        storage.set(key.SAVE_FCM_TOKEN, token);
      }
    } catch (error) {
      console.error('Error saving FCM token to MMKV:', error);
    }
  },

  // Remove FCM token
  async removeFcmToken() {
    try {
      deleteStorageKey(key.SAVE_FCM_TOKEN);
      return true;
    } catch (error) {
      console.error('Error removing FCM token from MMKV:', error);
      return false;
    }
  },

  // Convenience methods for common operations
  async setToken(token) {
    await this.saveKey(key.TOKEN, token);
  },

  async getToken() {
    return await this.getKey(key.TOKEN);
  },

  async setSelectedClinicId(clinicId) {
    await this.saveKey(key.SELECTED_CLINIC_ID, clinicId);
  },

  async getSelectedClinicId() {
    return await this.getKey(key.SELECTED_CLINIC_ID);
  },

  async setAppTheme(theme) {
    await this.saveKey(key.APP_THEME, theme);
  },

  async getAppTheme() {
    return await this.getKey(key.APP_THEME);
  },

  async setAppLanguage(language) {
    await this.saveKey(key.APP_LANGUAGE, language);
  },

  async getAppLanguage() {
    return await this.getKey(key.APP_LANGUAGE);
  },

  async setAddress(address) {
    await this.saveKey(key.ADDRESS, address);
  },

  async getAddress() {
    return await this.getKey(key.ADDRESS);
  },

  async setInfo(info) {
    await this.saveObject(key.INFO, info);
  },

  async getInfo() {
    return await this.getObject(key.INFO);
  },

  async setProfileData(data) {
    await this.setInfo(data);
  },

  async getProfileData() {
    return await this.getInfo();
  },

  async setAllImages(images) {
    await this.saveObject(key.ALL_IMAGES, images);
  },

  async getAllImages() {
    return await this.getObject(key.ALL_IMAGES);
  },

  async setClinicalDataHolidays(data) {
    await this.saveObject(key.CLINICAL_DATA_HOLIDAYS, data);
  },

  async getClinicalDataHolidays() {
    return await this.getObject(key.CLINICAL_DATA_HOLIDAYS);
  },

  async setRequestAgentData(data) {
    await this.saveObject(key.REQUEST_AGENT_DATA, data);
  },

  async getRequestAgentData() {
    return await this.getObject(key.REQUEST_AGENT_DATA);
  },

  // Logout function - clears all user data
  async logout() {
    try {
      // Remove all user-related data
      await this.removeItemKey(key.TOKEN);
      await this.removeItemKey(key.SELECTED_CLINIC_ID);
      await this.removeItemKey(key.INFO);
      await this.removeItemKey(key.ADDRESS);
      await this.removeItemKey(key.ALL_IMAGES);
      await this.removeItemKey(key.CLINICAL_DATA_HOLIDAYS);
      // Face ID login belongs to the logged-in user
      await this.removeItemKey('biometricLoginEnabled');

      // Note: We keep FCM token, theme, and language preferences
      // as they are not user-specific and improve UX

      console.log('User logged out successfully - all user data cleared');
      return true;
    } catch (error) {
      console.error('Error during logout:', error);
      return false;
    }
  },
};

export { AppStorage, key, storage };
