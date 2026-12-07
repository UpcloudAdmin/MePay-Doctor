import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  FlatList,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import ScreenWrapper from '../../../../components/ScreenWrapper';
import CommonTextInput from '../../../../components/CommonTextInput/index';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import { appColors } from '../../../../utils/appColors';
import CommonButton from '../../../../components/CommonButton';
import { useAppCommonDataProvider } from '../../../../navigation/AppCommonDataProvider';
import { useDispatch, useSelector } from 'react-redux';

import { textScale } from '../../../../utils/responsiveStyle';
import { add_clinicHit } from '../../../../features/clinic/clinicSlice';
import { getStreamHit } from '../../../../features/lookup/lookupSlice';
import { AppStorage } from '../../../../utils/mmkvStorage';
import { useLocalization } from '../../../../providers/LocalizationProvider';
const ClinicDetails = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const streamState = useSelector(state => state?.lookup?.stream?.data || state?.stream?.data || []);
  const { t } = useLocalization();
  const [clinicValues, setClinicValues] = useState({
    ClinicName: '',
    ClinicAddress: '',
    City: '',
    Stream: '',
    StreamId: '',
    ClinicType: '',
    FloorBuilding: '',
    Landmark: '',
    Coordinates: [],
  });
  const [showDropdown, setShowDropdown] = useState(false);
  const [showStreamDropdown, setShowStreamDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isClinicLimitReached, setIsClinicLimitReached] = useState(false);
  const clinicTypeOptions = ['Owned', 'Visiting', 'On Rent'];

  useEffect(() => {
    const fetchToken = async () => {
      const tok11 = await AppStorage.getToken();
      console.log(tok11, 'tok11');
    };
    fetchToken();
    dispatch(getStreamHit());
  }, [dispatch]);

  const { colorScheme } = useAppCommonDataProvider();

  // Function to clear messages when user starts typing
  const clearMessages = () => {
    if (errorMessage || successMessage) {
      setErrorMessage('');
      setSuccessMessage('');
    }
  };

  // Check if all form fields are filled
  const isFormValid = () => {
    return (
      !isClinicLimitReached &&
      clinicValues?.ClinicName?.length >= 2 &&
      clinicValues?.ClinicAddress?.length >= 2 &&
      clinicValues?.City?.length >= 2 &&
      clinicValues?.Stream?.length >= 2 &&
      clinicValues?.ClinicType?.length >= 1
    );
  };

  const dynamicStyles = {
    titleText: {
      ...styles.titleText,
      color: colorScheme === 'light' ? 'black' : 'white',
    },
  };

  const add_clinicProcess = async () => {
    // Clear previous messages
    setErrorMessage('');
    setSuccessMessage('');

    // Validate all fields
    if (isFormValid()) {
      setIsLoading(true);

      try {
        const result = await dispatch(
          add_clinicHit({
            userId: route?.params?.userId,
            clinicType: clinicValues?.ClinicType?.toLowerCase(),
            clinicName: clinicValues?.ClinicName,
            clinicAddress: {
              address: clinicValues?.ClinicAddress,
              city: clinicValues?.City,
              floorBuilding: clinicValues?.FloorBuilding,
              landmark: clinicValues?.Landmark,
              coordinates: clinicValues?.Coordinates?.length ? clinicValues?.Coordinates : [0, 0]
            },
            stream: clinicValues?.StreamId,
          }),
        );

        console.log(result, 'API Response');

        if (result?.payload?.status === 'success') {
          setSuccessMessage('Clinic details submitted successfully!');
          await AppStorage.setSelectedClinicId(
            `${result?.payload?.data[0]?.id}`,
          );

          // Navigate to welcome screen after a short delay
          setTimeout(() => {
            navigation.navigate('Waitlist');
          }, 1500);
        } else {
          // Handle specific error cases
          const apiErrorMessage =
            result?.payload?.message ||
            'Failed to submit clinic details. Please try again.';
          navigation.navigate('Waitlist');
          // Check for clinic limit error
          if (
            result?.payload?.statusCode === 406 ||
            apiErrorMessage.includes("can't create more than 2 Clinic profiles")
          ) {
            setErrorMessage(
              "You've reached the maximum limit of 2 clinic profiles. Please contact support if you need to add more clinics.",
            );
            setIsClinicLimitReached(true);
          } else {
            setErrorMessage(apiErrorMessage);
          }
        }
      } catch (error) {
        console.error('API Error:', error);
        setErrorMessage(
          'Network error. Please check your connection and try again.',
        );
      } finally {
        setIsLoading(false);
      }
    } else {
      setErrorMessage('Please fill in all required fields correctly.');
    }
  };

  return (
    <ScreenWrapper
      statusBarColor={colorScheme === 'light' ? appColors?.white : appColors?.black}
    >
      <KeyboardAwareScrollView
        keyboardShouldPersistTaps="handled"
        enableOnAndroid={true}
        contentContainerStyle={styles.scrollViewContent}
        style={[
          styles.scrollViewStyle,
          {
            backgroundColor:
              colorScheme === 'light' ? appColors?.white : appColors?.black,
          },
        ]}
      >
        <View style={styles.headerContainer}>
          <Text style={dynamicStyles.titleText}>Enter Clinic Details</Text>
          <Text style={styles.subtitleText}>
            an agent for your onboarding shall be Assigned Shortly
          </Text>
        </View>
        <View style={styles.formContainer}>
          {/* Clinic Type Selection (Modern Segmented Pills) */}
          <View style={{ marginBottom: 20, marginTop: 12 }}>
            <Text
              style={{
                fontSize: textScale(15),
                fontWeight: "600",
                color: colorScheme === 'light' ? '#374151' : '#D1D5DB',
                marginBottom: 12,
                letterSpacing: 0.3,
              }}
            >
              Clinic Type <Text style={{ color: "#EF4444" }}>*</Text>
            </Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              {clinicTypeOptions.map((type) => {
                const isSelected = clinicValues?.ClinicType === type;
                const isDark = colorScheme !== 'light';
                return (
                  <TouchableOpacity
                    key={type}
                    activeOpacity={0.75}
                    disabled={isClinicLimitReached}
                    onPress={() => {
                      clearMessages();
                      setClinicValues({ ...clinicValues, ClinicType: type });
                    }}
                    style={{
                      flex: 1,
                      paddingVertical: 14,
                      paddingHorizontal: 6,
                      borderRadius: 14,
                      borderWidth: isSelected ? 2 : 1,
                      borderColor: isSelected
                        ? appColors?.purple || "#8B5CF6"
                        : isDark
                          ? "#3A3A3A"
                          : "#E2E8F0",
                      backgroundColor: isSelected
                        ? isDark
                          ? "rgba(139, 92, 246, 0.25)"
                          : "#F3E8FF"
                        : isDark
                          ? "#212121"
                          : "#FAFAFA",
                      alignItems: "center",
                      justifyContent: "center",
                      flexDirection: "row",
                      gap: 6,
                    }}
                  >
                    {isSelected && (
                      <View
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: appColors?.purple || "#8B5CF6",
                        }}
                      />
                    )}
                    <Text
                      style={{
                        fontSize: textScale(14),
                        fontWeight: isSelected ? "700" : "600",
                        color: isSelected
                          ? isDark
                            ? "#C084FC"
                            : "#7E22CE"
                          : isDark
                            ? "#A0A0A0"
                            : "#64748B",
                      }}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
          <View style={styles.inputContainer}>
            <CommonTextInput
              label="Clinic Name"
              value={clinicValues?.ClinicName}
              sucess={clinicValues?.ClinicName?.length >= 3}
              editable={!isClinicLimitReached}
              onChangeText={e => {
                clearMessages();
                setClinicValues({ ...clinicValues, ClinicName: e });
              }}
              style={{ width: '100%', maxWidth: '100%' }}
            />

            <View style={{ width: '100%', zIndex: 999, elevation: 10, marginTop: '5%' }}>
              <GooglePlacesAutocomplete
                placeholder="Clinic Address"
                fetchDetails={true}
                onFail={(error) => console.log('GooglePlaces Error:', error)}
                onPress={(data, details = null) => {
                  console.log(data, 'data');
                  console.log(details, 'details');

                  clearMessages();

                  let lat = 0;
                  let lng = 0;
                  let city = '';
                  let floorBuilding = '';
                  let landmark = '';

                  if (details?.geometry?.location) {
                    lat = details.geometry.location.lat;
                    lng = details.geometry.location.lng;
                  }

                  if (details?.address_components) {
                    details.address_components.forEach(component => {
                      const types = component.types;

                      // Extract City
                      if (types.includes('locality')) {
                        city = component.long_name;
                      } else if (!city && types.includes('administrative_area_level_3')) {
                        city = component.long_name;
                      } else if (!city && types.includes('administrative_area_level_2')) {
                        city = component.long_name;
                      }

                      // Extract Floor/Building
                      if (types.includes('premise') || types.includes('subpremise') || types.includes('building') || types.includes('street_number')) {
                        floorBuilding = floorBuilding ? `${floorBuilding}, ${component.long_name}` : component.long_name;
                      }

                      // Extract Landmark
                      if (types.includes('sublocality') || types.includes('sublocality_level_1') || types.includes('neighborhood') || types.includes('route')) {
                        landmark = landmark ? `${landmark}, ${component.long_name}` : component.long_name;
                      }
                    });
                  }

                  setClinicValues(prev => ({
                    ...prev,
                    ClinicAddress: data.description,
                    Coordinates: [lng, lat],
                    City: city || prev.City,
                    FloorBuilding: floorBuilding || prev.FloorBuilding,
                    Landmark: landmark || prev.Landmark,
                  }));
                }}
                query={{
                  key: 'AIzaSyAPU382OLGpInSRf3hnTs8Z62bxaGDtXh4',
                  language: 'en',
                }}
                keyboardShouldPersistTaps="handled"
                listElevated={true}
                isRowScrollable={false}
                styles={{
                  textInputContainer: {
                    width: '100%',
                    borderBottomWidth: 1,
                    borderBottomColor: clinicValues?.ClinicAddress?.length >= 3 ? '#10B981' : '#D1D5DB',
                    paddingBottom: 0,
                    backgroundColor: 'transparent',
                  },
                  textInput: {
                    height: 48,
                    fontSize: textScale(18),
                    fontWeight: '500',
                    color: colorScheme === 'light' ? 'black' : 'white',
                    backgroundColor: 'transparent',
                    paddingLeft: 0,
                    margin: 0,
                    letterSpacing: 0.3,
                  },
                  listView: {
                    backgroundColor: colorScheme === 'light' ? 'white' : appColors.black,
                    position: 'absolute',
                    top: 50,
                    width: '100%',
                    zIndex: 1000,
                    elevation: 5,
                    borderRadius: 8,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.25,
                    shadowRadius: 3.84,
                  },
                  description: {
                    color: colorScheme === 'light' ? 'black' : 'white',
                  },
                  row: {
                    backgroundColor: 'transparent',
                  }
                }}
                textInputProps={{
                  placeholderTextColor: colorScheme === 'light' ? '#9CA3AF' : '#6B7280',
                  onChangeText: (text) => {
                    clearMessages();
                    setClinicValues({ ...clinicValues, ClinicAddress: text });
                  },
                  editable: !isClinicLimitReached
                }}
                enablePoweredByContainer={false}
              />
            </View>

            <CommonTextInput
              label="Floor/Building"
              value={clinicValues?.FloorBuilding}
              sucess={clinicValues?.FloorBuilding?.length >= 2}
              editable={!isClinicLimitReached}
              onChangeText={e => {
                clearMessages();
                setClinicValues({ ...clinicValues, FloorBuilding: e });
              }}
              style={{ width: '100%', maxWidth: '100%' }}
            />

            <CommonTextInput
              label="Landmark"
              value={clinicValues?.Landmark}
              sucess={clinicValues?.Landmark?.length >= 2}
              editable={!isClinicLimitReached}
              onChangeText={e => {
                clearMessages();
                setClinicValues({ ...clinicValues, Landmark: e });
              }}
              style={{ width: '100%', maxWidth: '100%' }}
            />

            <CommonTextInput
              label="City"
              value={clinicValues?.City}
              sucess={clinicValues?.City?.length >= 2}
              editable={!isClinicLimitReached}
              onChangeText={e => {
                clearMessages();
                setClinicValues({ ...clinicValues, City: e });
              }}
              style={{ width: '100%', maxWidth: '100%' }}
            />

            {/* Stream Dropdown */}
            <View style={styles.dropdownContainer}>
              <TouchableOpacity
                style={[
                  styles.dropdownButton,
                  {
                    borderBottomColor:
                      clinicValues?.Stream?.length >= 2
                        ? appColors?.green
                        : appColors?.loaderColor,
                    opacity: isClinicLimitReached ? 0.5 : 1,
                  },
                ]}
                onPress={() =>
                  !isClinicLimitReached && setShowStreamDropdown(!showStreamDropdown)
                }
              >
                <Text
                  style={[
                    styles.dropdownText,
                    {
                      color: clinicValues?.Stream
                        ? colorScheme === 'light'
                          ? 'black'
                          : 'white'
                        : colorScheme === 'light'
                          ? '#9CA3AF'
                          : '#6B7280',
                    },
                  ]}
                >
                  {clinicValues?.Stream || 'Stream'}
                </Text>
                <Text style={styles.dropdownArrow}>
                  {showStreamDropdown ? '▲' : '▼'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Error and Success Messages */}
          {errorMessage ? (
            <View style={styles.messageContainer}>
              <Text style={[styles.errorText, { color: '#EF4444' }]}>
                {errorMessage}
              </Text>
            </View>
          ) : null}

          {successMessage ? (
            <View style={styles.messageContainer}>
              <Text style={[styles.successText, { color: '#10B981' }]}>
                {successMessage}
              </Text>
            </View>
          ) : null}

          <View style={styles.buttonContainer}>
            <View style={styles.buttonRow}>
              <CommonButton
                buttonText={
                  isLoading
                    ? 'Confirm'
                    : isClinicLimitReached
                      ? 'Clinic Limit Reached'
                      : 'Confirm'
                }
                onPress={() => {
                  if (!isLoading && isFormValid()) {
                    add_clinicProcess();
                  }
                }}
                disabled={isLoading || !isFormValid()}
                style={[
                  styles.confirmButton,
                  {
                    opacity: isFormValid() ? 1 : 0.5,
                    backgroundColor: isFormValid()
                      ? appColors?.blue
                      : appColors?.loaderColor,
                  },
                ]}
              />
            </View>
          </View>
        </View>
      </KeyboardAwareScrollView>

      {/* Dropdown Modal (Clinic Type) */}
      <Modal
        visible={showDropdown}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowDropdown(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowDropdown(false)}
        >
          <View
            style={[
              styles.dropdownModal,
              {
                backgroundColor:
                  colorScheme === 'light' ? '#FFFFFF' : '#2C2C2C',
              },
            ]}
          >
            <View style={styles.dropdownHandle} />
            <Text
              style={[
                styles.dropdownTitle,
                { color: colorScheme === 'light' ? '#0F172A' : '#FFFFFF' },
              ]}
            >
              Select Clinic Type
            </Text>
            <FlatList
              data={clinicTypeOptions}
              keyExtractor={item => item}
              renderItem={({ item }) => {
                const isSelected = clinicValues?.ClinicType === item;
                const isDark = colorScheme !== 'light';
                return (
                  <TouchableOpacity
                    style={[
                      styles.dropdownItem,
                      {
                        backgroundColor: isSelected
                          ? isDark
                            ? 'rgba(139, 92, 246, 0.25)'
                            : '#F3E8FF'
                          : isDark
                            ? '#212121'
                            : '#F8FAFC',
                        borderColor: isSelected
                          ? appColors?.purple || '#8B5CF6'
                          : isDark
                            ? '#3A3A3A'
                            : '#E2E8F0',
                        borderWidth: isSelected ? 2 : 1,
                      },
                    ]}
                    onPress={() => {
                      clearMessages();
                      setClinicValues({ ...clinicValues, ClinicType: item });
                      setShowDropdown(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownItemText,
                        {
                          color: isSelected
                            ? isDark
                              ? '#C084FC'
                              : '#7E22CE'
                            : isDark
                              ? '#F1F5F9'
                              : '#1E293B',
                        },
                      ]}
                    >
                      {item}
                    </Text>
                    {isSelected && (
                      <Text
                        style={{
                          fontSize: textScale(16),
                          fontWeight: 'bold',
                          color: appColors?.purple || '#8B5CF6',
                        }}
                      >
                        ✓
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Stream Dropdown Modal */}
      <Modal
        visible={showStreamDropdown}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowStreamDropdown(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowStreamDropdown(false)}
        >
          <View
            style={[
              styles.dropdownModal,
              {
                backgroundColor:
                  colorScheme === 'light' ? '#FFFFFF' : '#2C2C2C',
              },
            ]}
          >
            <View style={styles.dropdownHandle} />
            <Text
              style={[
                styles.dropdownTitle,
                { color: colorScheme === 'light' ? '#0F172A' : '#FFFFFF' },
              ]}
            >
              Select Stream
            </Text>
            <FlatList
              data={Array.isArray(streamState) ? streamState : []}
              keyExtractor={item => item?._id || item?.id ? String(item?._id || item?.id) : Math.random().toString()}
              renderItem={({ item }) => {
                const isSelected = clinicValues?.Stream === item?.name;
                const isDark = colorScheme !== 'light';
                return (
                  <TouchableOpacity
                    style={[
                      styles.dropdownItem,
                      {
                        backgroundColor: isSelected
                          ? isDark
                            ? 'rgba(139, 92, 246, 0.25)'
                            : '#F3E8FF'
                          : isDark
                            ? '#212121'
                            : '#F8FAFC',
                        borderColor: isSelected
                          ? appColors?.purple || '#8B5CF6'
                          : isDark
                            ? '#3A3A3A'
                            : '#E2E8F0',
                        borderWidth: isSelected ? 2 : 1,
                      },
                    ]}
                    onPress={() => {
                      clearMessages();
                      setClinicValues({
                        ...clinicValues,
                        Stream: item?.name,
                        StreamId: item?._id || item?.id
                      });
                      setShowStreamDropdown(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownItemText,
                        {
                          color: isSelected
                            ? isDark
                              ? '#C084FC'
                              : '#7E22CE'
                            : isDark
                              ? '#F1F5F9'
                              : '#1E293B',
                        },
                      ]}
                    >
                      {item?.name}
                    </Text>
                    {isSelected && (
                      <Text
                        style={{
                          fontSize: textScale(16),
                          fontWeight: 'bold',
                          color: appColors?.purple || '#8B5CF6',
                        }}
                      >
                        ✓
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </ScreenWrapper>
  );
};

export default ClinicDetails;

const styles = StyleSheet.create({
  scrollViewContent: {
    paddingBottom: 20,
  },
  scrollViewStyle: {
    flex: 1,
    paddingHorizontal: '10%',
    paddingTop: 28,
  },
  headerContainer: {
    marginTop: 10,
    flex: 0.2,
  },
  titleText: {
    fontSize: textScale(37),
    fontWeight: 'bold',
  },
  subtitleText: {
    fontSize: textScale(16),
    fontWeight: '400',
    color: '#C0C0C0',
    marginTop: '4%',
    lineHeight: 22,
  },
  formContainer: {
    flex: 9,
  },
  inputContainer: {
    flex: 1,
  },
  buttonContainer: {
    marginTop: '15%',
    width: '100%',
    flex: 0.2,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dropdownContainer: {
    height: 75,
  },
  dropdownButton: {
    height: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    paddingBottom: 12,
    marginTop: '8%',
    width: '100%',
  },
  dropdownText: {
    fontSize: textScale(18),
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  dropdownArrow: {
    fontSize: textScale(16),
    color: '#9CA3AF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  dropdownModal: {
    width: '100%',
    maxHeight: 380,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingBottom: 30,
    paddingHorizontal: 20,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  dropdownHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#94A3B8',
    alignSelf: 'center',
    marginBottom: 16,
  },
  dropdownTitle: {
    fontSize: textScale(18),
    fontWeight: '700',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  dropdownItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownItemText: {
    fontSize: textScale(16),
    fontWeight: '600',
  },
  messageContainer: {
    marginTop: '5%',
    paddingHorizontal: '5%',
  },
  errorText: {
    fontSize: textScale(14),
    fontWeight: '500',
    textAlign: 'center',
  },
  successText: {
    fontSize: textScale(14),
    fontWeight: '500',
    textAlign: 'center',
  },
  confirmButton: {
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
});
