import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
} from 'react-native';
import { DeviceEventEmitter } from 'react-native';
import { useAppCommonDataProvider } from '../navigation/AppCommonDataProvider';
import { textScale } from '../utils/responsiveStyle';

export const SHOW_ALERT_EVENT = 'SHOW_GLOBAL_ALERT';
export const HIDE_ALERT_EVENT = 'HIDE_GLOBAL_ALERT';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const GlobalAlertModal = () => {
  const { colorScheme } = useAppCommonDataProvider();
  const [visible, setVisible] = useState(false);
  const [alertData, setAlertData] = useState({
    title: '',
    message: '',
    type: 'info',
    buttons: [],
  });

  const isDark = colorScheme === 'dark';
  const isJustDark = colorScheme === 'justDark';
  const isLight = !isDark && !isJustDark;

  useEffect(() => {
    const showSubscription = DeviceEventEmitter.addListener(
      SHOW_ALERT_EVENT,
      data => {
        let title = data.title;
        if (!title) {
          if (data.type === 'success') title = 'Success';
          else if (data.type === 'danger' || data.type === 'error') title = 'Error';
          else if (data.type === 'warning' || data.type === 'warn') title = 'Warning';
          else title = 'Notice';
        }

        setAlertData({
          title,
          message: data.message || '',
          type: data.type || 'info',
          buttons: data.buttons || [],
        });
        setVisible(true);
      },
    );

    const hideSubscription = DeviceEventEmitter.addListener(
      HIDE_ALERT_EVENT,
      () => {
        setVisible(false);
      },
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const hide = () => {
    setVisible(false);
  };

  const handleButtonPress = btn => {
    hide();
    if (btn && typeof btn.onPress === 'function') {
      setTimeout(() => {
        btn.onPress();
      }, 100);
    }
  };

  if (!visible) return null;

  const { type, title, message, buttons } = alertData;

  // Status Colors (Success, Error, Warning, Info)
  let iconSymbol = 'i';
  let badgeText = 'INFO';
  let statusColor = '#3B82F6'; // Blue

  if (type === 'success') {
    iconSymbol = '✓';
    badgeText = 'SUCCESS';
    statusColor = '#10B981'; // Emerald Green
  } else if (type === 'danger' || type === 'error') {
    iconSymbol = '✕';
    badgeText = 'ERROR';
    statusColor = '#EF4444'; // Red
  } else if (type === 'warning' || type === 'warn') {
    iconSymbol = '!';
    badgeText = 'WARNING';
    statusColor = '#F59E0B'; // Amber
  }

  // Dynamic Theme Palette based on colorScheme (Light / Dark / Just Dark)
  let overlayBg = 'rgba(15, 23, 42, 0.75)';
  let cardBg = '#0F172A';
  let cardBorder = '#334155';
  let titleColor = '#FFFFFF';
  let messageColor = '#94A3B8';
  let cancelBtnBg = '#1E293B';
  let cancelBtnText = '#CBD5E1';
  let cancelBtnBorder = '#334155';
  let badgeBg = `${statusColor}25`;

  if (isLight) {
    overlayBg = 'rgba(15, 23, 42, 0.45)';
    cardBg = '#FFFFFF';
    cardBorder = '#E2E8F0';
    titleColor = '#0F172A';
    messageColor = '#475569';
    cancelBtnBg = '#F1F5F9';
    cancelBtnText = '#475569';
    cancelBtnBorder = '#CBD5E1';
    badgeBg = `${statusColor}15`;
  } else if (isJustDark) {
    overlayBg = 'rgba(0, 0, 0, 0.85)';
    cardBg = '#0A0A0A';
    cardBorder = '#262626';
    titleColor = '#FFFFFF';
    messageColor = '#A3A3A3';
    cancelBtnBg = '#171717';
    cancelBtnText = '#D4D4D4';
    cancelBtnBorder = '#262626';
    badgeBg = `${statusColor}20`;
  }

  // Determine button layout
  const hasButtons = Array.isArray(buttons) && buttons.length > 0;
  const renderButtons = hasButtons
    ? buttons
    : [{ text: 'OK', style: 'default', onPress: hide }];

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={hide}
    >
      <TouchableWithoutFeedback onPress={hide}>
        <View style={[styles.overlay, { backgroundColor: overlayBg }]}>
          <TouchableWithoutFeedback>
            <View
              style={[
                styles.modalContainer,
                { backgroundColor: cardBg, borderColor: cardBorder },
              ]}
            >
              {/* Outer Circular Icon Ring */}
              <View
                style={[
                  styles.iconOuterCircle,
                  {
                    borderColor: `${statusColor}40`,
                    backgroundColor: `${statusColor}15`,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconInnerCircle,
                    { backgroundColor: statusColor },
                  ]}
                >
                  <Text style={styles.iconSymbol}>{iconSymbol}</Text>
                </View>
              </View>

              {/* Status Pill Badge */}
              <View
                style={[
                  styles.badgeContainer,
                  { backgroundColor: badgeBg, borderColor: `${statusColor}50` },
                ]}
              >
                <Text style={[styles.badgeText, { color: statusColor }]}>
                  {badgeText}
                </Text>
              </View>

              {/* Title */}
              <Text style={[styles.titleText, { color: titleColor }]}>
                {title}
              </Text>

              {/* Message */}
              {message ? (
                <Text style={[styles.messageText, { color: messageColor }]}>
                  {message}
                </Text>
              ) : null}

              {/* Action Buttons */}
              <View style={styles.buttonsContainer}>
                {renderButtons.map((btn, idx) => {
                  const isCancel = btn.style === 'cancel';
                  const isDestructive = btn.style === 'destructive';

                  let btnBg = statusColor;
                  let btnTextColor = '#FFFFFF';
                  let btnBorderColor = 'transparent';

                  if (isCancel) {
                    btnBg = cancelBtnBg;
                    btnTextColor = cancelBtnText;
                    btnBorderColor = cancelBtnBorder;
                  } else if (isDestructive) {
                    btnBg = '#EF4444';
                    btnTextColor = '#FFFFFF';
                  }

                  return (
                    <TouchableOpacity
                      key={idx}
                      onPress={() => handleButtonPress(btn)}
                      activeOpacity={0.8}
                      style={[
                        styles.actionButton,
                        {
                          backgroundColor: btnBg,
                          borderColor: btnBorderColor,
                          borderWidth: isCancel ? 1 : 0,
                          marginTop: idx > 0 ? 10 : 0,
                        },
                      ]}
                    >
                      <Text
                        style={[styles.actionButtonText, { color: btnTextColor }]}
                      >
                        {btn.text}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalContainer: {
    width: SCREEN_WIDTH * 0.86,
    maxWidth: 380,
    borderRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 24,
  },
  iconOuterCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconInnerCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconSymbol: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
  },
  badgeContainer: {
    paddingHorizontal: 16,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 14,
  },
  badgeText: {
    fontSize: textScale(11),
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  titleText: {
    fontSize: textScale(21),
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  messageText: {
    fontSize: textScale(14),
    fontWeight: '400',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  buttonsContainer: {
    width: '100%',
    marginTop: 6,
  },
  actionButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  actionButtonText: {
    fontSize: textScale(16),
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});

export default GlobalAlertModal;
