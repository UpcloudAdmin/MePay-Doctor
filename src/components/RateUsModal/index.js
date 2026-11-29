import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Linking,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { textScale } from '../../utils/responsiveStyle';
import CustomMessage from '../../utils/CustomMessage';
import { AppStorage } from '../../utils/mmkvStorage';
import { useAppCommonDataProvider } from '../../navigation/AppCommonDataProvider';

const StarIcon = ({ size = 36, filled = false, onPress }) => (
  <TouchableOpacity
    activeOpacity={0.65}
    onPress={onPress}
    style={styles.starTouch}
    hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
  >
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
        fill={filled ? '#FFB800' : '#E5E7EB'}
        stroke={filled ? '#F59E0B' : '#D1D5DB'}
        strokeWidth={1.2}
      />
    </Svg>
  </TouchableOpacity>
);

const RATING_MOODS = [
  { label: 'Tap a star to rate', bg: '#F3F4F6', color: '#6B7280' },
  { label: 'Needs Improvement 😞', bg: '#FEE2E2', color: '#DC2626' },
  { label: 'Fair 😐', bg: '#FFEDD5', color: '#EA580C' },
  { label: 'Good 🙂', bg: '#FEF3C7', color: '#D97706' },
  { label: 'Very Good! 😊', bg: '#DCFCE7', color: '#16A34A' },
  { label: 'Loved it! Excellent! 🤩', bg: '#D1FAE5', color: '#059669' },
];

