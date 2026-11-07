import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { Platform, StatusBar, StyleSheet, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import FlashMessage from 'react-native-flash-message';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

// ─── New architecture imports ──────────────────────────────
import { store, persistor } from './src/app/store';
import { RootNavigator } from './src/navigation';
import { AppCommonDataProvider } from './src/navigation/AppCommonDataProvider';
import { AppProvider } from './src/providers/AppProvider';
import NotificationService from './src/services/firebase/notifications';
import FCMTokenHelper from './src/utils/fcmTokenHelper';
import GlobalAlertModal from './src/components/GlobalAlertModal';
import GlobalLoader from './src/components/customLoader/GlobalLoader';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log('Initializing app services... Platform:', Platform.OS);

        await NotificationService.initialize();
        console.log('Notification service initialized successfully');

        const fcmToken = await FCMTokenHelper.initializeFCMToken();

        if (Platform.OS === 'ios') {
          if (fcmToken) {
            console.log('✅ iOS FCM token initialized, length:', fcmToken.length);
          } else {
            console.log('❌ iOS FCM token initialization failed');
            const debugInfo = await FCMTokenHelper.debugFCMTokenStatus();
            console.log('iOS Debug Info:', debugInfo);
          }
        } else {
          console.log('FCM token initialized successfully');
        }
      } catch (error) {
        console.log('Error initializing app services:', error);
        if (Platform.OS === 'ios') {
          console.log('iOS-specific error:', (error as Error).message);
        }
      }
    };

    initializeApp();
    return () => { NotificationService.cleanup(); };
  }, []);

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <AppProvider>
          <GestureHandlerRootView style={styles.container}>
            <SafeAreaProvider>
              <AppCommonDataProvider>
                <StatusBar
                  barStyle={isDarkMode ? 'light-content' : 'dark-content'}
                  backgroundColor={isDarkMode ? '#000' : '#fff'}
                />
                <NavigationContainer>
                  <RootNavigator />
                </NavigationContainer>
                <GlobalAlertModal />
                <GlobalLoader />
                <Toast />
                <FlashMessage position="center" floating={true} />
              </AppCommonDataProvider>
            </SafeAreaProvider>
          </GestureHandlerRootView>
        </AppProvider>
      </PersistGate>
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});

export default App;
