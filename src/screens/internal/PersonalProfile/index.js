import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal,
  FlatList,
  Animated,
  Image,
  ActivityIndicator,
} from "react-native";
import React, { useEffect, useState, useRef } from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import KeyboardToolbar from "../../../components/KeyboardToolbar";
import { appColors } from "../../../utils/appColors";
import CommonHeader from "../../../components/CommonHeader";
import DatePicker from "react-native-date-picker";
import moment from "moment";
import RightButton from "../../../components/RightButton/RightButton";
import { useSelector, useDispatch } from "react-redux";
import { getStreamHit, getSpecialityHit, getDegreeHit } from "../../../features/lookup/lookupSlice";
import { SubmitProfileHit, getProfileHit, ProfilePercentage, sendEmailOtpHit, verifyEmailOtpHit, updateContactHit } from "../../../features/profile/profileSlice";
import { addSpecialty, addMembership, updateProfileDraft, addEducation } from "../../../features/doctor/doctorSlice";
import { textScale } from "../../../utils/responsiveStyle";
import { useIsFocused } from "@react-navigation/native";
import { BlurView } from "@react-native-community/blur";
import { AppStorage } from "../../../utils/mmkvStorage";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { getTimeBasedHeaderColor } from "../../../utils/timeColorHelper";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { imagePath } from "../../../utils/imagePath";
import Svg, { Path, Line } from "react-native-svg";

const styles = StyleSheet.create({
  headerContainer: {
    paddingBottom: 20,
  },
  profileCompleteSection: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  profileCompleteText: {
    fontSize: textScale(16),
    fontWeight: "600",
    color: "#fff",
    marginBottom: 2,
  },
  progressBarContainer: {
    height: 12,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    borderRadius: 6,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressBar: {
    height: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 6,
  },
  progressTextContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    position: "relative",
    height: 20,
  },
  progressPercentage: {
    fontSize: textScale(14),
    color: "#fff",
    fontWeight: "500",
  },
  progressMax: {
    fontSize: textScale(14),
    color: "#fff",
    fontWeight: "500",
    textAlign: "right",
  },
  scrollContainer: {
    padding: 30,
    paddingBottom: 100,
  },
  fieldContainer: {
    marginBottom: 18,
  },
  fieldLabel: {
    fontSize: textScale(12),
    fontWeight: "500",
    color: "#94A3B8",
    marginBottom: 2,
  },
  fieldInputContainer: {
    borderBottomWidth: 1,
    borderBottomColor: "#CBD5E1",
    paddingBottom: 4,
    position: "relative",
  },
  animatedLabelContainer: {
    position: "absolute",
    left: 0,
    top: 8,
    zIndex: 1,
  },
  animatedLabel: {
    fontSize: textScale(12),
    fontWeight: "600",
  },
  fieldInput: {
    fontSize: textScale(16),
    fontWeight: "600",
    paddingVertical: Platform.OS === "android" ? 0 : 2,
    paddingLeft: 3,
    minHeight: 32,
    includeFontPadding: false,
  },
  dualContactContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  addContactButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
  },
  addContactText: {
    color: "#fff",
    fontSize: textScale(18),
    fontWeight: "bold",
  },
  additionalContactsContainer: {
    marginTop: 10,
  },
  additionalContactRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 10,
  },
  removeContactButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#FF3B30",
    justifyContent: "center",
    alignItems: "center",
  },
  removeContactText: {
    color: "#fff",
    fontSize: textScale(16),
    fontWeight: "bold",
  },
  errorText: {
    color: "#FF3B30",
    fontSize: textScale(12),
    marginTop: 4,
    marginLeft: 4,
  },
  errorInputContainer: {
    borderBottomWidth: 1,
    borderBottomColor: "#FF3B30",
    paddingBottom: 8,
  },
  aboutInputContainer: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    minHeight: 100,
  },
  aboutInput: {
    fontSize: textScale(16),
    textAlignVertical: "top",
    minHeight: 80,
  },
  characterCounter: {
    fontSize: textScale(12),
    color: "#9E9E9E",
    textAlign: "right",
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "80%",
    maxHeight: "60%",
    backgroundColor: "#FFF",
    borderRadius: 12,
    overflow: "hidden",
  },
  modalHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: textScale(18),
    fontWeight: "600",
    color: "#000",
  },
  modalCloseButton: {
    padding: 4,
  },
  modalCloseText: {
    fontSize: textScale(24),
    color: "#666",
    fontWeight: "300",
  },
  modalItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  modalItemSelected: {
    backgroundColor: "#F0F8FF",
  },
  modalItemText: {
    fontSize: textScale(16),
    color: "#000",
  },
  modalItemTextSelected: {
    color: "#007AFF",
    fontWeight: "600",
  },
});

const FloatingDropdownField = ({
  label,
  value,
  hasError = false,
  errorMessage = null,
  disabled = false,
  onPress,
}) => {
  const isFilled = value !== null && value !== undefined && String(value).trim().length > 0;
  const animatedValue = useRef(new Animated.Value(isFilled ? 1 : 0)).current;
  const { colorScheme } = useAppCommonDataProvider();

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: isFilled ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [isFilled]);

  const labelTop = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0],
  });

  const labelFontSize = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [textScale(15), textScale(12)],
  });

  const labelColor = hasError ? "#FF3B30" : "#9CA3AF";
  const answerTextColor =
    colorScheme === "light"
      ? "#000"
      : colorScheme === "dark" || colorScheme === "justDark"
        ? "#FFF"
        : "#000";

  return (
    <View style={[styles.fieldContainer, { paddingTop: 18, position: "relative" }]}>
      <Animated.Text
        style={[
          styles.fieldLabel,
          {
            position: "absolute",
            left: 0,
            top: labelTop,
            fontSize: labelFontSize,
            color: labelColor,
            zIndex: 1,
          },
        ]}
        pointerEvents="none"
      >
        {label}
      </Animated.Text>
      <TouchableOpacity
        activeOpacity={0.7}
        disabled={disabled}
        style={{ opacity: disabled ? 0.5 : 1 }}
        onPress={onPress}
      >
        <View
          style={[
            styles.fieldInputContainer,
            hasError && styles.errorInputContainer,
          ]}
        >
          <Text
            style={[
              styles.fieldInput,
              { color: answerTextColor, fontWeight: "bold" },
            ]}
          >
            {isFilled ? value : ""}
          </Text>
        </View>
      </TouchableOpacity>
      {hasError && errorMessage ? (
        <Text style={styles.errorText}>{errorMessage}</Text>
      ) : null}
    </View>
  );
};

