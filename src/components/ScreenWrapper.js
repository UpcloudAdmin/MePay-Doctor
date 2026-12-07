import React, { useContext, useEffect, useState } from 'react';
import { NavigationContext } from '@react-navigation/native';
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

  // Only the screen that is actually visible should control the status bar.
  // Otherwise whichever screen mounted last (e.g. a hidden tab) wins and the
  // icons end up dark on a dark header, or light on a white one.
  const navigation = useContext(NavigationContext);
  const [isFocused, setIsFocused] = useState(() => (navigation ? navigation.isFocused() : true));
  useEffect(() => {
    if (!navigation) return undefined;
    setIsFocused(navigation.isFocused());
    const unsubFocus = navigation.addListener('focus', () => setIsFocused(true));
    const unsubBlur = navigation.addListener('blur', () => setIsFocused(false));
    return () => {
      unsubFocus();
      unsubBlur();
    };
  }, [navigation]);

  // Pick dark or light status-bar icons from the actual brightness of the colour.
  const isLightColor = (color) => {
    if (!color) return false;
    let c = String(color).toLowerCase().trim();
    if (c === 'white') return true;
    if (c === 'black') return false;
    if (!c.startsWith('#')) return false;
    c = c.slice(1);
    if (c.length === 3) c = c.split('').map((ch) => ch + ch).join('');
    if (c.length < 6) return false;
    const r = parseInt(c.slice(0, 2), 16);
    const g = parseInt(c.slice(2, 4), 16);
    const b = parseInt(c.slice(4, 6), 16);
    if ([r, g, b].some(Number.isNaN)) return false;
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
  };

  const effectiveBarStyle = barStyle || (isLightColor(effectiveStatusBarColor) ? 'dark-content' : 'light-content');

  return (
    <View style={screenWrapperStyles.container}>
      {isFocused && (
        <StatusBar
          backgroundColor={effectiveStatusBarColor}
          barStyle={effectiveBarStyle}
          translucent={Platform.OS === 'android'}
        />
      )}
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
