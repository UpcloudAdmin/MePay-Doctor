import { Dimensions, Platform, StatusBar } from 'react-native';

const { width, height } = Dimensions.get('window');
const guidelineBaseWidth = 375;
const guidelineBaseHeight = 812;

// Get status bar height safely for Android
const getStatusBarHeight = () => {
  if (Platform.OS === 'ios') {
    return 44; // Standard iOS status bar height
  }
  // For Android, use a safe default when StatusBar.currentHeight is null
  return StatusBar.currentHeight || 24; // Default Android status bar height
};

const statusBarHeight = getStatusBarHeight();

const scale = (size: number) => {
  const scaleFactor = width / guidelineBaseWidth;
  // Limit scaling to prevent extreme values on very small or large screens
  const limitedScaleFactor = Math.max(0.8, Math.min(1.4, scaleFactor));
  return limitedScaleFactor * size;
};

const verticalScale = (size: number) => {
  const scaleFactor = height / guidelineBaseHeight;
  // Limit scaling to prevent extreme values on very small or large screens
  const limitedScaleFactor = Math.max(0.8, Math.min(1.4, scaleFactor));
  return limitedScaleFactor * size;
};
const moderateScale = (size: number, factor = 0.5) =>
  size + (scale(size) - size) * factor;
const moderateScaleVertical = (size: number, factor = 0.5) =>
  size + (verticalScale(size) - size) * factor;

const textScale = (size: number) => {
  if (!size || isNaN(size)) return 14;
  const screenWidth = Dimensions.get('window').width || 375;
  const scaleFactor = Math.max(0.85, Math.min(1.3, screenWidth / guidelineBaseWidth));
  return Math.round(size * scaleFactor);
};

// Android-specific responsive helper
const androidScale = (size: number) => {
  if (Platform.OS !== 'android') return size;

  const screenData = Dimensions.get('screen');
  const windowData = Dimensions.get('window');

  // Account for Android's various screen densities and sizes
  const density = screenData.scale || 1;
  const fontScale = screenData.fontScale || 1;

  // Base scaling factor
  let scaleFactor = windowData.width / guidelineBaseWidth;

  // Adjust for high-density screens
  if (density > 2.5) {
    scaleFactor *= 0.9; // Slightly reduce scaling on very high density screens
  } else if (density < 1.5) {
    scaleFactor *= 1.1; // Slightly increase scaling on low density screens
  }

  // Account for user's font size preference
  scaleFactor *= fontScale;

  // Limit scaling to prevent extreme values
  scaleFactor = Math.max(0.7, Math.min(1.5, scaleFactor));

  return Math.round(scaleFactor * size);
};
export {
  scale,
  verticalScale,
  textScale,
  moderateScale,
  moderateScaleVertical,
  androidScale,
  width,
  height,
  statusBarHeight,
};