const RenderField = ({
  textInputId,
  label,
  value = null,
  editable = false,
  profileData,
  setProfileData,
  validationErrors,
  setValidationErrors,
  keyboardType = "default",
  multiline = false,
  numberOfLines = 1,
  onPress = null,
  placeholder = null,
  placeholderTextColor = "#9E9E9E",
  onChangeText = null,
  setIsProfileSaved = null,
  isVerified = false,
  onVerifyPress = null,
  isVerifying = false,
  verifiedEmailRef = null,
  setIsEmailVerified = null,
}) => {
  const dispatch = useDispatch();
  const fieldValue = value ?? (profileData && profileData[textInputId]) ?? "";
  const hasError = validationErrors && validationErrors[textInputId];
  const { colorScheme } = useAppCommonDataProvider();
  const [isFocused, setIsFocused] = useState(false);

  const isFilled = fieldValue !== null && fieldValue !== undefined && String(fieldValue).trim().length > 0;
  const isFloating = isFocused || isFilled;
  const animatedValue = useRef(new Animated.Value(isFloating ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: isFloating ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [isFloating]);

  const handleChangeText = (newValue) => {
    if (onChangeText) {
      onChangeText(newValue);
      if (setIsProfileSaved) setIsProfileSaved(false);
      return;
    }
    let formattedValue = newValue;
    if (textInputId === "firstName" || textInputId === "lastName") {
      formattedValue = formatName(newValue);
    } else if (textInputId === "email") {
      formattedValue = newValue.toLowerCase().trim();
      if (verifiedEmailRef?.current && setIsEmailVerified) {
        if (formattedValue !== verifiedEmailRef.current) {
          setIsEmailVerified(false);
        } else {
          setIsEmailVerified(true);
        }
      }
    }

    setProfileData((prev) => ({ ...prev, [textInputId]: formattedValue }));
    if (setIsProfileSaved) {
      setIsProfileSaved(false);
    }
    if (dispatch) {
      dispatch(updateProfileDraft({ [textInputId]: formattedValue }));
    }
    if (hasError && setValidationErrors) {
      setValidationErrors((prev) => ({ ...prev, [textInputId]: "" }));
    }
  };

  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const labelColor = hasError ? "#FF3B30" : "#9CA3AF";
  const answerTextColor = isDark ? "#F8FAFC" : "#0F172A";

  const labelTop = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [multiline ? 16 : 20, 0],
  });

  const labelFontSize = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [textScale(15), textScale(12)],
  });

  const content = (
    <View style={[styles.fieldContainer, { paddingTop: 18, position: "relative" }]}>
      <Animated.Text
        style={[
          styles.fieldLabel,
          {
            position: "absolute",
            left: 0,
            top: labelTop,
            fontSize: labelFontSize,
            color: labelColor,
            zIndex: 1,
          },
        ]}
        pointerEvents="none"
      >
        {label}
      </Animated.Text>
      <View
        style={[
          styles.fieldInputContainer,
          hasError && styles.errorInputContainer,
          multiline && styles.aboutInputContainer,
          { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
        ]}
      >
        {multiline && !editable ? (
          <Text
            style={[
              styles.fieldInput,
              { color: answerTextColor, fontWeight: 'bold', lineHeight: 22, flex: 1 },
              styles.aboutInput,
            ]}
          >
            {fieldValue || ""}
          </Text>
        ) : (
          <TextInput
            style={[
              styles.fieldInput,
              { color: answerTextColor, fontWeight: 'bold', flex: 1 },
              multiline && styles.aboutInput,
            ]}
            value={fieldValue}
            onChangeText={handleChangeText}
            editable={editable}
            placeholder=""
            placeholderTextColor="transparent"
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            returnKeyType="done"
            keyboardType={keyboardType}
            multiline={multiline}
            numberOfLines={numberOfLines}
            textAlignVertical={multiline ? "top" : "center"}
            pointerEvents={onPress ? "none" : "auto"}
          />
        )}
        {isVerified && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#E8F5E9",
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 12,
              marginLeft: 8,
            }}
          >
            <Text style={{ color: "#2E7D32", fontSize: textScale(12), fontWeight: "700", marginRight: 3 }}>✓</Text>
            <Text style={{ color: "#2E7D32", fontSize: textScale(12), fontWeight: "600" }}>Verified</Text>
          </View>
        )}
        {!isVerified && onVerifyPress && fieldValue?.trim()?.length > 0 && (
          <TouchableOpacity
            onPress={onVerifyPress}
            disabled={isVerifying}
            style={{
              backgroundColor: "#007AFF",
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 14,
              marginLeft: 8,
            }}
          >
            <Text style={{ color: "#FFF", fontSize: textScale(12), fontWeight: "600" }}>
              {isVerifying ? "Sending..." : "Verify"}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      {hasError && <Text style={styles.errorText}>{hasError}</Text>}
      {multiline && (
        <Text style={styles.characterCounter}>
          {fieldValue?.length || 0}/2000 characters
        </Text>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.7} onPress={onPress}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
};

const ItemSelector = ({
  label,
  fieldKey,
  value,
  item,
  profileData,
  setProfileData,
  validationErrors,
  setValidationErrors,
  onStreamSelect,
  onStreamChange,
  navigation,
  setIsProfileSaved = null,
}) => {
  const dispatch = useDispatch();
  const [modalVisible, setModalVisible] = useState(false);
  const hasError = validationErrors && validationErrors[fieldKey];
  const { colorScheme } = useAppCommonDataProvider();

  const isFilled = value !== null && value !== undefined && String(value).trim().length > 0;
  const animatedValue = useRef(new Animated.Value(isFilled ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: isFilled ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [isFilled]);

  const labelTop = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0],
  });

  const labelFontSize = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [textScale(15), textScale(12)],
  });

  const validItems = Array.isArray(item) ? item : [];
  const textColor =
    colorScheme === "light"
      ? "#000"
      : colorScheme === "dark"
        ? "#FFF"
        : colorScheme === "justDark"
          ? "#FFF"
          : "#000";

  const handleSelect = (selectedValue) => {
    if (setIsProfileSaved) setIsProfileSaved(false);
    if (fieldKey === "stream") {
      const currentStream = profileData?.streamDetails?.[0];
      if (currentStream !== selectedValue) {
        if (onStreamChange) onStreamChange();
        dispatch(addEducation([]));
        if (navigation?.setParams) {
          navigation.setParams({ selectedDegree: undefined, degreeId: undefined });
        }
      }
      setProfileData({ ...profileData, streamDetails: [selectedValue] });
      if (onStreamSelect) {
        const selectedItem = validItems.find((item) => item.value === selectedValue);
        if (selectedItem && selectedItem.key) {
          onStreamSelect(selectedItem.key);
        }
      }
    } else {
      setProfileData({ ...profileData, [fieldKey]: selectedValue });
    }

    if (hasError && setValidationErrors) {
      setValidationErrors((prev) => ({ ...prev, [fieldKey]: "" }));
    }
    setModalVisible(false);
  };

  return (
    <View style={[styles.fieldContainer, { paddingTop: 18, position: "relative" }]}>
      <Animated.Text
        style={[
          styles.fieldLabel,
          {
            position: "absolute",
            left: 0,
            top: labelTop,
            fontSize: labelFontSize,
            color: hasError ? "#FF3B30" : "#9CA3AF",
            zIndex: 1,
          },
        ]}
        pointerEvents="none"
      >
        {label}
      </Animated.Text>

      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => setModalVisible(true)}
      >
        <View style={[styles.fieldInputContainer, hasError && styles.errorInputContainer]}>
          <Text style={[styles.fieldInput, { color: textColor, fontWeight: "bold" }]}>
            {isFilled ? value : ""}
          </Text>
        </View>
      </TouchableOpacity>
      {hasError && <Text style={styles.errorText}>{hasError}</Text>}

      {/* Custom Modal Picker */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <View
            style={[
              styles.modalContainer,
              {
                backgroundColor:
                  colorScheme === "light"
                    ? "#FFF"
                    : colorScheme === "dark"
                      ? "#2C2C2C"
                      : colorScheme === "justDark"
                        ? "#1C1C1C"
                        : "#FFF",
              },
            ]}
            onStartShouldSetResponder={() => true}
          >
            <View
              style={[
                styles.modalHeader,
                {
                  borderBottomColor:
                    colorScheme === "light" ? "#E0E0E0" : "#454545",
                },
              ]}
            >
              <Text
                style={[
                  styles.modalTitle,
                  {
                    color:
                      colorScheme === "light"
                        ? "#000"
                        : colorScheme === "dark"
                          ? "#FFF"
                          : colorScheme === "justDark"
                            ? "#FFF"
                            : "#000",
                  },
                ]}
              >
                {label}
              </Text>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setModalVisible(false)}
              >
                <Text
                  style={[
                    styles.modalCloseText,
                    {
                      color:
                        colorScheme === "light"
                          ? "#666"
                          : colorScheme === "dark"
                            ? "#AAA"
                            : colorScheme === "justDark"
                              ? "#AAA"
                              : "#666",
                    },
                  ]}
                >
                  ×
                </Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={validItems}
              keyExtractor={(item, index) => `${item.value}-${index}`}
              renderItem={({ item }) => {
                const isSelected = value === item.value;
                return (
                  <TouchableOpacity
                    style={[
                      styles.modalItem,
                      isSelected && styles.modalItemSelected,
                      {
                        borderBottomColor:
                          colorScheme === "light" ? "#F0F0F0" : "#3C3C3C",
                        backgroundColor: isSelected
                          ? colorScheme === "light"
                            ? "#F0F8FF"
                            : "#1E3A5F"
                          : "transparent",
                      },
                    ]}
                    onPress={() => handleSelect(item.value)}
                  >
                    <Text
                      style={[
                        styles.modalItemText,
                        isSelected && styles.modalItemTextSelected,
                        {
                          color: isSelected
                            ? "#007AFF"
                            : colorScheme === "light"
                              ? "#000"
                              : colorScheme === "dark"
                                ? "#FFF"
                                : colorScheme === "justDark"
                                  ? "#FFF"
                                  : "#000",
                        },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

// Indian mobile number validation function
const validateIndianMobileNumber = (number) => {
  if (!number) return { isValid: false, message: "Mobile number is required" };

  // Remove all non-digit characters except + at the beginning
  let cleanNumber = number.replace(/[^\d+]/g, "");

  // Handle different input formats
  let mobileNumber = "";

  if (cleanNumber.startsWith("+91")) {
    // Format: +91xxxxxxxxxx
    mobileNumber = cleanNumber.substring(3);
  } else if (cleanNumber.startsWith("91") && cleanNumber.length === 12) {
    // Format: 91xxxxxxxxxx
    mobileNumber = cleanNumber.substring(2);
  } else if (cleanNumber.length === 10) {
    // Format: xxxxxxxxxx
    mobileNumber = cleanNumber;
  } else {
    return {
      isValid: false,
      message: "Invalid format. Use +91 followed by 10 digits",
    };
  }

  // Indian mobile number validation: 10 digits starting with 6, 7, 8, or 9
  const indianMobileRegex = /^[6-9]\d{9}$/;

  if (mobileNumber.length === 0) {
    return { isValid: false, message: "Mobile number is required" };
  }

  if (mobileNumber.length !== 10) {
    return {
      isValid: false,
      message: "Mobile number must be 10 digits after +91",
    };
  }

  if (!indianMobileRegex.test(mobileNumber)) {
    return {
      isValid: false,
      message: "Invalid Indian mobile number. Must start with 6, 7, 8, or 9",
    };
  }

  return {
    isValid: true,
    message: "",
    formattedNumber: `+91 ${mobileNumber}`,
    cleanNumber: mobileNumber,
  };
};

// Format mobile number utility (Indian format: +91 XXXXXXXXXX)
const formatMobileNumber = (value) => {
  if (!value || typeof value !== "string") return "";
  let trimmed = value.trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("+")) {
    trimmed = trimmed.replace(/^\+9?1?\s*/, "");
  }

  let rawDigits = trimmed.replace(/\D/g, "");
  if (!rawDigits) return "";

  if (rawDigits.startsWith("0")) {
    rawDigits = rawDigits.substring(1);
  }

  if (rawDigits.startsWith("91") && rawDigits.length > 10) {
    rawDigits = rawDigits.substring(2);
  }

  const userDigits = rawDigits.substring(0, 10);
  if (!userDigits) return "";
  return `+91 ${userDigits}`;
};

// Comprehensive validation functions
const validateRequiredField = (value, fieldName) => {
  if (!value || value.toString().trim() === "") {
    return `${fieldName} is required`;
  }
  return "";
};

const validateName = (name, fieldName) => {
  if (!name || name.trim() === "") {
    return `${fieldName} is required`;
  }
  if (name.trim().length < 2) {
    return `${fieldName} must be at least 2 characters`;
  }
  // Only letters, no spaces, no numbers
  if (!/^[a-zA-Z]+$/.test(name.trim())) {
    return `${fieldName} can only contain letters (no spaces or numbers)`;
  }
  return "";
};

// Format name with first letter capital, rest lowercase, no spaces/numbers
const formatName = (name) => {
  if (!name) return "";
  // Remove any non-letter characters
  const cleanName = name.replace(/[^a-zA-Z]/g, "");
  // Capitalize first letter, rest lowercase
  return cleanName.charAt(0).toUpperCase() + cleanName.slice(1).toLowerCase();
};

const validateDateOfBirth = (dob) => {
  if (!dob) {
    return "Date of birth is required";
  }
  const today = new Date();
  const birthDate = new Date(dob);
  const age = today.getFullYear() - birthDate.getFullYear();

  if (age < 20) {
    return "You must be at least 20 years old";
  }
  if (age > 100) {
    return "Please enter a valid date of birth";
  }
  return "";
};

const validatePincode = (pincode) => {
  if (!pincode || pincode.trim() === "") {
    return "Pincode is required";
  }
  const pincodeRegex = /^[1-9][0-9]{5}$/;
  if (!pincodeRegex.test(pincode.trim())) {
    return "Please enter a valid 6-digit pincode";
  }
  return "";
};

const validateExperience = (experience) => {
  if (!experience || experience.toString().trim() === "") {
    return "Years of experience is required";
  }
  const exp = parseInt(experience, 10);
  if (isNaN(exp) || exp < 0) {
    return "Please enter a valid number of years";
  }
  if (exp > 50) {
    return "Experience cannot exceed 50 years";
  }
  return "";
};

const validateAbout = (about) => {
  if (!about || about.trim() === "") {
    return "";
  }
  if (about.trim().length > 2000) {
    return "About section cannot exceed 2000 characters";
  }
  return "";
};

const validateEmail = (email) => {
  if (!email || email.trim() === "") {
    return "";
  }
  // Standard email regex pattern
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return "Please enter a valid email address";
  }
  // Check for common email format issues
  if (email.includes("..") || email.startsWith(".") || email.endsWith(".")) {
    return "Please enter a valid email address";
  }
  return "";
};

const PersonalProfile = ({ navigation, route }) => {
  const StreamState = useSelector((state) => state?.lookup?.stream?.data || state?.stream?.data);
  const SpecialityState = useSelector((state) => state?.lookup?.speciality || state?.speciality);
  const ProfileState = useSelector((state) => state?.profile?.profile?.data || state?.getProfile?.data);
  const ProfileLoading = useSelector((state) => state?.profile?.profile?.isLoading ?? state?.getProfile?.isLoading);
  const ProfileError = useSelector((state) => state?.profile?.profile?.isError ?? state?.getProfile?.isError);
  const doctorSpecialtyList = useSelector((state) => state?.doctor?.specialtyList || state?.SpecialtyList?.specialty || []);
  const doctorMembershipList = useSelector((state) => state?.doctor?.membershipList || []);
  const doctorEducationList = useSelector((state) => state?.doctor?.educationList || []);
  const profileDraft = useSelector((state) => state?.doctor?.profileDraft || {});

  // Sync selected specialties from Redux to local profileData state
  useEffect(() => {
    if (Array.isArray(doctorSpecialtyList) && doctorSpecialtyList.length > 0) {
      setProfileData((prev) => {
        if (JSON.stringify(prev.speciality) === JSON.stringify(doctorSpecialtyList)) return prev;
        return { ...prev, speciality: doctorSpecialtyList };
      });
    }
  }, [doctorSpecialtyList]);

  // Sync selected memberships from Redux to local profileData state
  useEffect(() => {
    if (Array.isArray(doctorMembershipList) && doctorMembershipList.length > 0) {
      setProfileData((prev) => {
        if (JSON.stringify(prev.professionalMembership) === JSON.stringify(doctorMembershipList)) return prev;
        return { ...prev, professionalMembership: doctorMembershipList };
      });
    }
  }, [doctorMembershipList]);

  // Import necessary hooks and utilities
  const { colorScheme, memberShip, headerColor } = useAppCommonDataProvider();
  const effectiveHeaderColor = headerColor || getTimeBasedHeaderColor();
  const { t } = useLocalization();
  const dispatch = useDispatch();

  // Sync memberShip from context to profileData
  useEffect(() => {
    if (Array.isArray(memberShip) && memberShip.length > 0) {
      setProfileData((prev) => {
        if (JSON.stringify(prev.professionalMembership) === JSON.stringify(memberShip)) return prev;
        return { ...prev, professionalMembership: memberShip };
      });
    }
  }, [memberShip]);

  // State variables
  const [isDegreeCleared, setIsDegreeCleared] = useState(false);
  const [dateVisible, setDateVisible] = useState(false);
  const [aboutModalVisible, setAboutModalVisible] = useState(false);
  const [tempAboutText, setTempAboutText] = useState("");

  // Email OTP verification states
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const verifiedEmailRef = useRef("");
  const [isEmailOtpModalVisible, setIsEmailOtpModalVisible] = useState(false);
  const [emailOtpDigits, setEmailOtpDigits] = useState(["", "", "", "", "", ""]);
  const [emailOtpTimer, setEmailOtpTimer] = useState(30);
  const [isSendingEmailOtp, setIsSendingEmailOtp] = useState(false);
  const [emailOtpLoading, setEmailOtpLoading] = useState(false);
  const emailOtpInputRefs = useRef([]);

  // Email OTP Countdown Timer effect
  useEffect(() => {
    let interval = null;
    if (isEmailOtpModalVisible && emailOtpTimer > 0) {
      interval = setInterval(() => {
        setEmailOtpTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isEmailOtpModalVisible, emailOtpTimer]);

  const handleSendEmailOtp = async () => {
    const emailToVerify = profileData?.email?.trim();
    const emailError = validateEmail(emailToVerify);
    if (!emailToVerify || emailError) {
      setValidationErrors((prev) => ({ ...prev, email: emailError || "Valid email is required" }));
      return;
    }
    setIsSendingEmailOtp(true);
    try {
      const res = await dispatch(sendEmailOtpHit(emailToVerify));
      setIsSendingEmailOtp(false);
      if (sendEmailOtpHit.fulfilled.match(res) || res?.meta?.requestStatus === "fulfilled") {
        setEmailOtpDigits(["", "", "", "", "", ""]);
        setEmailOtpTimer(30);
        setIsEmailOtpModalVisible(true);
      }
    } catch (err) {
      setIsSendingEmailOtp(false);
    }
  };

  const handleConfirmVerifyEmailOtp = async () => {
    const otpCode = emailOtpDigits.join("");
    if (otpCode.length < 6 || emailOtpLoading) return;
    setEmailOtpLoading(true);
    try {
      const res = await dispatch(verifyEmailOtpHit({ email: profileData?.email, otp: otpCode }));
      setEmailOtpLoading(false);
      if (verifyEmailOtpHit.fulfilled.match(res) || res?.meta?.requestStatus === "fulfilled") {
        if (profileData?.email) {
          verifiedEmailRef.current = profileData.email.trim().toLowerCase();
        }
        setIsEmailVerified(true);
        setIsEmailOtpModalVisible(false);
      }
    } catch (err) {
      setEmailOtpLoading(false);
    }
  };

  const handleResendEmailOtp = async () => {
    if (emailOtpTimer > 0) return;
    handleSendEmailOtp();
  };

  const handleEmailOtpChange = (value, index) => {
    const cleanValue = value.replace(/[^0-9]/g, "");
    if (cleanValue.length > 1) {
      const pastedDigits = cleanValue.split("").slice(0, 6);
      const newDigits = ["", "", "", "", "", ""];
      pastedDigits.forEach((d, i) => { newDigits[i] = d; });
      setEmailOtpDigits(newDigits);
      const targetIndex = Math.min(pastedDigits.length - 1, 5);
      emailOtpInputRefs.current[targetIndex]?.focus();
    } else {
      const newDigits = [...emailOtpDigits];
      newDigits[index] = cleanValue;
      setEmailOtpDigits(newDigits);
      if (cleanValue && index < 5) {
        emailOtpInputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleEmailOtpKeyPress = (key, index) => {
    if (key === "Backspace") {
      if (!emailOtpDigits[index] && index > 0) {
        const newDigits = [...emailOtpDigits];
        newDigits[index - 1] = "";
        setEmailOtpDigits(newDigits);
        emailOtpInputRefs.current[index - 1]?.focus();
      }
    }
  };
  const [validationErrors, setValidationErrors] = useState({
    firstName: "",
    lastName: "",
    email: "",
    personalContactNumber: "",
    clinicContactNumber: [],
    dob: "",
    state: "",
    city: "",
    pincode: "",
    homeAddress: "",
    latitude: "",
    longitude: "",
    gender: "",
    stream: "",
    degree: "",
    speciality: "",
    professionalMembership: "",
    yearsOfExperience: "",
    about: "",
  });
  const [profileData, setProfileData] = useState(() => {
    // Set default DOB to 25 years ago
    const defaultDob = new Date();
    defaultDob.setFullYear(defaultDob.getFullYear() - 25);

    return {
      email: "",
      dob: defaultDob,
      address: {
        state: "",
        city: "",
        pincode: "",
        homeAddress: "",
        coordinates: {
          latitude: "",
          longitude: "",
        },
      },
      personalContactNumber: "",
      gender: "",
      speciality: [],
      firstName: "",
      lastName: "",
      experience: "",
      clinicContactNumber: [],
      streamDetails: "",
      about: "",
    };
  });
  const isFocus = useIsFocused();
  const animatedProgress = useRef(new Animated.Value(0)).current;
  const isProfileInitialized = useRef(false);
  const [isProfileSaved, setIsProfileSaved] = useState(false);
  const [showPersonalLandline, setShowPersonalLandline] = useState(false);
  const [personalStdCode, setPersonalStdCode] = useState("");
  const [personalLandline, setPersonalLandline] = useState("");
  const [statusBarBackgroundColor, setStatusBarBackgroundColor] =
    useState(effectiveHeaderColor);

  const updateStatusBarBackgroundColor = () => {
    setStatusBarBackgroundColor(headerColor || getTimeBasedHeaderColor());
  };

  useEffect(() => {
    setStatusBarBackgroundColor(headerColor || getTimeBasedHeaderColor());
  }, [headerColor]);

  const formatAddressDisplay = (addr) => {
    if (!addr) return "";
    if (typeof addr === "string") return addr;
    const parts = [
      addr?.homeAddress || addr?.address,
      addr?.city,
      addr?.state,
      addr?.pincode || addr?.zipCode,
    ].filter(Boolean);
    return parts.join(", ");
  };

  // Profile completeness percentage calculation
  const getHeaderPercentage = () => {
    const hasFirstName = Boolean((profileData?.firstName || profileDraft?.firstName) && String(profileData?.firstName || profileDraft?.firstName).trim().length > 0);
    const hasLastName = Boolean((profileData?.lastName || profileDraft?.lastName) && String(profileData?.lastName || profileDraft?.lastName).trim().length > 0);
    const hasEmail = Boolean((profileData?.email || profileDraft?.email) && String(profileData?.email || profileDraft?.email).trim().length > 0);
    const hasDob = Boolean((profileData?.dob || profileDraft?.dob) && moment(profileData?.dob || profileDraft?.dob).isValid());
    const hasAbout = Boolean((profileData?.about || profileDraft?.about) && String(profileData?.about || profileDraft?.about).trim().length > 0);
    const hasExperience = Boolean((profileData?.experience || profileDraft?.experience) && String(profileData?.experience || profileDraft?.experience).trim().length > 0);
    const hasGender = Boolean((profileData?.gender || profileDraft?.gender) && String(profileData?.gender || profileDraft?.gender).trim().length > 0);
    const hasStream = Boolean(
      (profileData?.streamDetails && (Array.isArray(profileData.streamDetails) ? profileData.streamDetails.length > 0 : String(profileData.streamDetails).trim().length > 0)) ||
      (profileDraft?.streamDetails && (Array.isArray(profileDraft.streamDetails) ? profileDraft.streamDetails.length > 0 : String(profileDraft.streamDetails).trim().length > 0))
    );
    const hasSpeciality = Boolean(
      (profileData?.speciality && (Array.isArray(profileData.speciality) ? profileData.speciality.length > 0 : String(profileData.speciality).trim().length > 0)) ||
      (profileDraft?.speciality && (Array.isArray(profileDraft.speciality) ? profileDraft.speciality.length > 0 : String(profileDraft.speciality).trim().length > 0)) ||
      (Array.isArray(doctorSpecialtyList) && doctorSpecialtyList.length > 0)
    );
    const hasAddress = Boolean(
      profileData?.address?.state ||
      profileData?.address?.city ||
      profileData?.address?.homeAddress ||
      profileData?.address?.address ||
      profileDraft?.address?.state
    );
    const hasPersonalContact = Boolean((profileData?.personalContactNumber || profileDraft?.personalContactNumber) && String(profileData?.personalContactNumber || profileDraft?.personalContactNumber).trim().length > 0);
    const hasDegree = Boolean(
      (Array.isArray(doctorEducationList) && doctorEducationList.length > 0) ||
      route?.params?.selectedDegree ||
      (!isDegreeCleared && ProfileState?.degreeDetails?.[0]?.name) ||
      (!isDegreeCleared && Array.isArray(ProfileState?.degreeDetails) && ProfileState.degreeDetails.length > 0)
    );
    const hasMembership = Boolean(
      (Array.isArray(profileData?.professionalMembership) && profileData.professionalMembership.length > 0) ||
      (Array.isArray(doctorMembershipList) && doctorMembershipList.length > 0) ||
      (Array.isArray(memberShip) && memberShip.length > 0) ||
      ProfileState?.specialityDetails?.[0]?.name ||
      ProfileState?.professionalMembershipDetails?.[0]?.name
    );

    const fieldsToTrack = [
      hasFirstName,
      hasLastName,
      hasEmail,
      hasDob,
      hasAbout,
      hasExperience,
      hasGender,
      hasStream,
      hasSpeciality,
      hasAddress,
      hasPersonalContact,
      hasDegree,
      hasMembership,
    ];

    const filledCount = fieldsToTrack.filter(Boolean).length;
    return filledCount / fieldsToTrack.length;
  };

  // Animate progress bar when percentage changes
  useEffect(() => {
    const targetPercentage = getHeaderPercentage();
    Animated.timing(animatedProgress, {
      toValue: targetPercentage,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [profileData, route?.params?.progressValue, animatedProgress]);

  useEffect(() => {
    const initializeProfile = async () => {
      if (isProfileInitialized.current) return;
      if (!ProfileLoading && ProfileState) {
        console.log("Initializing profile data. ProfileState:", JSON.stringify(ProfileState, null, 2));

        try {
          const hasProfile = ProfileState && typeof ProfileState === "object" && Object.keys(ProfileState).length > 0;

          let mobile = "";
          let currentProfile = {};

          if (hasProfile) {
            currentProfile = Array.isArray(ProfileState) ? ProfileState[0] : ProfileState;
            mobile = currentProfile?.mobile || currentProfile?.user?.mobile || currentProfile?.personalContactNumber || "";
          }

          // Fallback to AppStorage if mobile is empty
          if (!mobile) {
            try {
              const info = await AppStorage.getInfo();
              const profile = info ? (typeof info === 'string' ? JSON.parse(info) : info) : null;
              mobile = profile?.mobile || profile?.phone || profile?.user?.mobile || profile?.user?.phone || "";
            } catch (e) {
              console.log("Error reading AppStorage info for mobile:", e);
            }
          }

          const formattedMobile = mobile
            ? mobile.startsWith("+91")
              ? mobile
              : `+91 ${mobile}`
            : "";

          const personalContact = formattedMobile;

          const altMobileRaw = Array.isArray(currentProfile?.doctorProfile?.altMobile)
            ? currentProfile.doctorProfile.altMobile
            : Array.isArray(currentProfile?.altMobile)
              ? currentProfile.altMobile
              : [];

          const cleanMobileStr = mobile.replace(/\D/g, "");
          const filteredAltMobiles = altMobileRaw.filter(num => {
            const numStr = String(num).replace(/\D/g, "");
            return numStr && numStr !== cleanMobileStr;
          });

          let clinicContacts = filteredAltMobiles.map((num) =>
            String(num).startsWith("+91") ? String(num) : `+91 ${num}`
          );
          if (clinicContacts.length === 0 && altMobileRaw.length > 0) {
            clinicContacts = altMobileRaw.map((num) => String(num).startsWith("+91") ? String(num) : `+91 ${num}`);
          }

          // Safe access to nested address
          const address = currentProfile?.address || {};
          const coordinates = address?.coordinates || {};

          // Comprehensive extraction for firstName and lastName
          let extractedFirstName = "";
          let extractedLastName = "";

          const nameObj = currentProfile?.name || currentProfile?.user?.name || currentProfile?.doctorProfile?.name;
          if (nameObj && typeof nameObj === "object") {
            extractedFirstName = nameObj.firstName || nameObj.first || "";
            extractedLastName = nameObj.lastName || nameObj.last || "";
          } else if (typeof nameObj === "string" && nameObj.trim()) {
            const parts = nameObj.trim().split(/\s+/);
            extractedFirstName = parts[0] || "";
            extractedLastName = parts.slice(1).join(" ") || "";
          }

          if (!extractedFirstName) {
            extractedFirstName =
              currentProfile?.firstName ||
              currentProfile?.first ||
              currentProfile?.user?.firstName ||
              currentProfile?.user?.first ||
              currentProfile?.doctorProfile?.firstName ||
              "";
          }

          if (!extractedLastName) {
            extractedLastName =
              currentProfile?.lastName ||
              currentProfile?.last ||
              currentProfile?.user?.lastName ||
              currentProfile?.user?.last ||
              currentProfile?.doctorProfile?.lastName ||
              "";
          }

          // Extraction for Stream
          let streamNames = [];
          if (Array.isArray(currentProfile?.streamDetails) && currentProfile.streamDetails.length > 0) {
            streamNames = currentProfile.streamDetails
              .map((item) => resolveStreamName(item, StreamState, currentProfile))
              .filter(Boolean);
          } else if (currentProfile?.stream) {
            const sName = resolveStreamName(currentProfile.stream, StreamState, currentProfile);
            if (sName) streamNames = [sName];
          } else if (currentProfile?.doctorProfile?.stream) {
            const sName = resolveStreamName(currentProfile.doctorProfile.stream, StreamState, currentProfile);
            if (sName) streamNames = [sName];
          }

          // Extraction for Speciality
          let extractedSpeciality = [];
          if (Array.isArray(currentProfile?.specialityDetails) && currentProfile.specialityDetails.length > 0) {
            extractedSpeciality = currentProfile.specialityDetails
              .map((s) => resolveSpecialityItem(s, SpecialityState, currentProfile))
              .filter(Boolean);
          } else if (Array.isArray(currentProfile?.speciality)) {
            extractedSpeciality = currentProfile.speciality
              .map((s) => resolveSpecialityItem(s, SpecialityState, currentProfile))
              .filter(Boolean);
          } else if (typeof currentProfile?.speciality === "string" && currentProfile.speciality) {
            extractedSpeciality = [resolveSpecialityItem(currentProfile.speciality, SpecialityState, currentProfile)];
          }

          // Extraction for Education / Degree Details
          const rawDegreeDetails =
            currentProfile?.degreeDetails ||
            currentProfile?.doctorProfile?.degreeDetails ||
            currentProfile?.educationDetails ||
            currentProfile?.education;

          if (Array.isArray(rawDegreeDetails) && rawDegreeDetails.length > 0) {
            const fetchedEduList = rawDegreeDetails.map((item) => {
              const degreeName =
                item?.degree?.name || item?.name || item?.degreeName || (typeof item?.degree === 'string' ? item.degree : "") || "";
              const collegeName =
                item?.college?.name || item?.collegeName || item?.college || item?.university || "";
              const passingYear =
                item?.year || item?.passingYear || item?.completionYear || "";
              const degreeId = item?.degree?.id || item?.degree?._id || item?.id || item?._id || "";
              return {
                degree: degreeName,
                name: collegeName,
                year: passingYear,
                degreeId: degreeId,
              };
            }).filter((edu) => edu.degree || edu.name);

            if (fetchedEduList.length > 0) {
              dispatch(addEducation(fetchedEduList));
            }
          }

          // Extraction for Experience
          const rawExp =
            currentProfile?.experience ??
            currentProfile?.doctorProfile?.experience ??
            currentProfile?.yearsOfExperience;
          const extractedExperience =
            rawExp !== undefined && rawExp !== null ? String(rawExp) : "";

          // Extraction for Professional Membership
          let extractedMembership = [];
          const rawMembership =
            currentProfile?.professionalMembershipDetails ||
            currentProfile?.membershipDetails ||
            currentProfile?.professionalMembership ||
            currentProfile?.memberships ||
            currentProfile?.doctorProfile?.professionalMembership ||
            currentProfile?.doctorProfile?.membershipDetails;

          if (Array.isArray(rawMembership) && rawMembership.length > 0) {
            extractedMembership = rawMembership
              .map((m) => (typeof m === "object" ? m?.name || m?.title || m?.label || m?.value || "" : String(m)))
              .filter(Boolean);
          } else if (typeof rawMembership === "string" && rawMembership.trim()) {
            extractedMembership = [rawMembership.trim()];
          }

          if (extractedMembership.length > 0) {
            dispatch(addMembership(extractedMembership));
            if (setMembership && typeof setMembership === 'function') {
              setMembership(extractedMembership);
            }
          }

          // Safely map profile data
          const updatedProfileData = {
            firstName: extractedFirstName,
            lastName: extractedLastName,
            gender: currentProfile?.doctorProfile?.gender || currentProfile?.gender || currentProfile?.user?.gender || "",
            dob: currentProfile?.doctorProfile?.dob || currentProfile?.dob || currentProfile?.user?.dob || "",
            about: currentProfile?.doctorProfile?.about || currentProfile?.about || "",
            experience: extractedExperience,
            personalContactNumber: personalContact,
            clinicContactNumber: clinicContacts,
            email: currentProfile?.user?.email || currentProfile?.email || currentProfile?.doctorProfile?.email || "",
            address: {
              address: address?.address || address?.homeAddress || (typeof currentProfile?.address === "string" ? currentProfile.address : "") || "",
              homeAddress: address?.homeAddress || address?.address || (typeof currentProfile?.address === "string" ? currentProfile.address : "") || "",
              city: address?.city || currentProfile?.city || "",
              state: address?.state || currentProfile?.state || "",
              pincode: address?.pincode || address?.zipCode || currentProfile?.pincode || "",
              coordinates: [
                coordinates?.longitude || coordinates?.[0] || 0,
                coordinates?.latitude || coordinates?.[1] || 0,
              ],
            },
            streamDetails: streamNames,
            speciality: extractedSpeciality,
            professionalMembership: extractedMembership,
          };

          console.log(
            "Updated profile data:",
            JSON.stringify(updatedProfileData, null, 2)
          );
          setProfileData((prev) => ({
            ...updatedProfileData,
            firstName: updatedProfileData.firstName || profileDraft?.firstName || prev?.firstName,
            lastName: updatedProfileData.lastName || profileDraft?.lastName || prev?.lastName,
            email: updatedProfileData.email || profileDraft?.email || prev?.email,
            personalContactNumber: updatedProfileData.personalContactNumber || profileDraft?.personalContactNumber || prev?.personalContactNumber,
            clinicContactNumber: (Array.isArray(updatedProfileData?.clinicContactNumber) && updatedProfileData.clinicContactNumber.length > 0)
              ? updatedProfileData.clinicContactNumber
              : (Array.isArray(profileDraft?.clinicContactNumber) && profileDraft.clinicContactNumber.length > 0)
                ? profileDraft.clinicContactNumber
                : (prev?.clinicContactNumber || []),
            dob: updatedProfileData.dob || profileDraft?.dob || prev?.dob,
            about: updatedProfileData.about || profileDraft?.about || prev?.about,
            experience: updatedProfileData.experience || profileDraft?.experience || prev?.experience,
            gender: updatedProfileData.gender || profileDraft?.gender || prev?.gender,
            streamDetails: (Array.isArray(updatedProfileData?.streamDetails) && updatedProfileData.streamDetails.length > 0)
              ? updatedProfileData.streamDetails
              : (Array.isArray(profileDraft?.streamDetails) && profileDraft.streamDetails.length > 0)
                ? profileDraft.streamDetails
                : (prev?.streamDetails || []),
            speciality: (Array.isArray(updatedProfileData?.speciality) && updatedProfileData.speciality.length > 0)
              ? updatedProfileData.speciality
              : (Array.isArray(profileDraft?.speciality) && profileDraft.speciality.length > 0)
                ? profileDraft.speciality
                : (prev?.speciality || []),
            professionalMembership: (Array.isArray(updatedProfileData?.professionalMembership) && updatedProfileData.professionalMembership.length > 0)
              ? updatedProfileData.professionalMembership
              : (Array.isArray(profileDraft?.professionalMembership) && profileDraft.professionalMembership.length > 0)
                ? profileDraft.professionalMembership
                : (Array.isArray(doctorMembershipList) && doctorMembershipList.length > 0)
                  ? doctorMembershipList
                  : (prev?.professionalMembership || []),
            address: {
              ...updatedProfileData.address,
              homeAddress: updatedProfileData.address?.homeAddress || profileDraft?.address?.homeAddress || prev?.address?.homeAddress,
              city: updatedProfileData.address?.city || profileDraft?.address?.city || prev?.address?.city,
              state: updatedProfileData.address?.state || profileDraft?.address?.state || prev?.address?.state,
              pincode: updatedProfileData.address?.pincode || profileDraft?.address?.pincode || prev?.address?.pincode,
            },
          }));
          setIsProfileSaved(true);
          isProfileInitialized.current = true;

          const isBackendVerified = Boolean(
            currentProfile?.isEmailVerified ??
            currentProfile?.user?.isEmailVerified ??
            currentProfile?.doctorProfile?.isEmailVerified ??
            currentProfile?.isVerified ??
            currentProfile?.user?.isVerified ??
            currentProfile?.doctorProfile?.isVerified ??
            currentProfile?.emailVerified ??
            currentProfile?.user?.emailVerified ??
            currentProfile?.doctorProfile?.emailVerified ??
            currentProfile?.isEmailVerify ??
            currentProfile?.user?.isEmailVerify ??
            currentProfile?.is_email_verified ??
            currentProfile?.user?.is_email_verified ??
            false
          );

          const currentEmailClean = (profileData?.email || updatedProfileData?.email || "").trim().toLowerCase();
          const isVerifiedForThisEmail = isBackendVerified || (verifiedEmailRef.current && currentEmailClean === verifiedEmailRef.current);

          if (isVerifiedForThisEmail) {
            if (currentEmailClean) {
              verifiedEmailRef.current = currentEmailClean;
            }
            setIsEmailVerified(true);
          }
        } catch (error) {
          console.error("Error processing ProfileState:", error);
        }
      }
    };

    initializeProfile();
  }, [ProfileState, ProfileLoading, StreamState]);

  // Sync email verification status from backend ProfileState whenever it updates (e.g. after Save / getProfileHit)
  useEffect(() => {
    if (ProfileState) {
      const currentProfile = Array.isArray(ProfileState) ? ProfileState[0] : ProfileState;
      const isBackendVerified = Boolean(
        currentProfile?.isEmailVerified ??
        currentProfile?.user?.isEmailVerified ??
        currentProfile?.doctorProfile?.isEmailVerified ??
        currentProfile?.isVerified ??
        currentProfile?.user?.isVerified ??
        currentProfile?.doctorProfile?.isVerified ??
        currentProfile?.emailVerified ??
        currentProfile?.user?.emailVerified ??
        currentProfile?.doctorProfile?.emailVerified ??
        currentProfile?.isEmailVerify ??
        currentProfile?.user?.isEmailVerify ??
        currentProfile?.is_email_verified ??
        currentProfile?.user?.is_email_verified ??
        false
      );

      const currentEmailClean = (profileData?.email || "").trim().toLowerCase();
      const isVerifiedForThisEmail = isBackendVerified || (verifiedEmailRef.current && currentEmailClean === verifiedEmailRef.current);

      if (isVerifiedForThisEmail) {
        if (currentEmailClean) {
          verifiedEmailRef.current = currentEmailClean;
        }
        setIsEmailVerified(true);
      }
    }
  }, [ProfileState, profileData?.email]);

  useEffect(() => {
    if (route?.params?.selectedStream) {
      setIsProfileSaved(false);
      setProfileData((prev) => ({
        ...prev,
        streamDetails: [route.params.selectedStream],
      }));
    }
  }, [route?.params?.selectedStream]);

  useEffect(() => {
    const getAddress = async () => {
      try {
        const address = (await AppStorage.getAddress()) || (await AppStorage.getKey("address"));
        if (address) {
          const addressParse = typeof address === "string" ? JSON.parse(address) : address;
          if (addressParse) {
            setProfileData((prev) => {
              const newHomeAddress = addressParse?.homeAddress || addressParse?.address || prev?.address?.homeAddress || "";
              const newState = addressParse?.state || prev?.address?.state || "";
              const newCity = addressParse?.city || prev?.address?.city || "";
              const newPincode = addressParse?.zipCode || addressParse?.pincode || prev?.address?.pincode || "";

              const isChanged =
                newHomeAddress !== (prev?.address?.homeAddress || "") ||
                newState !== (prev?.address?.state || "") ||
                newCity !== (prev?.address?.city || "") ||
                newPincode !== (prev?.address?.pincode || "");

              if (isChanged) {
                if (setIsProfileSaved) setIsProfileSaved(false);
                return {
                  ...prev,
                  address: {
                    ...prev?.address,
                    state: newState,
                    pincode: newPincode,
                    city: newCity,
                    homeAddress: newHomeAddress,
                    address: newHomeAddress,
                  },
                };
              }
              return prev;
            });
          }
        }
      } catch (err) {
        console.log("Error reading address from AppStorage:", err);
      }
    };

    if (isFocus) {
      getAddress();
    }
  }, [isFocus]);

  // // Dispatch actions to fetch data
  useEffect(() => {
    dispatch(getStreamHit());
    dispatch(getSpecialityHit());
    dispatch(getProfileHit());
  }, [dispatch]);

  // Debug ProfileState changes

  // Check if all required fields are filled
  const isAllFieldsFilled = () => {
    // Check basic compulsory fields
    const hasFirstName =
      (profileData?.firstName || profileDraft?.firstName) &&
      String(profileData?.firstName || profileDraft?.firstName).trim().length > 0;
    const hasLastName =
      (profileData?.lastName || profileDraft?.lastName) &&
      String(profileData?.lastName || profileDraft?.lastName).trim().length > 0;
    const hasDob = (profileData?.dob || profileDraft?.dob) && moment(profileData?.dob || profileDraft?.dob).isValid();
    const hasExperience =
      (profileData?.experience || profileDraft?.experience) &&
      String(profileData?.experience || profileDraft?.experience).trim().length > 0;
    const hasGender =
      (profileData?.gender || profileDraft?.gender) &&
      String(profileData?.gender || profileDraft?.gender).trim().length > 0;
    const hasStream =
      (profileData?.streamDetails?.[0] && String(profileData.streamDetails[0]).trim().length > 0) ||
      (profileDraft?.streamDetails?.[0] && String(profileDraft.streamDetails[0]).trim().length > 0);
    const hasSpeciality =
      (profileData?.speciality?.[0] && String(profileData.speciality[0]).trim().length > 0) ||
      (profileDraft?.speciality?.[0] && String(profileDraft.speciality[0]).trim().length > 0) ||
      (Array.isArray(doctorSpecialtyList) && doctorSpecialtyList.length > 0);
    const hasPersonalContact =
      (profileData?.personalContactNumber || profileDraft?.personalContactNumber) &&
      String(profileData?.personalContactNumber || profileDraft?.personalContactNumber).trim().length > 0;

    const hasDegree = Boolean(
      (Array.isArray(doctorEducationList) && doctorEducationList.length > 0) ||
      route?.params?.selectedDegree ||
      (!isDegreeCleared && ProfileState?.degreeDetails?.[0]?.name) ||
      (!isDegreeCleared && Array.isArray(ProfileState?.degreeDetails) && ProfileState.degreeDetails.length > 0)
    );

    return Boolean(
      hasFirstName &&
      hasLastName &&
      hasDob &&
      hasExperience &&
      hasGender &&
      hasStream &&
      hasSpeciality &&
      hasPersonalContact &&
      hasDegree
    );
  };

  const handleProfile = async () => {
    // Comprehensive validation
    let hasErrors = false;
    let newErrors = {
      firstName: "",
      lastName: "",
      email: "",
      personalContactNumber: "",
      clinicContactNumber: [],
      dob: "",
      state: "",
      city: "",
      pincode: "",
      homeAddress: "",
      latitude: "",
      longitude: "",
      gender: "",
      stream: "",
      degree: "",
      speciality: "",
      professionalMembership: "",
      yearsOfExperience: "",
      about: "",
    };

    // Validate all fields
    newErrors.firstName = validateName(profileData?.firstName, "First name");
    newErrors.lastName = validateName(profileData?.lastName, "Last name");
    newErrors.email = validateEmail(profileData?.email);
    newErrors.dob = validateDateOfBirth(profileData?.dob);

    // Address validation - non-compulsory / optional
    newErrors.state = "";
    newErrors.city = "";
    newErrors.pincode = "";
    newErrors.homeAddress = "";
    newErrors.latitude = "";
    newErrors.longitude = "";

    newErrors.gender = validateRequiredField(profileData?.gender, "Gender");

    // Stream validation
    const currentStream = profileData?.streamDetails?.[0] || profileDraft?.streamDetails?.[0];
    newErrors.stream = currentStream ? "" : "Please select your stream";

    // Degree validation
    const hasDegree = Boolean(
      (Array.isArray(doctorEducationList) && doctorEducationList.length > 0) ||
      route?.params?.selectedDegree ||
      (!isDegreeCleared && ProfileState?.degreeDetails?.[0]?.name) ||
      (!isDegreeCleared && Array.isArray(ProfileState?.degreeDetails) && ProfileState.degreeDetails.length > 0)
    );
    newErrors.degree = hasDegree ? "" : "Please select your degree";

    // Speciality validation
    const hasSpeciality = Boolean(
      (profileData?.speciality && profileData.speciality.length > 0) ||
      (profileDraft?.speciality && profileDraft.speciality.length > 0) ||
      (Array.isArray(doctorSpecialtyList) && doctorSpecialtyList.length > 0)
    );
    newErrors.speciality = hasSpeciality ? "" : "Please select your speciality";

    // Professional membership validation - non-compulsory / optional
    newErrors.professionalMembership = "";

    newErrors.yearsOfExperience = validateExperience(profileData?.experience);
    newErrors.about = validateAbout(profileData?.about);

    // Validate personal contact number
    const personalValidation = validateIndianMobileNumber(
      profileData?.personalContactNumber
    );
    if (!personalValidation.isValid) {
      newErrors.personalContactNumber = personalValidation.message;
      hasErrors = true;
    }

    // Validate clinic contact numbers (only validate non-empty values)
    const clinicErrors = [];
    const cleanClinicNumbers = [];
    profileData?.clinicContactNumber?.forEach((contact, index) => {
      // Only validate if contact number is provided
      if (contact && contact.trim() !== "" && contact.trim() !== "+91") {
        const validation = validateIndianMobileNumber(contact);
        if (!validation.isValid) {
          clinicErrors[index] = validation.message;
          hasErrors = true;
        } else {
          clinicErrors[index] = "";
          cleanClinicNumbers.push(validation.cleanNumber);
        }
      } else {
        clinicErrors[index] = "";
        // Don't add empty numbers to the clean list
      }
    });
    newErrors.clinicContactNumber = clinicErrors;

    // Check for any validation errors
    Object.values(newErrors).forEach((error) => {
      if (typeof error === "string" && error !== "") {
        hasErrors = true;
      } else if (Array.isArray(error) && error.some((e) => e !== "")) {
        hasErrors = true;
      }
    });

    // Update validation errors
    setValidationErrors(newErrors);

    if (hasErrors) {
      Alert.alert(
        "Validation Error",
        "Please fix all validation errors before submitting."
      );
      return;
    }

    // Get selected stream and speciality
    const streamArr = getStreamData(StreamState);
    const selectedStream = streamArr.find(
      (elem) => elem.label === profileData?.streamDetails?.[0]
    );

    const specialityArr = getSpecialityData(SpecialityState);
    const selectedSpeciality = specialityArr.find(
      (elem) => elem.label === profileData?.speciality?.[0]
    );

    // Convert professional membership to array of valid MongoDB ObjectIds
    const isObjectId = (str) => typeof str === 'string' && /^[0-9a-fA-F]{24}$/.test(str.trim());

    const extractMembershipId = (item) => {
      if (!item) return null;
      if (typeof item === 'object') {
        const idCandidate = item?.id || item?._id;
        if (idCandidate && isObjectId(String(idCandidate))) return String(idCandidate).trim();
      } else if (typeof item === 'string') {
        if (isObjectId(item)) return item.trim();
        const allLists = [
          ...(Array.isArray(profileData?.professionalMembership) ? profileData.professionalMembership : []),
          ...(Array.isArray(doctorMembershipList) ? doctorMembershipList : []),
          ...(Array.isArray(memberShip) ? memberShip : []),
          ...(Array.isArray(ProfileState?.membershipDetails) ? ProfileState.membershipDetails : []),
          ...(Array.isArray(ProfileState?.specialityDetails) ? ProfileState.specialityDetails : []),
        ];
        const match = allLists.find(m => typeof m === 'object' && (m?.name === item || m?.label === item));
        if (match && (match.id || match._id) && isObjectId(String(match.id || match._id))) {
          return String(match.id || match._id).trim();
        }
      }
      return null;
    };

    let membershipIds = [];
    if (Array.isArray(profileData?.professionalMembership)) {
      membershipIds = profileData.professionalMembership.map(extractMembershipId).filter(Boolean);
    }
    if (membershipIds.length === 0 && Array.isArray(doctorMembershipList)) {
      membershipIds = doctorMembershipList.map(extractMembershipId).filter(Boolean);
    }
    if (membershipIds.length === 0 && Array.isArray(memberShip)) {
      membershipIds = memberShip.map(extractMembershipId).filter(Boolean);
    }
    if (membershipIds.length === 0 && Array.isArray(ProfileState?.membershipDetails)) {
      membershipIds = ProfileState.membershipDetails.map(extractMembershipId).filter(Boolean);
    }


    // Clean altMobile to be array of 10-digit strings (no +91 prefix)
    const rawAltMobiles = [personalValidation.cleanNumber, ...cleanClinicNumbers];
    const altMobileClean = rawAltMobiles
      .map(num => String(num).replace(/\D/g, ""))
      .map(num => num.startsWith("91") && num.length === 12 ? num.substring(2) : num)
      .filter(num => num.length === 10);

    // Specialty array of IDs
    let specIds = [];
    if (Array.isArray(profileData?.speciality) && profileData.speciality.length > 0) {
      specIds = profileData.speciality.map(item => {
        if (typeof item === 'object') return item?.id || item?._id || item?.name || "";
        const str = String(item).trim();
        const specList = SpecialityState?.data || (Array.isArray(SpecialityState) ? SpecialityState : []);
        const found = specList.find(s => s.id === str || s._id === str || s.name === str || s.speciality === str);
        return found ? (found.id || found._id) : str;
      }).filter(Boolean);
    }
    if (specIds.length === 0) {
      specIds = ["65f5e71dae445f7492eb65bf"];
    }

    const streamVal =
      route?.params?.streamId ||
      profileDraft?.streamId ||
      profileData?.streamId ||
      selectedStream?.key ||
      (ProfileState?.streamDetails?.[0]?.id || ProfileState?.streamDetails?.[0]?._id) ||
      (ProfileState?.stream?.id || ProfileState?.stream?._id || (typeof ProfileState?.stream === 'string' ? ProfileState.stream : '')) ||
      "65f5e46e81165c5c96ebc4bc";

    const degreeData = !isDegreeCleared ? ProfileState?.degreeDetails?.[0] : null;
    const degreeIdVal =
      route?.params?.degreeId ||
      profileDraft?.degreeId ||
      profileData?.degreeId ||
      (doctorEducationList?.[0]?.degreeId || doctorEducationList?.[0]?.id) ||
      (ProfileState?.degreeDetails?.[0]?.id || ProfileState?.degreeDetails?.[0]?._id) ||
      degreeData?.id ||
      "65f5ee422a629ef31444908d";

    const collegeVal =
      route?.params?.collegeId ||
      profileDraft?.collegeId ||
      profileData?.collegeId ||
      (doctorEducationList?.[0]?.collegeId || doctorEducationList?.[0]?.id) ||
      (ProfileState?.collegeDetails?.[0]?.id || ProfileState?.collegeDetails?.[0]?._id) ||
      (ProfileState?.college?.id || ProfileState?.college?._id || (typeof ProfileState?.college === 'string' ? ProfileState.college : '')) ||
      "65f5e46e81165c5c96ebc4bc";

    const expVal = profileData?.experience || profileDraft?.experience || ProfileState?.yearsOfExperience || ProfileState?.experience;
    const parsedExp = parseInt(expVal, 10);
    const yearsOfExperienceVal = !isNaN(parsedExp) ? parsedExp : 0;

    const dobVal = profileData?.dob || profileDraft?.dob || ProfileState?.dob || ProfileState?.doctorProfile?.dob;

    // Prepare API payload matching backend exact schema
    const apiPayload = {
      name: {
        firstName: profileData?.firstName?.trim() || profileDraft?.firstName?.trim() || "",
        lastName: profileData?.lastName?.trim() || profileDraft?.lastName?.trim() || "",
      },
      email: profileData?.email?.trim() || profileDraft?.email?.trim() || "",
      about: profileData?.about?.trim() || profileDraft?.about?.trim() || "",
      dob: moment(dobVal).isValid()
        ? moment(dobVal).format("YYYY-MM-DD")
        : "2000-02-02",
      state: profileData?.address?.state?.trim() || profileDraft?.address?.state?.trim() || "",
      city: profileData?.address?.city?.trim() || profileDraft?.address?.city?.trim() || "",
      pincode: profileData?.address?.pincode?.trim() || profileDraft?.address?.pincode?.trim() || "",
      homeAddress: profileData?.address?.homeAddress?.trim() || profileData?.address?.address?.trim() || profileDraft?.address?.homeAddress?.trim() || "",
      latitude: profileData?.address?.coordinates?.latitude != null
        ? String(profileData.address.coordinates.latitude)
        : profileData?.address?.coordinates?.[1] != null
          ? String(profileData.address.coordinates[1])
          : profileData?.address?.latitude != null
            ? String(profileData.address.latitude)
            : "",
      longitude: profileData?.address?.coordinates?.longitude != null
        ? String(profileData.address.coordinates.longitude)
        : profileData?.address?.coordinates?.[0] != null
          ? String(profileData.address.coordinates[0])
          : profileData?.address?.longitude != null
            ? String(profileData.address.longitude)
            : "",
      altMobile: altMobileClean.length > 0 ? altMobileClean : (Array.isArray(ProfileState?.altMobile) && ProfileState.altMobile.length > 0 ? ProfileState.altMobile : []),
      gender: (profileData?.gender || profileDraft?.gender || ProfileState?.gender || "male").toLowerCase(),
      stream: streamVal,
      degree: degreeIdVal,
      speciality: specIds,
      college: collegeVal,
      professionalMembership: membershipIds,
      yearsOfExperience: yearsOfExperienceVal,
    };

    console.log("==========================================");
    console.log("🚀 SUBMIT PROFILE API ENDPOINT: PUT /doctor/submit-profile");
    console.log("📦 SUBMIT PROFILE API PAYLOAD:", JSON.stringify(apiPayload, null, 2));
    console.log("==========================================");

    // Call update-contact API for altMobile
    dispatch(updateContactHit({
      type: "altMobile",
      values: apiPayload.altMobile || [],
    }));

    dispatch(SubmitProfileHit(apiPayload))
      .unwrap()
      .then((response) => {
        setIsProfileSaved(true);
        AppStorage.setInfo({
          ...(profileData || {}),
          ...apiPayload,
        });
        if (apiPayload.homeAddress || apiPayload.city || apiPayload.state || apiPayload.pincode) {
          AppStorage.setAddress(JSON.stringify({
            homeAddress: apiPayload.homeAddress,
            city: apiPayload.city,
            state: apiPayload.state,
            pincode: apiPayload.pincode,
            address: apiPayload.homeAddress,
          }));
        }
        dispatch(updateProfileDraft({
          ...apiPayload,
          streamId: streamVal,
          degreeId: degreeIdVal,
          collegeId: collegeVal,
        }));
        Alert.alert(
          t("translation.success"),
          t("translation.profileUpdatedSuccessfully")
        );
        console.log("API Response:", response);
        isProfileInitialized.current = false;
        dispatch(getProfileHit({ showGlobalLoader: false }));
        dispatch(ProfilePercentage({ showGlobalLoader: false }));
      })
      .catch((error) => {
        Alert.alert(
          t("translation.error"),
          error?.message || t("translation.failedToUpdateProfile")
        );
        console.error("API Error:", error);
      });
  };

  return (
    <ScreenWrapper statusBarColor={effectiveHeaderColor}>
      <KeyboardAvoidingView
        style={{
          flex: 1,
          backgroundColor:
            colorScheme === "justDark"
              ? "#09090B"
              : colorScheme === "dark"
                ? "#0F172A"
                : "#F8FAFC",
        }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bounces={true}
          contentContainerStyle={{ paddingBottom: 160 }}
          style={{
            backgroundColor:
              colorScheme === "justDark"
                ? "#09090B"
                : colorScheme === "dark"
                  ? "#0F172A"
                  : "#F8FAFC",
          }}
        >
          {/* Top overscroll bounce background container matching header color */}
          <View
            style={{
              position: "absolute",
              top: -1000,
              left: 0,
              right: 0,
              height: 1000,
              backgroundColor: effectiveHeaderColor,
            }}
          />

          {/* Header Section */}
          <View
            style={[
              styles.headerContainer,
              { backgroundColor: effectiveHeaderColor },
            ]}
          >
            <CommonHeader
              clearAsync={true}
              navigation={navigation}
              text={t("translation.PersonalProfile") || "Personal Profile"}
              showProgress={false}
              onBackPress={() => {
                const state = navigation?.getState();
                const routes = state?.routes || [];
                const prevRouteName = routes.length >= 2 ? routes[routes.length - 2]?.name : "";
                const isFromFlow = [
                  "Qualification",
                  "SelectYear",
                  "SelectCollege",
                  "SelectDegree",
                  "MembershipSelect",
                  "WriteAddress",
                ].includes(prevRouteName);

                if (isFromFlow) {
                  const mainIndex = routes.findIndex(
                    (r) =>
                      ![
                        "PersonalProfile",
                        "Qualification",
                        "SelectYear",
                        "SelectCollege",
                        "SelectDegree",
                        "MembershipSelect",
                        "WriteAddress",
                      ].includes(r.name)
                  );
                  if (mainIndex >= 0 && mainIndex < routes.length - 1) {
                    navigation.pop(routes.length - 1 - mainIndex);
                  } else {
                    navigation?.navigate("TabNavigator", { screen: "Profile" });
                  }
                } else if (navigation?.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation?.navigate("TabNavigator", { screen: "Profile" });
                }
              }}
            />

            <View style={styles.profileCompleteSection}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 4,
                }}
              >
                <Text style={styles.profileCompleteText}>Profile Complete</Text>
                <Text style={styles.progressMax}>
                  {Math.round(getHeaderPercentage() * 100)}%
                </Text>
              </View>

              <View style={styles.progressBarContainer}>
                <View
                  style={[
                    styles.progressBar,
                    {
                      width: `${Math.max(5, Math.min(100, Math.round(getHeaderPercentage() * 100)))}%`,
                      backgroundColor: "#007AFF",
                    },
                  ]}
                />
              </View>
            </View>
          </View>

          <View
            style={[
              styles.scrollContainer,
              {
                backgroundColor:
                  colorScheme === "justDark"
                    ? "#09090B"
                    : colorScheme === "dark"
                      ? "#0F172A"
                      : "#F8FAFC",
              },
            ]}
          >
            {/* About Field */}
            <RenderField
              textInputId="about"
              label={t("translation.about") || "About"}
              profileData={profileData}
              setProfileData={setProfileData}
              validationErrors={validationErrors}
              setValidationErrors={setValidationErrors}
              multiline={true}
              numberOfLines={4}
              editable={false}
              onPress={() => {
                setTempAboutText(profileData?.about || "");
                setAboutModalVisible(true);
              }}
            />

            {/* Instagram Story / Full View Modal for About Section */}
            <Modal
              visible={aboutModalVisible}
              animationType="slide"
              transparent={false}
              onRequestClose={() => setAboutModalVisible(false)}
            >
              <SafeAreaView
                style={{
                  flex: 1,
                  backgroundColor:
                    colorScheme === "dark" || colorScheme === "justDark"
                      ? "#121212"
                      : "#F8F9FA",
                }}
              >
                {/* Modern Story/Editor Header */}
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingHorizontal: 20,
                    paddingVertical: 14,
                    borderBottomWidth: 1,
                    borderBottomColor:
                      colorScheme === "dark" || colorScheme === "justDark"
                        ? "#2C2C2E"
                        : "#E5E5EA",
                    backgroundColor:
                      colorScheme === "dark" || colorScheme === "justDark"
                        ? "#1C1C1E"
                        : "#FFFFFF",
                  }}
                >
                  <TouchableOpacity
                    onPress={() => setAboutModalVisible(false)}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      backgroundColor:
                        colorScheme === "dark" || colorScheme === "justDark"
                          ? "#2C2C2E"
                          : "#F0F0F5",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 18,
                        fontWeight: "600",
                        color:
                          colorScheme === "dark" || colorScheme === "justDark"
                            ? "#FFF"
                            : "#333",
                      }}
                    >
                      ✕
                    </Text>
                  </TouchableOpacity>

                  <Text
                    style={{
                      fontSize: textScale(18),
                      fontWeight: "700",
                      color:
                        colorScheme === "dark" || colorScheme === "justDark"
                          ? "#FFF"
                          : "#111827",
                    }}
                  >
                    {t("translation.about") || "About Me"}
                  </Text>

                  <TouchableOpacity
                    onPress={() => {
                      if (tempAboutText !== (profileData?.about || "")) {
                        setProfileData((prev) => ({
                          ...prev,
                          about: tempAboutText,
                        }));
                        dispatch(updateProfileDraft({ about: tempAboutText }));
                        setIsProfileSaved(false);
                      }
                      setValidationErrors((prev) => ({
                        ...prev,
                        about: "",
                      }));
                      setAboutModalVisible(false);
                    }}
                    style={{
                      backgroundColor: appColors?.pink || "#E91E63",
                      paddingHorizontal: 18,
                      paddingVertical: 8,
                      borderRadius: 20,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: textScale(14),
                        fontWeight: "700",
                        color: "#FFFFFF",
                      }}
                    >
                      {t("translation.done") || "Done"}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Input Card Container */}
                <View style={{ flex: 1, padding: 20 }}>
                  <View
                    style={{
                      flex: 1,
                      backgroundColor:
                        colorScheme === "dark" || colorScheme === "justDark"
                          ? "#1C1C1E"
                          : "#FFFFFF",
                      borderRadius: 16,
                      padding: 16,
                      borderWidth: 1,
                      borderColor:
                        colorScheme === "dark" || colorScheme === "justDark"
                          ? "#333"
                          : "#E2E8F0",
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.05,
                      shadowRadius: 8,
                      elevation: 2,
                    }}
                  >
                    <TextInput
                      style={{
                        flex: 1,
                        fontSize: textScale(16),
                        lineHeight: 24,
                        color:
                          colorScheme === "dark" || colorScheme === "justDark"
                            ? "#FFF"
                            : "#1F2937",
                        textAlignVertical: "top",
                      }}
                      multiline={true}
                      autoFocus={true}
                      placeholder="Tell patients about your medical background, clinical experience, specialities, achievements..."
                      placeholderTextColor={
                        colorScheme === "dark" || colorScheme === "justDark"
                          ? "#888"
                          : "#94A3B8"
                      }
                      maxLength={2000}
                      value={tempAboutText}
                      onChangeText={setTempAboutText}
                    />

                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginTop: 12,
                        paddingTop: 12,
                        borderTopWidth: 1,
                        borderTopColor:
                          colorScheme === "dark" || colorScheme === "justDark"
                            ? "#2C2C2E"
                            : "#F1F5F9",
                      }}
                    >
                      {tempAboutText.length > 0 ? (
                        <TouchableOpacity onPress={() => setTempAboutText("")}>
                          <Text
                            style={{
                              fontSize: textScale(13),
                              color: "#FF3B30",
                              fontWeight: "600",
                            }}
                          >
                            Clear Text
                          </Text>
                        </TouchableOpacity>
                      ) : (
                        <View />
                      )}

                      <Text
                        style={{
                          fontSize: textScale(13),
                          fontWeight: "500",
                          color:
                            tempAboutText.length > 1900
                              ? "#FF3B30"
                              : colorScheme === "dark" ||
                                colorScheme === "justDark"
                                ? "#AAA"
                                : "#64748B",
                        }}
                      >
                        {tempAboutText.length}/2000 characters
                      </Text>
                    </View>
                  </View>
                </View>
              </SafeAreaView>
            </Modal>

            <RenderField
              textInputId="firstName"
              label={t("translation.firstNameRequired") || "First Name*"}
              profileData={profileData}
              setProfileData={setProfileData}
              validationErrors={validationErrors}
              setValidationErrors={setValidationErrors}
              editable={true}
              setIsProfileSaved={setIsProfileSaved}
            />
            <RenderField
              textInputId="lastName"
              label={t("translation.lastNameRequired") || "Last Name*"}
              profileData={profileData}
              setProfileData={setProfileData}
              validationErrors={validationErrors}
              setValidationErrors={setValidationErrors}
              editable={true}
              setIsProfileSaved={setIsProfileSaved}
            />
            <RenderField
              textInputId="dob"
              label={t("translation.dobRequired") || "D.O.B*"}
              value={moment(profileData?.dob).format("DD/MM/YYYY")}
              profileData={profileData}
              setProfileData={setProfileData}
              validationErrors={validationErrors}
              setValidationErrors={setValidationErrors}
              editable={false}
              onPress={() => setDateVisible(true)}
              setIsProfileSaved={setIsProfileSaved}
            />
            <RenderField
              textInputId="email"
              label={t("translation.email") || "Email"}
              profileData={profileData}
              setProfileData={setProfileData}
              validationErrors={validationErrors}
              setValidationErrors={setValidationErrors}
              keyboardType="email-address"
              editable={!isEmailVerified}
              isVerified={isEmailVerified}
              onVerifyPress={handleSendEmailOtp}
              isVerifying={isSendingEmailOtp}
              setIsProfileSaved={setIsProfileSaved}
              verifiedEmailRef={verifiedEmailRef}
              setIsEmailVerified={setIsEmailVerified}
            />

            <FloatingDropdownField
              label={t("translation.address") || "Address"}
              value={formatAddressDisplay(profileData?.address)}
              hasError={Boolean(validationErrors.state)}
              errorMessage={validationErrors.state}
              onPress={() => navigation.navigate("WriteAddress")}
            />

            <DatePicker
              modal
              open={dateVisible}
              date={(() => {
                const rawDob = profileData?.dob;
                if (rawDob instanceof Date && !isNaN(rawDob.getTime())) {
                  return rawDob;
                }
                if (rawDob && typeof rawDob === "string") {
                  const mParsed = moment(rawDob, ["DD/MM/YYYY", "YYYY-MM-DD", "MM/DD/YYYY"]);
                  if (mParsed.isValid()) {
                    return mParsed.toDate();
                  }
                  const dParsed = new Date(rawDob);
                  if (!isNaN(dParsed.getTime())) {
                    return dParsed;
                  }
                }
                const fallbackDate = new Date();
                fallbackDate.setFullYear(fallbackDate.getFullYear() - 18);
                return fallbackDate;
              })()}
              style={{ width: 150 }}
              mode="date"
              maximumDate={new Date()}
              onConfirm={(dates) => {
                setDateVisible(false);
                setProfileData({
                  ...profileData,
                  dob: dates,
                });
              }}
              onCancel={() => {
                setDateVisible(false);
              }}
            />
            {/* Personal Contact Number & Secondary Contact Row (Matching User Screenshot) */}
            <View style={styles.fieldContainer}>
              <Text
                style={[
                  styles.fieldLabel,
                  {
                    fontSize: textScale(12),
                    fontWeight: "500",
                    color: colorScheme === "light" ? "#94A3B8" : "#94A3B8",
                  },
                ]}
              >
                Personal contact number*
              </Text>
              <View
                style={[
                  styles.fieldInputContainer,
                  {
                    borderBottomWidth: 1,
                    borderBottomColor:
                      colorScheme === "light" ? "#CBD5E1" : "#475569",
                  },
                  validationErrors.personalContactNumber &&
                  styles.errorInputContainer,
                ]}
              >
                <TextInput
                  inputAccessoryViewID="appKeyboardToolbar"
                  style={[
                    styles.fieldInput,
                    {
                      fontSize: textScale(16),
                      fontWeight: "600",
                      color:
                        colorScheme === "light" ? "#0F172A" : "#F8FAFC",
                    },
                  ]}
                  value={profileData?.personalContactNumber || ""}
                  onChangeText={(value) => {
                    const formattedValue = formatMobileNumber(value);

                    setProfileData((prev) => ({
                      ...prev,
                      personalContactNumber: formattedValue,
                    }));

                    if (
                      formattedValue &&
                      formattedValue.trim() !== "" &&
                      formattedValue.trim() !== "+91"
                    ) {
                      const validation =
                        validateIndianMobileNumber(formattedValue);
                      setValidationErrors((prev) => ({
                        ...prev,
                        personalContactNumber: validation.isValid
                          ? ""
                          : validation.message,
                      }));
                    } else {
                      setValidationErrors((prev) => ({
                        ...prev,
                        personalContactNumber: "",
                      }));
                    }
                  }}
                  editable={true}
                  placeholder="+91 9537827645"
                  placeholderTextColor="#9E9E9E"
                  returnKeyType="done"
                  keyboardType="phone-pad"
                  maxLength={15}
                />
              </View>
              {validationErrors.personalContactNumber && (
                <Text style={styles.errorText}>
                  {validationErrors.personalContactNumber}
                </Text>
              )}

              {/* Dynamic Additional Contact Rows Added via '+' Button */}
              {(() => {
                const contacts =
                  profileData?.clinicContactNumber &&
                    profileData?.clinicContactNumber.length > 0
                    ? profileData.clinicContactNumber
                    : [""];

                return contacts.map((contactValue, index) => {
                  const isLastRow = index === contacts.length - 1;
                  const canAddMore = contacts.length < 3;

                  return (
                    <View
                      key={index}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        marginTop: index === 0 ? 16 : 14,
                      }}
                    >
                      {isLastRow && canAddMore ? (
                        <TouchableOpacity
                          activeOpacity={0.7}
                          onPress={() => {
                            let list = [...contacts];
                            if (list.length >= 3) return;
                            list.push("");
                            setProfileData((prev) => ({
                              ...prev,
                              clinicContactNumber: list,
                            }));
                            setIsProfileSaved(false);
                          }}
                          style={{
                            marginRight: 16,
                            padding: 4,
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 24,
                              fontWeight: "bold",
                              color:
                                colorScheme === "light" ? "#000" : "#FFF",
                            }}
                          >
                            +
                          </Text>
                        </TouchableOpacity>
                      ) : (
                        <View style={{ width: 32 }} />
                      )}

                      <View
                        style={[
                          styles.fieldInputContainer,
                          {
                            width: "65%",
                            borderBottomWidth: 1,
                            borderBottomColor:
                              colorScheme === "light" ? "#CBD5E1" : "#475569",
                          },
                          validationErrors.clinicContactNumber?.[index] &&
                          styles.errorInputContainer,
                        ]}
                      >
                        <TextInput
                          inputAccessoryViewID="appKeyboardToolbar"
                          style={[
                            styles.fieldInput,
                            {
                              fontSize: textScale(16),
                              fontWeight: "600",
                              color:
                                colorScheme === "light" ? "#0F172A" : "#F8FAFC",
                            },
                          ]}
                          value={contactValue || ""}
                          onChangeText={(value) => {
                            const formattedValue = formatMobileNumber(value);

                            let list = [...contacts];
                            list[index] = formattedValue;
                            setProfileData((prev) => ({
                              ...prev,
                              clinicContactNumber: list,
                            }));
                            setIsProfileSaved(false);
                          }}
                          placeholder={
                            index === 0
                              ? "+91 9752219867"
                              : `+91 Contact ${index + 1}`
                          }
                          placeholderTextColor="#9E9E9E"
                          returnKeyType="done"
                          keyboardType="phone-pad"
                          maxLength={15}
                        />
                      </View>

                      {index > 0 ? (
                        <TouchableOpacity
                          activeOpacity={0.7}
                          onPress={() => {
                            let list = [...contacts];
                            list.splice(index, 1);
                            setProfileData((prev) => ({
                              ...prev,
                              clinicContactNumber: list,
                            }));
                            setIsProfileSaved(false);
                          }}
                          style={{
                            marginLeft: 10,
                            padding: 4,
                          }}
                        >
                          <Svg
                            width={20}
                            height={20}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#FF3B30"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <Path d="M3 6h18" />
                            <Path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            <Line x1="10" y1="11" x2="10" y2="17" />
                            <Line x1="14" y1="11" x2="14" y2="17" />
                          </Svg>
                        </TouchableOpacity>
                      ) : (
                        <View style={{ width: 32 }} />
                      )}
                    </View>
                  );
                });
              })()}
            </View>

            <ItemSelector
              label={t("translation.genderRequired") || "Gender*"}
              fieldKey="gender"
              value={
                profileData?.gender
                  ? profileData.gender.charAt(0).toUpperCase() +
                  profileData.gender.slice(1).toLowerCase()
                  : null
              }
              item={[
                { label: t("translation.male") || "Male", value: "Male" },
                { label: t("translation.female") || "Female", value: "Female" },
                { label: t("translation.other") || "Others", value: "Others" },
              ]}
              profileData={profileData}
              setProfileData={setProfileData}
              validationErrors={validationErrors}
              setValidationErrors={setValidationErrors}
              setIsProfileSaved={setIsProfileSaved}
            />

            <ItemSelector
              label={t("translation.streamRequired") || "Stream*"}
              fieldKey="stream"
              value={resolveStreamName(profileData?.streamDetails?.[0], StreamState, ProfileState)}
              item={getStreamData(StreamState)}
              profileData={profileData}
              setProfileData={setProfileData}
              validationErrors={validationErrors}
              setValidationErrors={setValidationErrors}
              setIsProfileSaved={setIsProfileSaved}
              onStreamSelect={(streamId) => {
                // Fetch degrees when stream is selected
                dispatch(getDegreeHit(streamId));
              }}
              onStreamChange={() => {
                setIsDegreeCleared(true);
              }}
              navigation={navigation}
            />

            <FloatingDropdownField
              label={t("translation.selectDegree") || "Degree*"}
              value={
                route?.params?.selectedDegree ||
                (Array.isArray(doctorEducationList) && doctorEducationList.length > 0
                  ? doctorEducationList.map((e) => e.degree).filter(Boolean).join(", ")
                  : "") ||
                (!isDegreeCleared && ProfileState?.degreeDetails?.map((elem) => elem.name).filter(Boolean).join(", ")) ||
                ""
              }
              disabled={!profileData?.streamDetails?.[0]}
              onPress={() => {
                const degreeValue =
                  route?.params?.selectedDegree ||
                  (Array.isArray(doctorEducationList) && doctorEducationList.length > 0
                    ? doctorEducationList.map((e) => e.degree).filter(Boolean).join(", ")
                    : "") ||
                  (!isDegreeCleared && ProfileState?.degreeDetails?.map((elem) => elem.name).filter(Boolean).join(", ")) ||
                  "";

                const hasDegreeData = Boolean(degreeValue && degreeValue.trim().length > 0);

                if (hasDegreeData) {
                  navigation.navigate("Qualification", {
                    selectedDegree: route?.params?.selectedDegree || doctorEducationList?.[0]?.degree || ProfileState?.degreeDetails?.[0]?.name,
                    selectedCollege: route?.params?.selectedCollege || doctorEducationList?.[0]?.name || ProfileState?.degreeDetails?.[0]?.collegeName || ProfileState?.degreeDetails?.[0]?.college,
                    selectedYear: route?.params?.selectedYear || doctorEducationList?.[0]?.year || ProfileState?.degreeDetails?.[0]?.passingYear || ProfileState?.degreeDetails?.[0]?.year,
                  });
                } else {
                  const streamName = profileData?.streamDetails?.[0];
                  let streamId = ProfileState?.streamDetails?.[0]?.id || "65f5e46e81165c5c96ebc4bc";
                  if (streamName && StreamState) {
                    const found = StreamState.find(s => s.name === streamName || s.label === streamName);
                    if (found) {
                      streamId = found.id || found._id;
                    }
                  }
                  navigation.navigate("SelectDegree", { streamId });
                }
              }}
            />

            <FloatingDropdownField
              label={t("translation.specialityRequired") || "Speciality*"}
              value={getSpecialList(profileData?.speciality, SpecialityState, ProfileState)}
              onPress={() => {
                dispatch(addSpecialty(profileData?.speciality || []));
                navigation.navigate("SelectSpecial");
              }}
            />

            <FloatingDropdownField
              label={t("translation.professionalMembership") || "Professional membership"}
              value={getMembershipDisplay(profileData?.professionalMembership, memberShip, ProfileState)}
              onPress={() => {
                dispatch(addMembership(profileData?.professionalMembership || memberShip || []));
                navigation.navigate("MembershipSelect");
              }}
            />

            <RenderField
              textInputId="experience"
              label={t("translation.experienceRequired") || "Years of Experience*"}
              profileData={profileData}
              setProfileData={setProfileData}
              validationErrors={validationErrors}
              setValidationErrors={setValidationErrors}
              keyboardType="numeric"
              editable={true}
              setIsProfileSaved={setIsProfileSaved}
            />

          </View>
        </ScrollView>

        {!isProfileSaved && (
          <View
            pointerEvents="box-none"
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: 120,
              justifyContent: "flex-start",
              paddingHorizontal: 20,
              paddingTop: 10,
            }}
          >
            {Platform.OS === "ios" ? (
              <BlurView
                blurType={colorScheme === "dark" || colorScheme === "justDark" ? "dark" : "light"}
                blurAmount={8}
                reducedTransparencyFallbackColor="transparent"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                }}
              />
            ) : (
              <View
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor:
                    colorScheme === "dark" || colorScheme === "justDark"
                      ? "rgba(15, 23, 42, 0.45)"
                      : "rgba(248, 250, 252, 0.45)",
                }}
              />
            )}

            <RightButton
              onPress={() => {
                handleProfile();
              }}
              disabled={!isAllFieldsFilled()}
            />
          </View>
        )}
      </KeyboardAvoidingView>

      {/* Email OTP Verification Modal */}
      <Modal
        visible={isEmailOtpModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsEmailOtpModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsEmailOtpModalVisible(false)}
        >
          <View
            style={[
              styles.modalContainer,
              { width: "88%", padding: 24, borderRadius: 16 },
            ]}
            onStartShouldSetResponder={() => true}
          >
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <Text style={{ fontSize: textScale(20), fontWeight: "700", color: "#000" }}>Verify Email</Text>
              <TouchableOpacity onPress={() => setIsEmailOtpModalVisible(false)} style={{ padding: 4 }}>
                <Text style={{ fontSize: textScale(20), color: "#666", fontWeight: "300" }}>✕</Text>
              </TouchableOpacity>
            </View>
            <Text style={{ fontSize: textScale(13), color: "#666", lineHeight: 20, marginBottom: 20 }}>
              Enter the 6-digit verification code sent to{"\n"}
              <Text style={{ fontWeight: "700", color: "#007AFF" }}>{profileData?.email}</Text>
            </Text>

            {/* 6-digit OTP Box Inputs */}
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 20 }}>
              {emailOtpDigits.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(ref) => { emailOtpInputRefs.current[index] = ref; }}
                  style={{
                    width: 42,
                    height: 48,
                    borderWidth: 1.5,
                    borderColor: digit ? "#007AFF" : "#E0E0E0",
                    borderRadius: 10,
                    textAlign: "center",
                    fontSize: 20,
                    fontWeight: "700",
                    color: "#000",
                    backgroundColor: digit ? "#F0F8FF" : "#FAFAFA",
                  }}
                  value={digit}
                  onChangeText={(val) => handleEmailOtpChange(val, index)}
                  onKeyPress={({ nativeEvent }) => handleEmailOtpKeyPress(nativeEvent.key, index)}
                  keyboardType="number-pad"
                  maxLength={6}
                  selectTextOnFocus
                />
              ))}
            </View>

            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <TouchableOpacity onPress={handleResendEmailOtp} disabled={emailOtpTimer > 0}>
                <Text style={{ fontSize: textScale(13), fontWeight: "600", color: emailOtpTimer > 0 ? "#999" : "#007AFF" }}>
                  {emailOtpTimer > 0 ? `Resend code in 0:${emailOtpTimer < 10 ? "0" : ""}${emailOtpTimer}` : "Resend OTP"}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={handleConfirmVerifyEmailOtp}
              disabled={emailOtpDigits.join("").length < 6 || emailOtpLoading}
              style={{
                backgroundColor: emailOtpDigits.join("").length === 6 ? "#007AFF" : "#CCC",
                paddingVertical: 14,
                borderRadius: 12,
                alignItems: "center",
              }}
            >
              {emailOtpLoading ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <Text style={{ color: "#FFF", fontSize: textScale(16), fontWeight: "700" }}>Verify & Continue</Text>
              )}
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
      <KeyboardToolbar />
    </ScreenWrapper>
  );
};

