import { AppStorage } from './mmkvStorage';
import CommonMessage from './CustomMessage';
import { persistor } from '../app/store';

// Logout utility function
export const logoutUser = async () => {
  try {
    // Clear Redux persisted store if available
    if (persistor && typeof persistor.purge === 'function') {
      try {
        await persistor.purge();
        console.log('Redux store cleared');
      } catch (purgeErr) {
        console.warn('Persistor purge error:', purgeErr);
      }
    }

    // Show success message
    CommonMessage('Logged out successfully', 'success');

    // Clear user data from MMKV storage
    // Clearing token fires MMKV listener in AuthInitializer to switch RootNavigator to Auth (Login)
    const logoutSuccess = await AppStorage.logout();
    console.log('logoutSuccess', logoutSuccess);

    if (!logoutSuccess) {
      CommonMessage('Logout failed. Please try again.', 'danger');
    }
  } catch (error) {
    console.error('Logout error:', error);
    CommonMessage('Something went wrong during logout', 'danger');
  }
};

export default logoutUser;
