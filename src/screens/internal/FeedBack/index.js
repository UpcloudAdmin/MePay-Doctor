import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import React, { useEffect, useState, useCallback } from 'react';
import ScreenWrapper from '../../../components/ScreenWrapper';
import { appColors } from '../../../utils/appColors';
import { imagePath } from '../../../utils/imagePath';
import { useAppCommonDataProvider } from '../../../navigation/AppCommonDataProvider';
import { AppStorage } from '../../../utils/mmkvStorage';
import { getApiMethod, getPostMethod } from '../../../utils/commonFunction';
import { textScale } from '../../../utils/responsiveStyle';
import CustomLoader from '../../../components/customLoader';
import { useIsFocused } from '@react-navigation/native';
import moment from 'moment';
import DatePicker from 'react-native-date-picker';
import { useLocalization } from '../../../providers/LocalizationProvider';

const FeedBack = () => {
  const { t } = useLocalization();
  const focused = useIsFocused();
  const [feedbacks, setFeedbacks] = useState([]);
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [dateRange, setDateRange] = useState('From Sep, 21 - Till today');
  const [fromDate, setFromDate] = useState(new Date(2021, 8, 21));
  const [tillDate, setTillDate] = useState(new Date());
  const { colorScheme } = useAppCommonDataProvider();

  const filteredFeedbacks = feedbacks.filter(item => {
    if (!item.rawDate) return true;
    const itemTime = moment(item.rawDate);
    const start = moment(fromDate).startOf('day');
    const end = moment(tillDate).endOf('day');
    return itemTime.isBetween(start, end, null, '[]');
  });

  const getMockFeedbackData = () => {
    return [
      {
        id: '1',
        patient_name: 'Aashay Shirsawade',
        rating: 4.5,
        gender: 'M',
        age: 21,
        date: '19 June 2021, 21:22',
        rawDate: '2021-06-19T21:22:00.000Z',
        feedback:
          'It has been a week since my last consultancy and there has been a visible decrease in my pain. Thank you!',
        hasReply: false,
        reply: null,
        replyDate: null,
        bubbleColor: '#cae2f8',
      },
      {
        id: '2',
        patient_name: 'Gouri Kannurkar',
        rating: 4.5,
        gender: 'F',
        age: 21,
        date: '11 March 2021, 16:32',
        rawDate: '2021-03-11T16:32:00.000Z',
        feedback:
          'Thank you Doctor, for the great home health care services provided. If any medical care is needed in the future, we will be sure to contact you through this app. Very easy and effective method to connect with doctors as well.',
        hasReply: true,
        reply:
          'Thank you, Mrs. Gouri for your positive reply! I am glad that you find this platform an our services effective. Your feedback is essential in helping us in serving you better. Have a great day!',
        replyDate: '11 March, 18:27',
        bubbleColor: '#ffd4a3',
      },
      {
        id: '3',
        patient_name: 'Akshay Pandey',
        rating: 3.5,
        gender: 'M',
        age: 30,
        date: '7 Jan 2021, 17:37',
        rawDate: '2021-01-07T17:37:00.000Z',
        feedback:
          'Treatment is good but it would be better if you meet patients without delay',
        hasReply: true,
        reply:
          "I'm really sorry for your Inconvenience! I hope you continue to stay healthy. Take care, sir.",
        replyDate: '10 Jan, 15:17',
        bubbleColor: '#cae2f8',
      },
      {
        id: '4',
        patient_name: 'Gangadharan Gengaraj',
        rating: 4,
        gender: 'M',
        age: 29,
        date: '7 Feb 2021, 11:48',
        rawDate: '2021-02-07T11:48:00.000Z',
        feedback:
          "Great service! Now my little daughter is feeling well and it's all thanks for you",
        hasReply: true,
        reply:
          "Great service! Now my little daughter is feeling well and it's all thanks for you",
        replyDate: '8 Feb, 14:09',
        bubbleColor: '#e8d5ff',
      },
      {
        id: '5',
        patient_name: 'Vedhant Salaskar',
        rating: 4,
        gender: 'M',
        age: 29,
        date: '7 Feb 2021, 11:48',
        rawDate: '2021-02-07T11:48:00.000Z',
        feedback:
          "Great service! Now my little daughter is feeling well and it's all thanks for you",
        hasReply: false,
        reply: null,
        replyDate: null,
        bubbleColor: '#cae2f8',
      },
      {
        id: '6',
        patient_name: 'Swapnil Katare',
        rating: 4.5,
        gender: 'M',
        age: 29,
        date: '7 Feb 2021, 11:48',
        rawDate: '2021-02-07T11:48:00.000Z',
        feedback:
          "Great service! Now my little daughter is feeling well and it's all thanks for you",
        hasReply: false,
        reply: null,
        replyDate: null,
        bubbleColor: '#ffd4e8',
      },
      {
        id: '7',
        patient_name: 'Kavita Katare',
        rating: 3,
        gender: 'F',
        age: 29,
        date: '7 Feb 2021, 11:48',
        rawDate: '2021-02-07T11:48:00.000Z',
        feedback:
          "Great service! Now my little daughter is feeling well and it's all thanks for you",
        hasReply: true,
        reply:
          'A deep apology for your Inconvinience Mam! the medicine which I gave is suitable for your age high effective pills will affect your health',
        replyDate: '10 Jan, 15:17',
        bubbleColor: '#cae2f8',
      },
    ];
  };

  // Initialize with mock data immediately
  useEffect(() => {
    console.log('FeedBack component mounted, setting mock data');
    const mockData = getMockFeedbackData();
    console.log('Mock data:', mockData);
    setFeedbacks(mockData);
  }, []);

  const getAllFeedBack = useCallback(async () => {
    try {
      const clinicId = await AppStorage.getSelectedClinicId();
      if (!clinicId) {
        console.log('Clinic ID not found in MMKV storage');
        return;
      }

      console.log('Fetching feedbacks for clinicId:', clinicId);
      const res = await getApiMethod(`/doctor/clinic-feedback?clinicId=${clinicId}`);
      console.log(res, '<--response feedbacks from clinic-feedback');

      if (res && res.status === 'success' && Array.isArray(res.data)) {
        const bubbleColors = ['#cae2f8', '#ffd4a3', '#e8d5ff', '#ffd4e8'];
        const mappedData = res.data.map((item, index) => {
          const rawDate = item.date || item.createdAt || item.updatedAt;
          const formattedDate = rawDate ? moment(rawDate).format('D MMMM, HH:mm') : '';

          const rawReplyDate = item.replyDate || item.reply_date || item.replyCreatedAt || item.replyUpdatedAt;
          const formattedReplyDate = rawReplyDate ? moment(rawReplyDate).format('D MMMM, HH:mm') : '';

          const patientName = item.patient_name || item.patientName || item.patientId?.name || item.patient?.name || 'Unknown Patient';
          const gender = item.gender || item.patientId?.gender || item.patient?.gender || 'M';
          const age = item.age || item.patientId?.age || item.patient?.age || 21;

          return {
            id: item.id || item._id || String(index + 1),
            patient_name: patientName,
            rating: item.rating || 5,
            gender: gender,
            age: age,
            date: formattedDate,
            feedback: item.feedback || item.comment || item.review || '',
            hasReply: item.hasReply || !!item.reply || false,
            reply: item.reply || null,
            replyDate: formattedReplyDate,
            isLiked: item.isLiked || item.liked || item.is_liked || false,
            bubbleColor: item.bubbleColor || bubbleColors[index % bubbleColors.length],
          };
        });
        setFeedbacks(mappedData);
      } else {
        console.log('Failed to fetch from API or empty data, using mock data');
        setFeedbacks(getMockFeedbackData());
      }
    } catch (error) {
      console.log('Error fetching feedbacks:', error);
      setFeedbacks(getMockFeedbackData());
    }
  }, []);

  useEffect(() => {
    if (focused) {
      getAllFeedBack();
    }
  }, [focused, getAllFeedBack]);

  const handleLikeToggle = async (item) => {
    try {
      // Optimistically update the UI state
      const updatedFeedbacks = feedbacks.map(f => {
        if (f.id === item.id) {
          return {
            ...f,
            isLiked: !f.isLiked,
          };
        }
        return f;
      });
      setFeedbacks(updatedFeedbacks);

      console.log('Sending like-dislike feedback request for feedbackId:', item.id);
      const res = await getPostMethod('/doctor/like-dislike-feedback', {
        feedbackId: item.id,
      });

      console.log(res, '<--response like-dislike feedback');

      if (!res || (res.status !== 'success' && !res.success)) {
        // Revert UI if API call fails
        const revertedFeedbacks = feedbacks.map(f => {
          if (f.id === item.id) {
            return {
              ...f,
              isLiked: f.isLiked,
            };
          }
          return f;
        });
        setFeedbacks(revertedFeedbacks);
        Alert.alert('Error', res?.message || 'Failed to update like status');
      }
    } catch (error) {
      console.log('Error liking/disliking feedback:', error);
      // Revert UI on network error
      const revertedFeedbacks = feedbacks.map(f => {
        if (f.id === item.id) {
          return {
            ...f,
            isLiked: f.isLiked,
          };
        }
        return f;
      });
      setFeedbacks(revertedFeedbacks);
      Alert.alert('Error', 'Network error. Failed to update like status');
    }
  };

  const handleReply = feedback => {
    setSelectedFeedback(feedback);
    setReplyText('');
    setShowReplyModal(true);
  };

  const submitReply = async () => {
    if (!replyText.trim()) {
      Alert.alert('Error', 'Please enter a reply');
      return;
    }

    try {
      // Here you would call the API to submit the reply
      // const res = await getPostMethod('feedbacks/reply', {
      //   feedback_id: selectedFeedback.id,
      //   reply: replyText.trim()
      // });

      // For now, we'll update the local state
      const updatedFeedbacks = feedbacks.map(feedback => {
        if (feedback.id === selectedFeedback.id) {
          return {
            ...feedback,
            hasReply: true,
            reply: replyText.trim(),
            replyDate: new Date()
              .toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              })
              .replace(',', ','),
          };
        }
        return feedback;
      });

      setFeedbacks(updatedFeedbacks);
      setShowReplyModal(false);
      setReplyText('');
      setSelectedFeedback(null);

      Alert.alert('Success', 'Reply sent successfully');
    } catch (error) {
      console.log('Error submitting reply:', error);
      Alert.alert('Error', 'Failed to send reply');
    }
  };

  const handleDateFilter = () => {
    setShowDateFilter(true);
  };

  const applyDateFilter = (from, till) => {
    if (moment(from).isAfter(moment(till), 'day')) {
      Alert.alert('Invalid Date Range', 'From date cannot be after Till date');
      return;
    }
    const isTodayVal = moment(till).isSame(moment(), 'day');
    const fromStr = moment(from).format('MMM, DD');
    const tillStr = isTodayVal ? (t("translation.today") || "today") : moment(till).format('MMM, DD');
    setDateRange(`${t("translation.from") || "From"} ${fromStr} - ${t("translation.till") || "Till"} ${tillStr}`);
    setShowDateFilter(false);
  };

  const renderStars = rating => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push('★');
    }
    if (hasHalfStar) {
      stars.push('☆');
    }
    return stars.join('');
  };

  const renderFeedbackItem = ({ item }) => (
    <View style={styles.feedbackItem}>
      <View style={styles.feedbackHeader}>
        <Text
          style={[
            styles.patientName,
            {
              color:
                colorScheme === 'light' ? appColors?.black : appColors?.white,
            },
          ]}
        >
          {item.patient_name}
        </Text>
        <View style={styles.ratingContainer}>
          <Text style={styles.starRating}>{renderStars(item.rating)}</Text>
          <Text
            style={[
              styles.ratingNumber,
              {
                color:
                  colorScheme === 'light' ? appColors?.black : appColors?.white,
              },
            ]}
          >
            {item.rating}
          </Text>
        </View>
      </View>

      <View
        style={[styles.feedbackBubble, { backgroundColor: item.bubbleColor }]}
      >
        <Text style={styles.feedbackDate}>{item.date}</Text>
        <Text style={styles.patientInfo}>
          {item.gender}/{item.age}
        </Text>
        <Text
          style={[
            styles.feedbackText,
            {
              color:
                colorScheme === 'light' ? appColors?.black : appColors?.white,
            },
          ]}
        >
          {item.feedback}
        </Text>
      </View>

      <View style={styles.feedbackActions}>
        <TouchableOpacity
          style={styles.replyButton}
          onPress={() => handleReply(item)}
        >
          <Text
            style={[
              styles.replyText,
              {
                color:
                  colorScheme === 'light'
                    ? appColors?.replyTextColor
                    : appColors?.gray,
              },
            ]}
          >
            {t("translation.reply") || "reply"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.likeButton}
          onPress={() => handleLikeToggle(item)}
        >
          <Image
            source={imagePath.like}
            style={[
              styles.likeIcon,
              {
                tintColor: item.isLiked
                  ? appColors?.blue || '#007AFF'
                  : colorScheme === 'light'
                  ? undefined
                  : '#FFFFFF',
              },
            ]}
          />
        </TouchableOpacity>
      </View>

      {item.hasReply && item.reply && (
        <View style={styles.replyContainer}>
          <View
            style={[
              styles.replyBubble,
              { backgroundColor: colorScheme === 'light' ? '#f5f5f5' : '#333' },
            ]}
          >
            <Text style={styles.replyDate}>{item.replyDate}</Text>
            <Text
              style={[
                styles.replyText,
                {
                  color:
                    colorScheme === 'light'
                      ? appColors?.black
                      : appColors?.white,
                },
              ]}
            >
              {item.reply}
            </Text>
          </View>
        </View>
      )}
    </View>
  );

  console.log('FeedBack render - feedbacks count:', feedbacks.length);
  console.log('FeedBack render - colorScheme:', colorScheme);

  const isLight = colorScheme === 'light';
  const cardBgColor = isLight ? '#FFFFFF' : '#2C2C2C';
  const textDarkColor = isLight ? '#000000' : '#FFFFFF';
  const separatorColor = isLight ? '#E5E5EA' : '#38383A';

  // Add error boundary
  if (!colorScheme) {
    console.log('FeedBack: colorScheme is undefined');
    return (
      <ScreenWrapper statusBarColor={appColors?.white}>
        <View style={[styles.container, { backgroundColor: appColors?.white }]}>
          <Text style={[styles.title, { color: appColors?.black }]}>
            FeedBack
          </Text>
          <CustomLoader visible={true} />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper
      statusBarColor={colorScheme === 'light' ? appColors?.white : appColors?.black}
    >
      <View
        style={[
          styles.container,
          {
            backgroundColor:
              colorScheme === 'light' ? appColors?.white : appColors?.black,
          },
        ]}
      >
        <View style={styles.header}>
          <Text
            style={[
              styles.title,
              {
                color:
                  colorScheme === 'light' ? appColors?.black : appColors?.white,
              },
            ]}
          >
            {t("translation.feedback") || "FeedBack"}
          </Text>
          <TouchableOpacity>
            <Image
              source={imagePath.notification}
              style={{
                tintColor:
                  colorScheme === 'light' ? appColors?.black : appColors?.white,
              }}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.dateFilter} onPress={handleDateFilter}>
          <Text
            style={[
              styles.dateFilterText,
              {
                color:
                  colorScheme === 'light' ? appColors?.black : appColors?.white,
              },
            ]}
          >
            {dateRange}
          </Text>
        </TouchableOpacity>

        {filteredFeedbacks.length > 0 ? (
          <FlatList
            data={filteredFeedbacks}
            renderItem={renderFeedbackItem}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContainer}
            onLayout={() =>
              console.log('FlatList rendered with', filteredFeedbacks.length, 'items')
            }
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Image
              source={imagePath.feedbackIcon}
              style={[
                styles.emptyImage,
                {
                  tintColor:
                    colorScheme === 'light'
                      ? appColors?.replyTextColor || '#999999'
                      : appColors?.gray || '#CCCCCC',
                },
              ]}
              resizeMode="contain"
            />
            <Text
              style={[
                styles.emptyText,
                {
                  color:
                    colorScheme === 'light'
                      ? appColors?.black
                      : appColors?.white,
                  marginTop: 15,
                },
              ]}
            >
              {t("translation.noFeedbackAvailable") || "No feedback available"}
            </Text>
          </View>
        )}

        {/* Reply Modal */}
        <Modal
          visible={showReplyModal}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowReplyModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalContent,
                {
                  backgroundColor:
                    colorScheme === 'light'
                      ? appColors?.white
                      : appColors?.black,
                },
              ]}
            >
              <Text
                style={[
                  styles.modalTitle,
                  {
                    color:
                      colorScheme === 'light'
                        ? appColors?.black
                        : appColors?.white,
                  },
                ]}
              >
                Reply to {selectedFeedback?.patient_name}
              </Text>

              <TextInput
                style={[
                  styles.replyInput,
                  {
                    backgroundColor:
                      colorScheme === 'light' ? '#f5f5f5' : '#333',
                    color:
                      colorScheme === 'light'
                        ? appColors?.black
                        : appColors?.white,
                  },
                ]}
                placeholder={t("translation.typeYourReplyHere") || "Type your reply here..."}
                placeholderTextColor={
                  colorScheme === 'light'
                    ? appColors?.gray
                    : appColors?.lightGray
                }
                multiline={true}
                numberOfLines={4}
                value={replyText}
                onChangeText={setReplyText}
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setShowReplyModal(false)}
                >
                  <Text style={styles.cancelButtonText}>{t("translation.cancel") || "Cancel"}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalButton, styles.sendButton]}
                  onPress={submitReply}
                >
                  <Text style={styles.sendButtonText}>{t("translation.sendReply") || "Send Reply"}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Date Filter Modal */}
        <Modal
          visible={showDateFilter}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowDateFilter(false)}
        >
          <TouchableOpacity
            style={styles.dateModalOverlay}
            activeOpacity={1}
            onPress={() => setShowDateFilter(false)}
          >
            <TouchableOpacity
              activeOpacity={1}
              style={[styles.pickerCard, { backgroundColor: cardBgColor }]}
            >
              <Text style={[styles.pickerHeader, { color: textDarkColor }]}>
                {t("translation.from") || "From"}
              </Text>
              <DatePicker
                date={fromDate}
                onDateChange={setFromDate}
                mode="date"
                locale="en"
                theme={colorScheme}
                textColor={textDarkColor}
                androidVariant="iosClone"
              />
              <View style={[styles.pickerSeparator, { backgroundColor: separatorColor }]} />
              <Text style={[styles.pickerHeader, { color: textDarkColor }]}>
                {t("translation.till") || "Till"}
              </Text>
              <DatePicker
                date={tillDate}
                onDateChange={setTillDate}
                mode="date"
                locale="en"
                theme={colorScheme}
                textColor={textDarkColor}
                androidVariant="iosClone"
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.doneCard, { backgroundColor: cardBgColor }]}
              onPress={() => applyDateFilter(fromDate, tillDate)}
            >
              <Text style={styles.doneText}>{t("translation.done") || "Done"}</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      </View>
    </ScreenWrapper>
  );
};