export default PersonalProfile;

const getStreamData = (StreamState) => {
  let streamArr = [];
  if (!StreamState || !Array.isArray(StreamState)) {
    return streamArr;
  }
  for (let i = 0; i <= StreamState.length - 1; i++) {
    const label = StreamState[i]?.name;
    const id = StreamState[i]?.id;

    if (label && id) {
      streamArr.push({ label: label, value: label, key: id });
    }
  }
  return streamArr;
};
const getSpecialityData = (SpecialityState) => {
  let SpecialityArr = [];
  for (let i = 0; i <= SpecialityState?.data?.length - 1; i++) {
    const label = SpecialityState?.data[i]?.name;
    SpecialityArr.push({ label: label, value: label });
  }
  return SpecialityArr;
};

const resolveStreamName = (streamVal, StreamState, ProfileState) => {
  if (!streamVal) return null;
  if (typeof streamVal === 'object') return streamVal?.name || streamVal?.label || null;
  const str = String(streamVal).trim();
  if (!str) return null;

  let streamList = [];
  if (Array.isArray(ProfileState?.streamDetails)) {
    streamList = [...streamList, ...ProfileState.streamDetails];
  }
  if (Array.isArray(StreamState)) {
    streamList = [...streamList, ...StreamState];
  } else if (Array.isArray(StreamState?.data)) {
    streamList = [...streamList, ...StreamState.data];
  }

  if (streamList.length > 0) {
    const found = streamList.find(
      (s) => typeof s === 'object' ? (s?.id === str || s?._id === str || s?.name === str || s?.label === str) : (String(s) === str)
    );
    if (found && typeof found === 'object') return found.name || found.label || str;
  }
  return str;
};

