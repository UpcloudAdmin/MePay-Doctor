import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { useAppCommonDataProvider } from '../../navigation/AppCommonDataProvider';
import { appColors } from '../../utils/appColors';

// SVG Camera Icon
const CameraSvg = ({ color = '#FA8C16', size = 22 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20 7H16.83L15 5H9L7.17 7H4C2.9 7 2 7.9 2 9V19C2 20.1 2.9 21 4 21H20C21.1 21 22 20.1 22 19V9C22 7.9 21.1 7 20 7Z"
      fill={color}
      fillOpacity={0.15}
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx="12" cy="14" r="3.5" stroke={color} strokeWidth={1.8} />
  </Svg>
);

// SVG Gallery Icon
const GallerySvg = ({ color = '#1890FF', size = 22 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect
      x="3"
      y="3"
      width="18"
      height="18"
      rx="4"
      fill={color}
      fillOpacity={0.15}
      stroke={color}
      strokeWidth={1.8}
    />
    <Circle cx="8.5" cy="8.5" r="1.5" fill={color} />
    <Path
      d="M21 15L16 10L5 21"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// SVG Chevron Arrow
const ChevronSvg = ({ color = '#888888', size = 16 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 18L15 12L9 6"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// SVG Close Cross Icon
const CloseSvg = ({ color = '#888888', size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M18 6L6 18M6 6L18 18"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export interface ImageSelectorModalProps {
  sheetRef: React.RefObject<any>;
  onCameraPress: () => void;
  onGalleryPress: () => void;
  title?: string;
  subtitle?: string;
}

const ImageSelectorModal: React.FC<ImageSelectorModalProps> = ({
  sheetRef,
  onCameraPress,
  onGalleryPress,
  title = 'Select Profile Photo',
  subtitle = 'Choose an option to update your photo',
}) => {
  const { colorScheme } = useAppCommonDataProvider();
  const isDark = colorScheme === 'dark';

  const textColor = isDark ? appColors.white : '#1A1A1A';
  const subTextColor = isDark ? '#999999' : '#666666';
  const cardBg = isDark ? '#26262A' : '#FAFAFC';
  const cardBorder = isDark ? '#3A3A3E' : '#EDEDF2';
  const modalBg = isDark ? '#1C1C1E' : '#FFFFFF';
  const cancelBg = isDark ? '#2C2C2E' : '#F2F2F7';

  const handleClose = () => {
    sheetRef?.current?.close();
  };

  return (
    <RBSheet
      ref={sheetRef}
      closeOnPressMask={true}
      height={375}
      customStyles={{
        wrapper: {
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
        },
        draggableIcon: {
          backgroundColor: isDark ? '#555555' : '#D1D1D6',
          width: 36,
          height: 5,
          borderRadius: 3,
        },
        container: {
          backgroundColor: modalBg,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          paddingHorizontal: 20,
          paddingBottom: 20,
        },
      }}
    >
      {/* Header with Title and Close Button */}
      <View style={styles.headerContainer}>
        <View style={styles.headerTextCol}>
          <Text style={[styles.title, { color: textColor }]}>{title}</Text>
          <Text style={[styles.subtitle, { color: subTextColor }]}>{subtitle}</Text>
        </View>
        <TouchableOpacity
          onPress={handleClose}
          style={[styles.closeButton, { backgroundColor: isDark ? '#2A2A2E' : '#F2F2F7' }]}
          activeOpacity={0.7}
        >
          <CloseSvg color={subTextColor} />
        </TouchableOpacity>
      </View>

      {/* Options List */}
      <View style={styles.optionsContainer}>
        {/* Camera Option */}
        <TouchableOpacity
          style={[styles.optionCard, { backgroundColor: cardBg, borderColor: cardBorder }]}
          onPress={onCameraPress}
          activeOpacity={0.7}
        >
          <View style={[styles.iconCircle, { backgroundColor: isDark ? '#3A2818' : '#FFF4E6' }]}>
            <CameraSvg color={appColors.orange || '#FF7A00'} />
          </View>
          <View style={styles.textContainer}>
            <Text style={[styles.optionTitle, { color: textColor }]}>Take Photo</Text>
            <Text style={[styles.optionSubtitle, { color: subTextColor }]}>
              Use camera to capture a new picture
            </Text>
          </View>
          <ChevronSvg color={subTextColor} />
        </TouchableOpacity>

        {/* Gallery Option */}
        <TouchableOpacity
          style={[styles.optionCard, { backgroundColor: cardBg, borderColor: cardBorder }]}
          onPress={onGalleryPress}
          activeOpacity={0.7}
        >
          <View style={[styles.iconCircle, { backgroundColor: isDark ? '#192C3D' : '#E6F4FF' }]}>
            <GallerySvg color={appColors.blue || '#007AFF'} />
          </View>
          <View style={styles.textContainer}>
            <Text style={[styles.optionTitle, { color: textColor }]}>Choose from Library</Text>
            <Text style={[styles.optionSubtitle, { color: subTextColor }]}>
              Select an existing photo from gallery
            </Text>
          </View>
          <ChevronSvg color={subTextColor} />
        </TouchableOpacity>

        {/* Cancel Button */}
        <TouchableOpacity
          style={[styles.cancelBtn, { backgroundColor: cancelBg }]}
          onPress={handleClose}
          activeOpacity={0.8}
        >
          <Text style={[styles.cancelText, { color: textColor }]}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </RBSheet>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 18,
  },
  headerTextCol: {
    flex: 1,
    paddingRight: 10,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 3,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionsContainer: {
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    marginLeft: 14,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  optionSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  cancelBtn: {
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
  },
});

export default ImageSelectorModal;