const RateUsModal = ({ visible, onClose, onSubmit }) => {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { colorScheme } = useAppCommonDataProvider();
  const isDark = colorScheme === 'dark' || colorScheme === 'justDark';

  const currentMood = RATING_MOODS[rating] || RATING_MOODS[0];

  const handleClose = () => {
    Keyboard.dismiss();
    setRating(0);
    setFeedback('');
    if (onClose) onClose();
  };

  const handleSubmit = async () => {
    Keyboard.dismiss();
    if (rating === 0) {
      CustomMessage('Please select a rating before submitting', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      // Save rating in local storage
      const ratingPayload = {
        rating,
        feedback: feedback.trim(),
        submittedAt: new Date().toISOString(),
      };
      await AppStorage.saveObject('USER_APP_RATING', ratingPayload);

      if (onSubmit) {
        onSubmit(ratingPayload);
      }

      if (rating >= 4) {
        CustomMessage('Thank you for rating us! ⭐', 'success');
        // If high rating, redirect to store or WithMe link after short delay
        setTimeout(() => {
          const storeUrl =
            Platform.OS === 'ios'
              ? 'https://apps.apple.com/app/withme-doctor/id6449583196'
              : 'market://details?id=com.mepaydoctor';
          Linking.canOpenURL(storeUrl)
            .then(supported => {
              if (supported) Linking.openURL(storeUrl);
            })
            .catch(() => { });
        }, 600);
      } else {
        CustomMessage(
          'Thank you for your feedback! We will work on improving.',
          'success',
        );
      }

      handleClose();
    } catch (err) {
      console.log('Error saving rating:', err);
      CustomMessage('Thank you for your feedback!', 'success');
      handleClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={handleClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={handleClose}
          />

          <View
            style={[
              styles.modalCard,
              { backgroundColor: isDark ? '#1F2937' : '#FFFFFF' },
            ]}
            onStartShouldSetResponder={() => true}
          >
            {/* Top Close Button */}
            <TouchableOpacity
              onPress={handleClose}
              style={[
                styles.closeButton,
                { backgroundColor: isDark ? '#374151' : '#F3F4F6' },
              ]}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text
                style={[
                  styles.closeButtonText,
                  { color: isDark ? '#9CA3AF' : '#6B7280' },
                ]}
              >
                ✕
              </Text>
            </TouchableOpacity>

            {/* Glowing Star Header Icon */}
            <View style={styles.headerIconContainer}>
              <View
                style={[
                  styles.iconGlow,
                  { backgroundColor: isDark ? '#3B290C' : '#FEF3C7' },
                ]}
              >
                <Svg width={36} height={36} viewBox="0 0 24 24">
                  <Path
                    d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
                    fill="#FFB800"
                    stroke="#F59E0B"
                    strokeWidth={1}
                  />
                </Svg>
              </View>
            </View>

            {/* Title & Subtitle */}
            <Text
              style={[
                styles.modalTitle,
                { color: isDark ? '#F9FAFB' : '#111827' },
              ]}
            >
              Rate MePay Doctor
            </Text>
            <Text
              style={[
                styles.modalSubtitle,
                { color: isDark ? '#9CA3AF' : '#6B7280' },
              ]}
            >
              How was your experience using the app?{'\n'}Tap a star to rate us.
            </Text>

            {/* 5-Star Rating Row */}
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map(starIndex => (
                <StarIcon
                  key={starIndex}
                  size={38}
                  filled={starIndex <= rating}
                  onPress={() => setRating(starIndex)}
                />
              ))}
            </View>

            {/* Dynamic Mood Feedback Pill */}
            <View
              style={[
                styles.moodPill,
                {
                  backgroundColor: isDark
                    ? rating > 0
                      ? 'rgba(255, 255, 255, 0.08)'
                      : '#374151'
                    : currentMood.bg,
                },
              ]}
            >
              <Text
                style={[
                  styles.moodPillText,
                  {
                    color: isDark
                      ? rating > 0
                        ? '#F9FAFB'
                        : '#9CA3AF'
                      : currentMood.color,
                  },
                ]}
              >
                {currentMood.label}
              </Text>
            </View>

            {/* Optional Feedback Input */}
            <View style={styles.inputContainer}>
              <TextInput
                style={[
                  styles.feedbackInput,
                  {
                    backgroundColor: isDark ? '#374151' : '#F9FAFB',
                    borderColor: isDark ? '#4B5563' : '#E5E7EB',
                    color: isDark ? '#F9FAFB' : '#111827',
                  },
                ]}
                placeholder={
                  rating >= 4
                    ? 'What did you like the most? (Optional)'
                    : 'Tell us how we can improve... (Optional)'
                }
                placeholderTextColor={isDark ? '#9CA3AF' : '#9CA3AF'}
                value={feedback}
                onChangeText={setFeedback}
                multiline
                numberOfLines={3}
                maxLength={300}
                textAlignVertical="top"
              />
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[
                styles.submitButton,
                rating > 0
                  ? styles.submitButtonActive
                  : isDark
                    ? styles.submitButtonDisabledDark
                    : styles.submitButtonDisabledLight,
              ]}
              onPress={handleSubmit}
              disabled={isSubmitting}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.submitButtonText,
                  rating > 0
                    ? styles.submitButtonTextActive
                    : styles.submitButtonTextDisabled,
                ]}
              >
                {rating > 0 ? 'Submit Rating' : 'Select a Rating'}
              </Text>
            </TouchableOpacity>

            {/* Maybe Later Button */}
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleClose}
              hitSlop={{ top: 8, bottom: 8, left: 12, right: 12 }}
            >
              <Text
                style={[
                  styles.cancelButtonText,
                  { color: isDark ? '#9CA3AF' : '#6B7280' },
                ]}
              >
                Maybe Later
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default RateUsModal;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 26,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 22,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 14,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  closeButtonText: {
    fontSize: textScale(14),
    fontWeight: '700',
  },
  headerIconContainer: {
    marginBottom: 12,
  },
  iconGlow: {
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: textScale(20),
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6,
  },
  modalSubtitle: {
    fontSize: textScale(13),
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 18,
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  starTouch: {
    paddingHorizontal: 4,
  },
  moodPill: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodPillText: {
    fontSize: textScale(12.5),
    fontWeight: '700',
  },
  inputContainer: {
    width: '100%',
    marginBottom: 20,
  },
  feedbackInput: {
    width: '100%',
    minHeight: 74,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: textScale(13.5),
  },
  submitButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  submitButtonActive: {
    backgroundColor: '#007AFF',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonDisabledLight: {
    backgroundColor: '#E5E7EB',
  },
  submitButtonDisabledDark: {
    backgroundColor: '#374151',
  },
  submitButtonText: {
    fontSize: textScale(15),
    fontWeight: '700',
  },
  submitButtonTextActive: {
    color: '#FFFFFF',
  },
  submitButtonTextDisabled: {
    color: '#9CA3AF',
  },
  cancelButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  cancelButtonText: {
    fontSize: textScale(13.5),
    fontWeight: '600',
  },
});