const resolveSpecialityItem = (s, SpecialityState, ProfileState) => {
  if (!s) return "";
  if (typeof s === "object") return s?.name || s?.speciality || s?.title || s?.label || "";
  const str = String(s).trim();
  if (!str) return "";

  let specList = [];
  if (Array.isArray(ProfileState?.specialityDetails)) {
    specList = [...specList, ...ProfileState.specialityDetails];
  }
  if (Array.isArray(SpecialityState)) {
    specList = [...specList, ...SpecialityState];
  } else if (Array.isArray(SpecialityState?.data)) {
    specList = [...specList, ...SpecialityState.data];
  } else if (Array.isArray(SpecialityState?.data?.data)) {
    specList = [...specList, ...SpecialityState.data.data];
  }

  if (specList.length > 0) {
    const found = specList.find(
      (item) => typeof item === 'object' ? (item?.id === str || item?._id === str || item?.name === str || item?.speciality === str) : (String(item) === str)
    );
    if (found && typeof found === 'object') return found.name || found.speciality || found.label || str;
  }
  return str;
};

const getSpecialList = (array, SpecialityState, ProfileState) => {
  if (!array) return "";
  const rawList = Array.isArray(array) ? array : [array];
  if (rawList.length === 0) return "";

  const names = rawList
    .map((item) => resolveSpecialityItem(item, SpecialityState, ProfileState))
    .filter(Boolean);

  return names.join(", ");
};

const getMembershipDisplay = (profMem, contextMem, ProfileState) => {
  if (Array.isArray(profMem) && profMem.length > 0) {
    const list = profMem.map(item => (typeof item === 'object' ? item?.name || "" : String(item))).filter(Boolean);
    if (list.length > 0) return list.join(", ");
  }
  if (typeof profMem === 'string' && profMem.trim()) {
    return profMem;
  }
  if (Array.isArray(contextMem) && contextMem.length > 0) {
    const list = contextMem.map(item => (typeof item === 'object' ? item?.name || "" : String(item))).filter(Boolean);
    if (list.length > 0) return list.join(", ");
  }
  if (Array.isArray(ProfileState?.membershipDetails) && ProfileState.membershipDetails.length > 0) {
    const list = ProfileState.membershipDetails.map(elem => elem.name).filter(Boolean);
    if (list.length > 0) return list.join(", ");
  }
  return "";
};
