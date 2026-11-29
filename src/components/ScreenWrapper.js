import React from 'react';
import { Platform, StatusBar, StyleSheet, View } from 'react-native';
import { appColors } from '../utils/appColors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppCommonDataProvider } from '../navigation/AppCommonDataProvider';
import KeyboardToolbar from './KeyboardToolbar';

const ScreenWrapper = ({ children, statusBarColor, barStyle }) => {
  const { headerColor } = useAppCommonDataProvider();
  const effectiveStatusBarColor = statusBarColor || headerColor || appColors?.brown;
  const insets = useSafeAreaInsets();
  const topPadding = Platform.OS === 'ios'
    ? (insets.top > 0 ? insets.top : 20)
    : Math.max(insets.top || 0, StatusBar.currentHeight || 0, 36);

  const isLightColor = (color) => {
    if (!color) return false;
    const c = String(color).toLowerCase().trim();
    return c === '#ffffff' || c === '#fff' || c === 'white' || c.startsWith('#f');
  };

  const effectiveBarStyle = barStyle || (isLightColor(effectiveStatusBarColor) ? 'dark-content' : 'light-content');

  return (
    <View style={screenWrapperStyles.container}>
      <StatusBar
        backgroundColor={effectiveStatusBarColor}
        barStyle={effectiveBarStyle}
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
