import React from 'react';
import { Platform, StatusBar, StyleSheet, View } from 'react-native';
import { appColors } from '../utils/appColors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppCommonDataProvider } from '../navigation/AppCommonDataProvider';
import KeyboardToolbar from './KeyboardToolbar';

const ScreenWrapper = ({ children, statusBarColor }) => {
  const { headerColor } = useAppCommonDataProvider();
  const effectiveStatusBarColor = statusBarColor || headerColor || appColors?.brown;
  const insets = useSafeAreaInsets();
  const topPadding = Platform.OS === 'ios'
    ? (insets.top > 0 ? insets.top : 20)
    : (Platform.OS === 'android' ? StatusBar.currentHeight || insets.top || 24 : 0);

  return (
    <View style={screenWrapperStyles.container}>
      <StatusBar
        backgroundColor={effectiveStatusBarColor}
        barStyle="dark-content"
        translucent={Platform.OS === 'android'}
      />
      <View
        style={{
          backgroundColor: effectiveStatusBarColor,
          height: topPadding,
        }}
      />
      {children}
      <KeyboardToolbar />
    </View>
  );
};

export default ScreenWrapper;

export const screenWrapperStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
