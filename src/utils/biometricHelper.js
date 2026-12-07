/**
 * Face ID / Touch ID / fingerprint login.
 * The on/off choice is kept on the device (MMKV) and cleared on logout.
 */
import ReactNativeBiometrics, { BiometryTypes } from 'react-native-biometrics';
import { storage } from './mmkvStorage';

export const BIOMETRIC_ENABLED_KEY = 'biometricLoginEnabled';

// allowDeviceCredentials: on Android the phone PIN / pattern can stand in for biometrics
const rnBiometrics = new ReactNativeBiometrics({ allowDeviceCredentials: true });

export const isBiometricEnabled = () => {
  try {
    return storage.getBoolean(BIOMETRIC_ENABLED_KEY) === true;
  } catch (e) {
    return false;
  }
};

export const setBiometricEnabled = (enabled) => {
  try {
    storage.set(BIOMETRIC_ENABLED_KEY, Boolean(enabled));
  } catch (e) {
    console.log('Could not save biometric setting:', e);
  }
};

// { available, biometryType, label }
export const getBiometricStatus = async () => {
  try {
    const { available, biometryType } = await rnBiometrics.isSensorAvailable();
    let label = 'Biometric';
    if (biometryType === BiometryTypes.FaceID) label = 'Face ID';
    else if (biometryType === BiometryTypes.TouchID) label = 'Touch ID';
    else if (biometryType === BiometryTypes.Biometrics) label = 'Fingerprint / Face';
    return { available: Boolean(available), biometryType, label };
  } catch (e) {
    console.log('Biometric sensor check failed:', e);
    return { available: false, biometryType: null, label: 'Biometric' };
  }
};

// true when the user passed the Face ID / fingerprint check
export const authenticateWithBiometrics = async (promptMessage = 'Unlock MePay Doctor') => {
  try {
    const { success } = await rnBiometrics.simplePrompt({
      promptMessage,
      cancelButtonText: 'Cancel',
    });
    return Boolean(success);
  } catch (e) {
    console.log('Biometric prompt failed:', e);
    return false;
  }
};
