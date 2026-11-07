import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Dimensions,
  Modal,
  StatusBar,
  Platform,
  StyleProp,
  ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export interface ShimmerItemProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Single Shimmer Skeleton Block with continuous linear gradient animation
 */
export const ShimmerItem: React.FC<ShimmerItemProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 8,
  style,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [animatedValue]);

  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-SCREEN_WIDTH, SCREEN_WIDTH],
  });

  return (
    <View
      style={[
        styles.skeletonBox,
        { width: width as any, height, borderRadius },
        style,
      ]}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [{ translateX }],
          },
        ]}
      >
        <LinearGradient
          colors={[
            '#E0E0E000',
            '#FFFFFFB3',
            '#E0E0E000',
          ]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
};

export type ShimmerType = 'default' | 'home' | 'calendar' | 'profile' | 'list' | 'form';

export interface ShimmerLoaderProps {
  visible?: boolean;
  message?: string;
  isModal?: boolean;
  type?: ShimmerType;
  children?: React.ReactNode;
}

// ─── Individual Page Skeleton UI Renderers ─────────────────

const HomeSkeleton = () => (
  <View style={styles.sectionContainer}>
    {/* Doctor Profile Header */}
    <View style={styles.rowCenterBetween}>
      <View style={styles.rowCenter}>
        <ShimmerItem width={50} height={50} borderRadius={25} />
        <View style={styles.marginLeft12}>
          <ShimmerItem width={140} height={16} borderRadius={6} />
          <ShimmerItem width={90} height={12} borderRadius={4} style={styles.marginTop6} />
        </View>
      </View>
      <ShimmerItem width={36} height={36} borderRadius={18} />
    </View>

    {/* Count Cards Row */}
    <View style={[styles.rowCenterBetween, styles.marginTop20]}>
      <ShimmerItem width="48%" height={90} borderRadius={14} />
      <ShimmerItem width="48%" height={90} borderRadius={14} />
    </View>

    {/* Section Title */}
    <ShimmerItem width={160} height={18} borderRadius={6} style={styles.marginTop24} />

    {/* Appointment Cards */}
    {[1, 2, 3].map(key => (
      <View key={key} style={styles.cardBox}>
        <View style={styles.rowCenterBetween}>
          <ShimmerItem width={40} height={40} borderRadius={20} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <ShimmerItem width="70%" height={14} borderRadius={4} />
            <ShimmerItem width="40%" height={12} borderRadius={4} style={styles.marginTop6} />
          </View>
          <ShimmerItem width={60} height={24} borderRadius={12} />
        </View>
      </View>
    ))}
  </View>
);

const CalendarSkeleton = () => (
  <View style={styles.sectionContainer}>
    {/* Calendar Header */}
    <View style={styles.rowCenterBetween}>
      <ShimmerItem width={120} height={20} borderRadius={6} />
      <ShimmerItem width={80} height={32} borderRadius={16} />
    </View>

    {/* 7-Day Pills Row */}
    <View style={[styles.rowCenterBetween, styles.marginTop20]}>
      {[1, 2, 3, 4, 5, 6, 7].map(key => (
        <ShimmerItem key={key} width={42} height={60} borderRadius={12} />
      ))}
    </View>

    {/* Slot Sections */}
    <ShimmerItem width={140} height={16} borderRadius={6} style={styles.marginTop24} />
    <View style={[styles.wrapRow, styles.marginTop12]}>
      {[1, 2, 3, 4, 5, 6].map(key => (
        <ShimmerItem key={key} width="31%" height={40} borderRadius={10} style={{ marginBottom: 10 }} />
      ))}
    </View>

    <ShimmerItem width={140} height={16} borderRadius={6} style={styles.marginTop20} />
    <View style={[styles.wrapRow, styles.marginTop12]}>
      {[1, 2, 3, 4].map(key => (
        <ShimmerItem key={key} width="31%" height={40} borderRadius={10} style={{ marginBottom: 10 }} />
      ))}
    </View>
  </View>
);