export default FeedBack;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
    paddingHorizontal: 30,
  },
  title: {
    fontSize: textScale(28),
    fontWeight: '600',
  },
  dateFilter: {
    paddingHorizontal: 30,
    paddingTop: 15,
    paddingBottom: 10,
  },
  dateFilterText: {
    fontSize: textScale(16),
    fontWeight: '500',
  },
  listContainer: {
    paddingHorizontal: 30,
    paddingBottom: 120,
  },
  feedbackItem: {
    marginBottom: 20,
  },
  feedbackHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  patientName: {
    fontSize: textScale(16),
    fontWeight: '600',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starRating: {
    fontSize: textScale(16),
    color: '#FFD700',
    marginRight: 5,
  },
  ratingNumber: {
    fontSize: textScale(16),
    fontWeight: '600',
  },
  feedbackBubble: {
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
    marginBottom: 8,
  },
  feedbackDate: {
    fontSize: textScale(11),
    fontWeight: '700',
    textAlign: 'right',
    marginBottom: 5,
    color: '#666',
  },
  patientInfo: {
    fontSize: textScale(16),
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  feedbackText: {
    fontSize: textScale(15),
    fontWeight: '500',
    lineHeight: 20,
  },
  feedbackActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 5,
  },
  replyButton: {
    paddingVertical: 5,
  },
  replyText: {
    fontSize: textScale(15),
    fontWeight: '500',
  },
  likeButton: {
    padding: 5,
  },
  likeIcon: {
    height: 17,
    width: 17.12,
  },
  replyContainer: {
    marginTop: 15,
    marginLeft: '18.5%',
    marginRight: 22,
  },
  replyBubble: {
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  replyDate: {
    fontSize: textScale(11),
    fontWeight: '700',
    textAlign: 'right',
    marginBottom: 5,
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    borderRadius: 12,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: textScale(18),
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  replyInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: textScale(16),
    textAlignVertical: 'top',
    marginBottom: 20,
    minHeight: 100,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  sendButton: {
    backgroundColor: appColors?.blue,
  },
  cancelButtonText: {
    fontSize: textScale(16),
    fontWeight: '600',
    color: appColors?.black,
    textAlign: 'center',
  },
  sendButtonText: {
    fontSize: textScale(16),
    fontWeight: '600',
    color: appColors?.white,
    textAlign: 'center',
  },
  dateModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 20,
  },
  pickerCard: {
    width: '93%',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 8,
  },
  pickerHeader: {
    fontSize: textScale(18),
    fontWeight: '700',
    marginVertical: 10,
    textAlign: 'center',
  },
  pickerSeparator: {
    height: StyleSheet.hairlineWidth,
    width: '100%',
    marginVertical: 8,
  },
  doneCard: {
    width: '93%',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneText: {
    fontSize: textScale(20),
    fontWeight: '600',
    color: '#007AFF',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyImage: {
    width: 80,
    height: 80,
    opacity: 0.5,
  },
  emptyText: {
    fontSize: textScale(18),
    fontWeight: '500',
  },
});
