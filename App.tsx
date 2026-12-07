import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { Platform, StatusBar, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import FlashMessage from 'react-native-flash-message';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

// ─── New architecture imports ──────────────────────────────
import { store, persistor } from './src/app/store';
import { RootNavigator } from './src/navigation';
import { AppCommonDataProvider, useAppCommonDataProvider } from './src/navigation/AppCommonDataProvider';
import { AppProvider } from './src/providers/AppProvider';
import NotificationService from './src/services/firebase/notifications';
import FCMTokenHelper from './src/utils/fcmTokenHelper';
import GlobalAlertModal from './src/components/GlobalAlertModal';
import GlobalLoader from './src/components/customLoader/GlobalLoader';
import { checkForAppUpdate } from './src/utils/appUpdateHelper';

// Navigation + status bar follow the theme chosen inside the app (Light / Night / Dark),
// so screens without their own background never flash white in dark mode.
function ThemedNavigation() {
  const { colorScheme } = useAppCommonDataProvider();
  const isDark = colorScheme === 'dark' || colorScheme === 'justDark';
  const isJustDark = colorScheme === 'justDark';

  const navTheme = React.useMemo(() => {
    if (!isDark) return DefaultTheme;
    const bg = isJustDark ? '#000000' : '#1A1A1A';
    const card = isJustDark ? '#121212' : '#2C2C2C';
    return {
      ...DarkTheme,
      colors: { ...DarkTheme.colors, background: bg, card, border: card },
    };
  }, [isDark, isJustDark]);

  return (
    <>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={isDark ? '#000' : '#fff'}
      />
      <NavigationContainer theme={navTheme}>
        <RootNavigator />
      </NavigationContainer>
    </>
  );
}

function App() {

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

    // Auto update: look for a newer store version shortly after launch.
    // Silent: only prompts when an update exists. Skipped in debug builds.
    const updateTimer = __DEV__
      ? null
      : setTimeout(() => { checkForAppUpdate({ silent: true }); }, 3000);

    return () => {
      if (updateTimer) clearTimeout(updateTimer);
      NotificationService.cleanup();
    };
  }, []);

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <AppProvider>
          <GestureHandlerRootView style={styles.container}>
            <SafeAreaProvider>
              <AppCommonDataProvider>
                <ThemedNavigation />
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