const ProfileSkeleton = () => (
  <View style={styles.sectionContainer}>
    {/* Profile Avatar Header */}
    <View style={styles.alignCenter}>
      <ShimmerItem width={90} height={90} borderRadius={45} />
      <ShimmerItem width={160} height={18} borderRadius={6} style={styles.marginTop12} />
      <ShimmerItem width={110} height={14} borderRadius={4} style={styles.marginTop6} />
    </View>

    {/* Profile Details List */}
    <View style={styles.marginTop24}>
      {[1, 2, 3, 4, 5].map(key => (
        <View key={key} style={styles.listItemRow}>
          <ShimmerItem width={36} height={36} borderRadius={18} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <ShimmerItem width="65%" height={14} borderRadius={4} />
            <ShimmerItem width="40%" height={12} borderRadius={4} style={styles.marginTop6} />
          </View>
          <ShimmerItem width={20} height={20} borderRadius={10} />
        </View>
      ))}
    </View>
  </View>
);

const ListSkeleton = () => (
  <View style={styles.sectionContainer}>
    {/* Search Bar */}
    <ShimmerItem width="100%" height={44} borderRadius={12} />

    {/* Filter Badges */}
    <View style={[styles.rowCenterBetween, styles.marginTop16]}>
      <ShimmerItem width="30%" height={32} borderRadius={16} />
      <ShimmerItem width="30%" height={32} borderRadius={16} />
      <ShimmerItem width="30%" height={32} borderRadius={16} />
    </View>

    {/* List Items */}
    <View style={styles.marginTop20}>
      {[1, 2, 3, 4].map(key => (
        <View key={key} style={styles.cardBox}>
          <View style={styles.rowCenter}>
            <ShimmerItem width={44} height={44} borderRadius={10} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <ShimmerItem width="75%" height={14} borderRadius={4} />
              <ShimmerItem width="45%" height={12} borderRadius={4} style={styles.marginTop6} />
            </View>
          </View>
        </View>
      ))}
    </View>
  </View>
);

const FormSkeleton = () => (
  <View style={styles.sectionContainer}>
    <ShimmerItem width="60%" height={22} borderRadius={6} />
    <ShimmerItem width="85%" height={14} borderRadius={4} style={styles.marginTop8} />

    <View style={styles.marginTop24}>
      {[1, 2, 3, 4].map(key => (
        <View key={key} style={{ marginBottom: 16 }}>
          <ShimmerItem width={100} height={14} borderRadius={4} style={{ marginBottom: 8 }} />
          <ShimmerItem width="100%" height={48} borderRadius={10} />
        </View>
      ))}
    </View>

    <ShimmerItem width="100%" height={50} borderRadius={12} style={styles.marginTop20} />
  </View>
);

/**
 * Main Shimmer Loader Component
 */
const ShimmerLoader: React.FC<ShimmerLoaderProps> = ({
  visible = true,
  isModal = true,
  type = 'default',
  children,
}) => {
  const insets = useSafeAreaInsets();
  const topPadding = Platform.OS === 'ios'
    ? Math.max(insets.top, 50)
    : (Platform.OS === 'android' ? (StatusBar.currentHeight || insets.top || 24) : 0);

  if (!visible) return null;

  const renderContent = () => {
    if (children) return children;

    switch (type) {
      case 'home':
        return <HomeSkeleton />;
      case 'calendar':
        return <CalendarSkeleton />;
      case 'profile':
        return <ProfileSkeleton />;
      case 'list':
        return <ListSkeleton />;
      case 'form':
        return <FormSkeleton />;
      default:
        return <ListSkeleton />;
    }
  };

  const content = (
    <View style={[styles.container, { paddingTop: topPadding }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      {renderContent()}
    </View>
  );

  if (isModal) {
    return (
      <Modal transparent={true} animationType="fade" visible={visible}>
        {content}
      </Modal>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 99999,
    elevation: 99999,
    backgroundColor: '#FFFFFF',
  },
  sectionContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  skeletonBox: {
    backgroundColor: '#EAEAEA',
    overflow: 'hidden',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowCenterBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  alignCenter: {
    alignItems: 'center',
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cardBox: {
    padding: 14,
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  listItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  marginLeft12: {
    marginLeft: 12,
  },
  marginTop6: {
    marginTop: 6,
  },
  marginTop8: {
    marginTop: 8,
  },
  marginTop12: {
    marginTop: 12,
  },
  marginTop16: {
    marginTop: 16,
  },
  marginTop20: {
    marginTop: 20,
  },
  marginTop24: {
    marginTop: 24,
  },
});

export default ShimmerLoader;
