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
  Keyboard,
} from "react-native";
import React, { useEffect, useState, useRef, useCallback } from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import KeyboardToolbar from "../../../components/KeyboardToolbar";
import { appColors } from "../../../utils/appColors";
import CommonHeader from "../../../components/CommonHeader";
import DatePicker from "react-native-date-picker";
import moment from "moment";
import RightButton from "../../../components/RightButton/RightButton";
import { useSelector, useDispatch } from "react-redux";
import { getStreamHit, getSpecialityHit, getDegreeHit, getMembershipHit } from "../../../features/lookup/lookupSlice";
import { calculatePersonalProfilePercentage } from "../../../utils/profileProgressHelper";
import { SubmitProfileHit, getProfileHit, getDisplayProfileHit, ProfilePercentage, sendEmailOtpHit, verifyEmailOtpHit, updateContactHit, getAccountsSettingHit } from "../../../features/profile/profileSlice";
import { addSpecialty, addMembership, updateProfileDraft, addEducation, getDoctorsCardHit } from "../../../features/doctor/doctorSlice";
import { textScale } from "../../../utils/responsiveStyle";
import { useIsFocused } from "@react-navigation/native";
import { BlurView } from "@react-native-community/blur";
import { AppStorage } from "../../../utils/mmkvStorage";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { getTimeBasedHeaderColor } from "../../../utils/timeColorHelper";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { imagePath } from "../../../utils/imagePath";
import Svg, { Path, Line } from "react-native-svg";
import { resolveEducationNames } from "./educationNames";
import { FIELD_UNDERLINE_WIDTH, getFieldUnderlineColor } from "../../../utils/fieldUnderline";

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
  helperText: {
    color: "#9CA3AF",
    fontSize: textScale(12),
    marginTop: 4,
    marginLeft: 4,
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

// Same underline thickness + colour as every other field in the app.
const getUnderlineColor = getFieldUnderlineColor;
const UNDERLINE_WIDTH = FIELD_UNDERLINE_WIDTH;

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
            { borderBottomWidth: UNDERLINE_WIDTH, borderBottomColor: getUnderlineColor(colorScheme) },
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
  hasUserEditedRef = null,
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

    if (hasUserEditedRef) hasUserEditedRef.current = true;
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
  const answerTextColor = isDark ? "#FFFFFF" : "#0F172A";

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
          !hasError && { borderBottomWidth: UNDERLINE_WIDTH, borderBottomColor: getUnderlineColor(colorScheme) },
          multiline && !hasError && {
            borderColor: isDark ? "#4B5563" : "#CBD5E1",
            backgroundColor: isDark ? "rgba(255, 255, 255, 0.04)" : "transparent",
          },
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
            accessibilityLabel="Email verified"
            style={{
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: "#22C55E",
              alignItems: "center",
              justifyContent: "center",
              marginLeft: 8,
            }}
          >
            <Svg width={14} height={14} viewBox="0 0 24 24">
              <Path
                d="M5 12.5l4.5 4.5L19 7.5"
                stroke="#FFF"
                strokeWidth={3}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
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
  disabled = false,
  helperText = "",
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
        activeOpacity={disabled ? 1 : 0.7}
        disabled={disabled}
        onPress={() => setModalVisible(true)}
      >
        <View
          style={[
            styles.fieldInputContainer,
            { borderBottomWidth: UNDERLINE_WIDTH, borderBottomColor: getUnderlineColor(colorScheme) },
            hasError && styles.errorInputContainer,
          ]}
        >
          <Text style={[styles.fieldInput, { color: textColor, fontWeight: "bold" }]}>
            {isFilled ? value : ""}
          </Text>
        </View>
      </TouchableOpacity>
      {hasError && <Text style={styles.errorText}>{hasError}</Text>}
      {!hasError && disabled && !!helperText && (
        <Text style={styles.helperText}>{helperText}</Text>
      )}

      {/* Custom Modal Picker */}
      <Modal
        visible={modalVisible && !disabled}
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

// get-profile returns data as an array [profileObj] or directly as an object.
const unwrapProfile = (profileState) => (Array.isArray(profileState) ? profileState[0] : profileState) || {};

const hasAddressContent = (addr) => {
  if (!addr || typeof addr !== "object") return false;
  return Boolean(
    String(addr.homeAddress || addr.address || "").trim() ||
    String(addr.city || "").trim() ||
    String(addr.state || "").trim() ||
    String(addr.pincode || addr.zipCode || "").trim()
  );
};

// get-profile data[0].verified.email is the only email-verification flag.
// (doctorProfile.verified is KYC status, not email.) Only counts when the
// email in the field is the same one the server verified.
const isServerEmailVerified = (profile, fieldEmail, accountsSetting = null) => {
  if (!profile) return false;
  const flag =
    profile?.verified?.email === true ||
    profile?.user?.verified?.email === true ||
    profile?.isEmailVerified === true ||
    profile?.emailVerified === true ||
    accountsSetting?.verified?.email === true;
  if (!flag) return false;
  const serverEmail = String(
    profile?.email || profile?.user?.email || accountsSetting?.email || ""
  ).trim().toLowerCase();
  const typed = String(fieldEmail || "").trim().toLowerCase();
  return Boolean(serverEmail) && (!typed || typed === serverEmail);
};

const PersonalProfile = ({ navigation, route }) => {
  const StreamState = useSelector((state) => state?.lookup?.stream?.data || state?.stream?.data);
  const SpecialityState = useSelector((state) => state?.lookup?.speciality || state?.speciality);
  const ProfileState = useSelector((state) => state?.profile?.profile?.data || state?.getProfile?.data);
  const AccountsSetting = useSelector((state) => {
    const raw = state?.profile?.accountsSetting?.data;
    return raw?.data ? raw.data : raw;
  });
  const ProfileLoading = useSelector((state) => state?.profile?.profile?.isLoading ?? state?.getProfile?.isLoading);
  const ProfileError = useSelector((state) => state?.profile?.profile?.isError ?? state?.getProfile?.isError);
  const doctorSpecialtyList = useSelector((state) => state?.doctor?.specialtyList || state?.SpecialtyList?.specialty || []);
  const doctorMembershipList = useSelector((state) => state?.doctor?.membershipList || []);
  const serverPercentageData = useSelector((state) => state?.profile?.percentage?.data || state?.ProfilePercentage?.data);
  const membershipLookupState = useSelector((state) => state?.lookup?.membership || state?.membership || {});
  const doctorEducationList = useSelector((state) => state?.doctor?.educationList || []);
  const profileDraft = useSelector((state) => state?.doctor?.profileDraft || {});

  // Specialities picked on the SelectSpecial screen win over the server copy
  // until the profile is saved, even if the profile re-initializes meanwhile.
  const specialtyEditedRef = useRef(false);
  const latestSpecialtyListRef = useRef(doctorSpecialtyList);
  latestSpecialtyListRef.current = doctorSpecialtyList;
  // Same for memberships and degrees picked on their own screens
  const membershipPickedRef = useRef(false);
  const latestMembershipListRef = useRef(doctorMembershipList);
  latestMembershipListRef.current = doctorMembershipList;
  const educationPickedRef = useRef(false);

  // Sync selected specialties from Redux to local profileData state
  useEffect(() => {
    if (!isProfileInitialized.current && !specialtyEditedRef.current) return;
    if (Array.isArray(doctorSpecialtyList) && doctorSpecialtyList.length > 0) {
      setProfileData((prev) => {
        if (JSON.stringify(prev.speciality) === JSON.stringify(doctorSpecialtyList)) return prev;
        hasUserEditedRef.current = true;
        setIsProfileSaved(false);
        return { ...prev, speciality: doctorSpecialtyList };
      });
    }
  }, [doctorSpecialtyList]);

  // Sync selected memberships from Redux to local profileData state (only after init from server)
  useEffect(() => {
    if (!isProfileInitialized.current && !membershipPickedRef.current) return;
    if (Array.isArray(doctorMembershipList)) {
      setProfileData((prev) => {
        if (JSON.stringify(prev.professionalMembership || []) === JSON.stringify(doctorMembershipList)) return prev;
        hasEditedMembershipRef.current = true;
        hasUserEditedRef.current = true;
        setIsProfileSaved(false);
        return { ...prev, professionalMembership: doctorMembershipList };
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(doctorMembershipList || [])]);

  // Import necessary hooks and utilities
  const { colorScheme, memberShip, setMembership, headerColor } = useAppCommonDataProvider();
  const effectiveHeaderColor = headerColor || getTimeBasedHeaderColor();
  const { t } = useLocalization();
  const dispatch = useDispatch();

  // Sync memberShip from context to profileData (only after init from server)
  useEffect(() => {
    if (!isProfileInitialized.current && !membershipPickedRef.current) return;
    if (Array.isArray(memberShip)) {
      setProfileData((prev) => {
        if (JSON.stringify(prev.professionalMembership || []) === JSON.stringify(memberShip)) return prev;
        hasEditedMembershipRef.current = true;
        hasUserEditedRef.current = true;
        setIsProfileSaved(false);
        return { ...prev, professionalMembership: memberShip };
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(memberShip || [])]);

  // State variables
  const [isDegreeCleared, setIsDegreeCleared] = useState(false);
  const streamTouchedRef = useRef(false);

  // Stream can be set only once: lock it once a stream is saved on the server profile
  // Stream is set only once: lock it as soon as the saved profile has a real stream,
  // whether it comes from the saved stream id or from the saved degree / college.
  const isStreamLocked = (() => {
    const saved = unwrapProfile(ProfileState);
    if (getStreamLookupList(StreamState).length === 0) {
      // List not loaded yet: lock if the profile has any stream info, so it can't be changed meanwhile
      return getProfileStreamCandidates(saved).length > 0;
    }
    return Boolean(pickProfileStream(saved, StreamState));
  })();

  // The stream currently on this screen as { id, name }, resolved against the stream list
  const getCurrentStream = () => {
    const onScreen = pickProfileStream({ streamDetails: profileData?.streamDetails || [] }, StreamState);
    return onScreen || pickProfileStream(unwrapProfile(ProfileState), StreamState);
  };
  const [dateVisible, setDateVisible] = useState(false);
  const [aboutModalVisible, setAboutModalVisible] = useState(false);
  const [tempAboutText, setTempAboutText] = useState("");

  // Email OTP verification states
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const verifiedEmailRef = useRef("");
  const [cachedVerifiedEmail, setCachedVerifiedEmail] = useState("");

  // Remember a verified email on device so the green tick always shows for it
  const persistVerifiedEmail = (email) => {
    const clean = String(email || "").trim().toLowerCase();
    if (!clean) return;
    verifiedEmailRef.current = clean;
    setCachedVerifiedEmail(clean);
    AppStorage.saveKey("VERIFIED_EMAIL", clean).catch?.(() => {});
  };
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
      } else if (/already your email/i.test(String(res?.payload || ""))) {
        // Server says this email is already the account's email -> treat as verified
        persistVerifiedEmail(emailToVerify);
        setIsEmailVerified(true);
        dispatch(getAccountsSettingHit());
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
          persistVerifiedEmail(profileData.email);
        }
        setIsEmailVerified(true);
        setIsEmailOtpModalVisible(false);
        dispatch(getProfileHit({ showGlobalLoader: false }));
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
    // D.O.B. starts empty: a prefilled date would count as entered data
    return {
      email: "",
      dob: "",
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
  const hasUserEditedRef = useRef(false);
  const hasEditedMembershipRef = useRef(false);
  const [isProfileSaved, setIsProfileSaved] = useState(false);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  // Track the keyboard so the Save bar can sit right above it
  useEffect(() => {
    const showEvt = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvt = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const showSub = Keyboard.addListener(showEvt, () => setIsKeyboardOpen(true));
    const hideSub = Keyboard.addListener(hideEvt, () => setIsKeyboardOpen(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);
  const [isDeletingContact, setIsDeletingContact] = useState(false);

  // "+91 98765 43210" -> "9876543210" ("" if not a 10-digit number)
  const toTenDigit = (num) => {
    let d = String(num ?? "").replace(/\D/g, "");
    if (d.startsWith("91") && d.length === 12) d = d.substring(2);
    return d.length === 10 ? d : "";
  };

  // Returns an error if the additional contact at `index` repeats the
  // personal number or another additional contact (compared on 10 digits).
  const DUPLICATE_PERSONAL_MSG = "This number is already your personal contact number";
  const DUPLICATE_CONTACT_MSG = "This number is already added";
  const getContactDuplicateError = (list, index, personalNumber) => {
    const current = toTenDigit(list?.[index]);
    if (!current) return "";
    if (current === toTenDigit(personalNumber)) return DUPLICATE_PERSONAL_MSG;
    const repeated = (list || []).some(
      (v, i) => i < index && toTenDigit(v) === current
    );
    return repeated ? DUPLICATE_CONTACT_MSG : "";
  };
  const getAllContactDuplicateErrors = (list, personalNumber) =>
    (list || []).map((_, i) => getContactDuplicateError(list, i, personalNumber));

  const deleteAdditionalContact = (index) => {
    if (isDeletingContact) return;
    const current = Array.isArray(profileData?.clinicContactNumber)
      ? profileData.clinicContactNumber
      : [];
    if (index < 0 || index >= current.length) return;

    const removed = current[index];
    const remaining = current.filter((_, i) => i !== index);
    const nextList = remaining.length > 0 ? remaining : [""];

    const applyLocal = () => {
      setProfileData((prev) => ({ ...prev, clinicContactNumber: nextList }));
      setValidationErrors((prev) => {
        const errs = Array.isArray(prev?.clinicContactNumber) ? [...prev.clinicContactNumber] : null;
        if (!errs) return prev;
        errs.splice(index, 1);
        return { ...prev, clinicContactNumber: errs };
      });
    };

    // Empty / half-typed row was never saved on the server: just remove it.
    if (!toTenDigit(removed)) {
      applyLocal();
      return;
    }

    Alert.alert(
      t("translation.deleteContact") || "Delete contact",
      `${t("translation.deleteContactConfirm") || "Remove this number?"}\n${removed}`,
      [
        { text: t("translation.cancel") || "Cancel", style: "cancel" },
        {
          text: t("translation.delete") || "Delete",
          style: "destructive",
          onPress: () => {
            const personal = toTenDigit(profileData?.personalContactNumber);
            const registered = toTenDigit(unwrapProfile(ProfileState)?.mobile);
            const values = [
              ...(personal ? [personal] : []),
              ...remaining.map(toTenDigit).filter((n) => n && n !== personal),
            ];
            // The account's own registered mobile can't be an alternate number
            const uniqueValues = [...new Set(values)].filter((n) => n !== registered);

            setIsDeletingContact(true);
            dispatch(updateContactHit({ type: "altMobile", values: uniqueValues }))
              .unwrap()
              .then(() => {
                applyLocal();
                dispatch(updateProfileDraft({ clinicContactNumber: nextList.filter(Boolean) }));
                dispatch(getProfileHit({ showGlobalLoader: false }));
                dispatch(getDisplayProfileHit());
                dispatch(ProfilePercentage());
              })
              .catch((err) => {
                console.log("Delete contact failed:", err);
              })
              .finally(() => setIsDeletingContact(false));
          },
        },
      ]
    );
  };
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
    // Server value (GET /doctor/profile-completion-percentage) is the single source of truth,
    // so this header always matches the Profile tab.
    const rawServerPct =
      serverPercentageData?.profilePercentage ?? serverPercentageData?.data?.profilePercentage;
    const serverPct =
      rawServerPct !== undefined && rawServerPct !== null && String(rawServerPct).trim() !== ""
        ? Number(rawServerPct)
        : NaN;
    if (Number.isFinite(serverPct)) {
      return Math.max(0, Math.min(100, serverPct)) / 100;
    }
    try {
      const currentProfileObj = unwrapProfile(ProfileState);
      const hasDegree = Boolean(
        (Array.isArray(doctorEducationList) && doctorEducationList.length > 0) ||
        route?.params?.selectedDegree ||
        (!isDegreeCleared && currentProfileObj?.degreeDetails?.[0]?.name) ||
        (!isDegreeCleared && Array.isArray(currentProfileObj?.degreeDetails) && currentProfileObj.degreeDetails.length > 0)
      );
      const hasMembership = Boolean(
        (Array.isArray(profileData?.professionalMembership) && profileData.professionalMembership.length > 0) ||
        (Array.isArray(doctorMembershipList) && doctorMembershipList.length > 0) ||
        (Array.isArray(memberShip) && memberShip.length > 0) ||
        currentProfileObj?.professionalMembershipDetails?.[0]?.name
      );

      const merged = { ...(profileDraft || {}), ...(profileData || {}) };
      // fall back to draft values where local state is still empty
      Object.keys(profileDraft || {}).forEach((k) => {
        const v = merged[k];
        if (v === undefined || v === null || (typeof v === "string" && !v.trim()) || (Array.isArray(v) && v.length === 0)) {
          merged[k] = profileDraft[k];
        }
      });

      const percent = calculatePersonalProfilePercentage(merged, {
        specialtyList: doctorSpecialtyList,
        educationList: doctorEducationList,
        hasDegree,
        hasMembership,
      });
      return percent / 100;
    } catch (e) {
      console.log("Profile percentage error:", e);
      return 0;
    }
  };

  // Fetch the server completion % whenever the screen is shown
  useEffect(() => {
    if (isFocus) {
      dispatch(ProfilePercentage({ showGlobalLoader: false }));
    }
  }, [isFocus, dispatch]);

  // Animate progress bar when percentage changes
  useEffect(() => {
    const targetPercentage = getHeaderPercentage();
    Animated.timing(animatedProgress, {
      toValue: targetPercentage,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [profileData, serverPercentageData, route?.params?.progressValue, animatedProgress]);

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
            mobile = String(currentProfile?.mobile || currentProfile?.user?.mobile || currentProfile?.personalContactNumber || "");
          }

          // Fallback to AppStorage if mobile is empty
          if (!mobile) {
            try {
              const info = await AppStorage.getInfo();
              const profile = info ? (typeof info === 'string' ? JSON.parse(info) : info) : null;
              mobile = String(profile?.mobile || profile?.phone || profile?.user?.mobile || profile?.user?.phone || "");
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

          // compare on the last 10 digits so "+91 98..." and "98..." match
          const last10 = (v) => String(v ?? "").replace(/\D/g, "").slice(-10);
          const cleanMobileStr = last10(mobile);
          const seenAlt = new Set();
          const filteredAltMobiles = altMobileRaw.filter(num => {
            const numStr = last10(num);
            if (!numStr || numStr === cleanMobileStr || seenAlt.has(numStr)) return false;
            seenAlt.add(numStr);
            return true;
          });

          // altMobile on the server also holds the personal number; show only the extra ones
          const clinicContacts = filteredAltMobiles.map((num) =>
            String(num).startsWith("+91") ? String(num) : `+91 ${num}`
          );

          // Most doctor fields (address, experience, education, altMobile...) live under doctorProfile
          const doctorProfile = currentProfile?.doctorProfile || {};

          // Safe access to nested address (prefer doctorProfile.address when currentProfile.address is empty default object)
          const address =
            (hasAddressContent(doctorProfile?.address) ? doctorProfile.address : null) ||
            (hasAddressContent(currentProfile?.address) ? currentProfile.address : null) ||
            (doctorProfile?.address && typeof doctorProfile.address === "object" ? doctorProfile.address : null) ||
            (currentProfile?.address && typeof currentProfile.address === "object" ? currentProfile.address : null) ||
            {};
          const rawCoords = address?.coordinates;
          let coordLat = "";
          let coordLng = "";
          if (Array.isArray(rawCoords)) {
            coordLng = rawCoords[0] !== undefined && rawCoords[0] !== null && Number(rawCoords[0]) !== 0 ? String(rawCoords[0]) : "";
            coordLat = rawCoords[1] !== undefined && rawCoords[1] !== null && Number(rawCoords[1]) !== 0 ? String(rawCoords[1]) : "";
          } else if (rawCoords && typeof rawCoords === "object") {
            coordLat = rawCoords.latitude !== undefined && rawCoords.latitude !== null && String(rawCoords.latitude).trim() !== "" ? String(rawCoords.latitude) : "";
            coordLng = rawCoords.longitude !== undefined && rawCoords.longitude !== null && String(rawCoords.longitude).trim() !== "" ? String(rawCoords.longitude) : "";
          }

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
          // doctorProfile.streamName is the server-resolved name of doctorProfile.stream.
          // It is absent when the stored stream id is unknown, so the field stays empty.
          let streamNames = [];
          if (doctorProfile?.streamName) {
            streamNames = [doctorProfile.streamName];
          } else if (Array.isArray(currentProfile?.streamDetails) && currentProfile.streamDetails.length > 0) {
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
          // API shape: doctorProfile.education = [{ degree: <id>, college: <id>, yearOfPassing }]
          // with names in top-level degreeDetails / collegeDetails.
          const degreeDetailsList = Array.isArray(currentProfile?.degreeDetails)
            ? currentProfile.degreeDetails
            : Array.isArray(doctorProfile?.degreeDetails) ? doctorProfile.degreeDetails : [];
          const collegeDetailsList = Array.isArray(currentProfile?.collegeDetails)
            ? currentProfile.collegeDetails
            : Array.isArray(doctorProfile?.collegeDetails) ? doctorProfile.collegeDetails : [];
          const educationList = Array.isArray(doctorProfile?.education)
            ? doctorProfile.education
            : Array.isArray(currentProfile?.education) ? currentProfile.education : [];
          const findById = (list, id) =>
            id ? list.find((x) => String(x?.id || x?._id || "") === String(id)) : undefined;

          // get-profile's educationDetails carries every entry with degree / college names and
          // the year; degreeDetails only holds the first degree, so it is the fallback.
          const educationDetailsList = Array.isArray(currentProfile?.educationDetails)
            ? currentProfile.educationDetails
            : Array.isArray(doctorProfile?.educationDetails) ? doctorProfile.educationDetails : [];

          let rawDegreeDetails = [];
          if (educationDetailsList.length > 0) {
            rawDegreeDetails = educationDetailsList.map((item) => ({
              degree: item?.degree?.name || "",
              degreeId: item?.degree?.id || item?.degree?._id || "",
              collegeName: item?.college?.name || "",
              collegeId: item?.college?.id || item?.college?._id || "",
              year: item?.yearOfPassing ?? item?.year ?? "",
            }));
          } else if (educationList.length > 0) {
            rawDegreeDetails = educationList.map((edu, i) => {
              // Only fall back to the profile-level degree / college when the entry has none,
              // otherwise an unresolved id would show (and save) another entry's degree.
              const degreeObj = edu?.degree
                ? findById(degreeDetailsList, edu.degree)
                : findById(degreeDetailsList, doctorProfile?.degree) || degreeDetailsList[i];
              const collegeObj = edu?.college
                ? findById(collegeDetailsList, edu.college)
                : findById(collegeDetailsList, doctorProfile?.college) || collegeDetailsList[i];
              return {
                id: degreeObj?.id || (typeof edu?.degree === "string" ? edu.degree : ""),
                name: degreeObj?.name || "",
                collegeId: collegeObj?.id || (typeof edu?.college === "string" ? edu.college : ""),
                collegeName: collegeObj?.name || "",
                year: edu?.yearOfPassing || edu?.year || edu?.passingYear || "",
              };
            });
          } else if (degreeDetailsList.length > 0) {
            rawDegreeDetails = degreeDetailsList.map((d, i) => ({
              ...d,
              collegeName: d?.collegeName || collegeDetailsList[i]?.name || "",
            }));
          }

          if (Array.isArray(rawDegreeDetails) && rawDegreeDetails.length > 0) {
            const fetchedEduList = rawDegreeDetails.map((item) => {
              const degreeName =
                item?.degree?.name || item?.name || item?.degreeName || (typeof item?.degree === 'string' ? item.degree : "") || "";
              const collegeName =
                item?.college?.name || item?.collegeName || (typeof item?.college === "string" ? item.college : "") || item?.university || "";
              const passingYear =
                item?.year || item?.yearOfPassing || item?.passingYear || item?.completionYear || "";
              const degreeId = item?.degreeId || item?.degree?.id || item?.degree?._id || item?.id || item?._id || "";
              const collegeId = item?.collegeId || item?.college?.id || item?.college?._id || "";
              return {
                degree: degreeName,
                name: collegeName,
                year: passingYear,
                degreeId: degreeId,
                collegeId: collegeId,
              };
              // Keep entries even when names are missing (get-profile only names the
              // profile-level degree / college): dropping them here would delete them
              // from the server on the next save. Names are filled in below.
            }).filter((edu) => edu.degree || edu.name || edu.degreeId || edu.collegeId);

            // Don't replace degrees the user picked but hasn't saved yet
            if (fetchedEduList.length > 0 && !educationPickedRef.current) {
              dispatch(addEducation(fetchedEduList));
            }
          }

          // Extraction for Experience (doctorProfile.yearsOfExperience is the canonical server field)
          const expCandidates = [
            doctorProfile?.yearsOfExperience,
            currentProfile?.yearsOfExperience,
            doctorProfile?.experience,
            currentProfile?.experience,
          ];
          const rawExp = expCandidates.find((v) => v !== undefined && v !== null && String(v).trim() !== "");
          const extractedExperience = rawExp !== undefined ? String(rawExp) : "";

          // Extraction for Professional Membership
          let extractedMembership = [];
          const membershipDetailsArr =
            (Array.isArray(currentProfile?.professionalMembershipDetails) && currentProfile.professionalMembershipDetails.length > 0 && currentProfile.professionalMembershipDetails) ||
            (Array.isArray(currentProfile?.membershipDetails) && currentProfile.membershipDetails.length > 0 && currentProfile.membershipDetails) ||
            (Array.isArray(doctorProfile?.membershipDetails) && doctorProfile.membershipDetails.length > 0 && doctorProfile.membershipDetails) ||
            null;
          const rawMembership =
            membershipDetailsArr ||
            (Array.isArray(doctorProfile?.professionalMembership) && doctorProfile.professionalMembership.length > 0 && doctorProfile.professionalMembership) ||
            currentProfile?.professionalMembership ||
            currentProfile?.memberships ||
            [];

          const membershipLookupList = [
            membershipLookupState,
            membershipLookupState?.data,
            membershipLookupState?.data?.dropdownData,
            membershipLookupState?.dropdownData,
            membershipLookupState?.data?.data,
          ].find((c) => Array.isArray(c) && c.length > 0) || [];

          // Keep {id, name} so Save can send the ids back without guessing
          if (Array.isArray(rawMembership) && rawMembership.length > 0) {
            extractedMembership = rawMembership
              .map((m) => {
                if (m && typeof m === "object") {
                  const name = m?.name || m?.title || m?.label || m?.value || m?.dropdownValue || "";
                  const id = m?.id || m?._id || "";
                  return name ? { id: String(id), name: String(name) } : (id ? { id: String(id), name: String(id) } : null);
                }
                if (m) {
                  const str = String(m).trim();
                  const found = membershipLookupList.find(
                    (lk) => lk && typeof lk === "object" && (String(lk.id || lk._id || "") === str || String(lk.name || lk.label || lk.dropdownValue || "").trim().toLowerCase() === str.toLowerCase())
                  );
                  if (found) {
                    const resolvedName = found.name || found.label || found.value || found.dropdownValue || found.title || str;
                    const resolvedId = found.id || found._id || "";
                    return { id: String(resolvedId), name: String(resolvedName) };
                  }
                  return str;
                }
                return null;
              })
              .filter(Boolean);
          } else if (typeof rawMembership === "string" && rawMembership.trim()) {
            extractedMembership = [rawMembership.trim()];
          }

          // Server is the source of truth: replace (also with []) any stale redux/context list,
          // unless the user picked memberships on the Membership screen that aren't saved yet.
          let hasUnsavedPicks = false;
          if (membershipPickedRef.current && Array.isArray(latestMembershipListRef.current)) {
            if (JSON.stringify(extractedMembership) !== JSON.stringify(latestMembershipListRef.current)) {
              hasUnsavedPicks = true;
              hasEditedMembershipRef.current = true;
            }
            extractedMembership = latestMembershipListRef.current;
          } else {
            hasEditedMembershipRef.current = false;
            dispatch(addMembership(extractedMembership));
            if (setMembership && typeof setMembership === 'function') {
              setMembership((prev) =>
                JSON.stringify(prev || []) === JSON.stringify(extractedMembership) ? prev : extractedMembership
              );
            }
          }

          const usePickedSpeciality =
            specialtyEditedRef.current &&
            Array.isArray(latestSpecialtyListRef.current) &&
            latestSpecialtyListRef.current.length > 0;
          if (usePickedSpeciality && JSON.stringify(latestSpecialtyListRef.current) !== JSON.stringify(extractedSpeciality)) {
            hasUnsavedPicks = true;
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
              address: address?.homeAddress || address?.address || (typeof currentProfile?.address === "string" ? currentProfile.address : "") || "",
              homeAddress: address?.homeAddress || address?.address || (typeof currentProfile?.address === "string" ? currentProfile.address : "") || "",
              city: address?.city || currentProfile?.city || "",
              state: address?.state || currentProfile?.state || "",
              pincode: address?.pincode || address?.zipCode || currentProfile?.pincode || "",
              coordinates: {
                latitude: coordLat,
                longitude: coordLng,
              },
            },
            streamDetails: streamNames,
            speciality: usePickedSpeciality ? latestSpecialtyListRef.current : extractedSpeciality,
            professionalMembership: extractedMembership,
          };

          console.log(
            "Updated profile data:",
            JSON.stringify(updatedProfileData, null, 2)
          );
          setProfileData({
            ...updatedProfileData,
            clinicContactNumber: Array.isArray(updatedProfileData?.clinicContactNumber)
              ? updatedProfileData.clinicContactNumber
              : [],
            streamDetails: Array.isArray(updatedProfileData?.streamDetails)
              ? updatedProfileData.streamDetails
              : [],
            speciality: Array.isArray(updatedProfileData?.speciality)
              ? updatedProfileData.speciality
              : [],
            professionalMembership: updatedProfileData.professionalMembership || [],
            address: { ...updatedProfileData.address },
          });

          // The address screen hands values back through AppStorage; seed it with the
          // server address so a stale copy from an older session can't overwrite it on focus.
          try {
            await AppStorage.setAddress(JSON.stringify({
              homeAddress: updatedProfileData.address?.homeAddress || "",
              address: updatedProfileData.address?.homeAddress || "",
              city: updatedProfileData.address?.city || "",
              state: updatedProfileData.address?.state || "",
              pincode: updatedProfileData.address?.pincode || "",
              latitude: coordLat || null,
              longitude: coordLng || null,
            }));
          } catch (e) {
            console.log("Could not sync address to storage:", e);
          }
          // Picks not saved yet keep the Save button visible
          setIsProfileSaved(!hasUnsavedPicks);
          hasUserEditedRef.current = hasUnsavedPicks;
          isProfileInitialized.current = true;

          const isBackendVerified = isServerEmailVerified(currentProfile, updatedProfileData?.email, AccountsSetting);
          const currentEmailClean = (updatedProfileData?.email || "").trim().toLowerCase();
          if (isBackendVerified && currentEmailClean) {
            verifiedEmailRef.current = currentEmailClean;
          }
          const isVerifiedForThisEmail =
            isBackendVerified ||
            (Boolean(verifiedEmailRef.current) && currentEmailClean === verifiedEmailRef.current);
          setIsEmailVerified(Boolean(isVerifiedForThisEmail));
        } catch (error) {
          console.error("Error processing ProfileState:", error);
        }
      }
    };

    initializeProfile();
  }, [ProfileState, ProfileLoading, StreamState]);

  // Fill in degree / college names that get-profile doesn't send
  const resolvingEduRef = useRef(false);
  useEffect(() => {
    const list = Array.isArray(doctorEducationList) ? doctorEducationList : [];
    const missing = list.some((e) => (e?.degreeId && !e?.degree) || (e?.collegeId && !e?.name));
    if (!missing || resolvingEduRef.current) return;
    const allStreams = getStreamLookupList(StreamState).map((s) => s?.id || s?._id).filter(Boolean);
    if (allStreams.length === 0) return; // wait for the stream list
    resolvingEduRef.current = true;
    const preferred = [getCurrentStream()?.id].filter(Boolean);
    resolveEducationNames(list, preferred, allStreams)
      .then((updated) => {
        if (updated) dispatch(addEducation(updated));
      })
      .finally(() => {
        resolvingEduRef.current = false;
      });
  }, [doctorEducationList, StreamState]);

  // get-profile can send fewer education entries than the doctor card (the Education
  // screen falls back to the card). If the card has more, fill the list from it so the
  // Degree field, the Education screen and the save payload all use every entry.
  const doctorCardData = useSelector((state) => state?.doctor?.card?.data);
  const cardRefreshPendingRef = useRef(false);
  const refreshDoctorCard = useCallback(() => {
    cardRefreshPendingRef.current = true;
    Promise.resolve(dispatch(getDoctorsCardHit())).finally(() => {
      cardRefreshPendingRef.current = false;
    });
  }, [dispatch]);
  useEffect(() => {
    refreshDoctorCard();
  }, [refreshDoctorCard]);
  useEffect(() => {
    if (educationPickedRef.current || cardRefreshPendingRef.current) return;
    const card = Array.isArray(doctorCardData) ? doctorCardData[0] : doctorCardData;
    const cardEdu = Array.isArray(card?.educationDetails) ? card.educationDetails : [];
    const reduxList = Array.isArray(doctorEducationList) ? doctorEducationList : [];
    console.log("📚 Degree sources -> redux:", reduxList.length, "card:", cardEdu.length);
    if (cardEdu.length <= reduxList.length) return;
    const mapped = cardEdu
      .map((item) => ({
        degree: item?.degree?.name || item?.degreeName || (typeof item?.degree === "string" && !/^[a-f0-9]{24}$/i.test(item.degree) ? item.degree : ""),
        degreeId: item?.degree?.id || item?.degree?._id || item?.degreeId || (typeof item?.degree === "string" && /^[a-f0-9]{24}$/i.test(item.degree) ? item.degree : ""),
        name: item?.college?.name || item?.collegeName || (typeof item?.college === "string" && !/^[a-f0-9]{24}$/i.test(item.college) ? item.college : ""),
        collegeId: item?.college?.id || item?.college?._id || item?.collegeId || (typeof item?.college === "string" && /^[a-f0-9]{24}$/i.test(item.college) ? item.college : ""),
        year: item?.yearOfPassing ?? item?.year ?? item?.passingYear ?? "",
      }))
      .filter((e) => e.degree || e.name || e.degreeId || e.collegeId);
    if (mapped.length > reduxList.length) dispatch(addEducation(mapped));
  }, [doctorCardData, doctorEducationList]);

  // Coming back from the Education screen after adding / editing: save right away
  const lastAutoSaveRef = useRef(null);
  useEffect(() => {
    const token = route?.params?.educationChangedAt;
    if (!token || token === lastAutoSaveRef.current) return;
    lastAutoSaveRef.current = token;
    hasUserEditedRef.current = true;
    setIsProfileSaved(false);
    handleProfile();
  }, [route?.params?.educationChangedAt]);

  // Once the stream list is loaded, replace a missing / stale stream id with the
  // real stream (from the saved degree / college) unless the user picked one.
  useEffect(() => {
    if (streamTouchedRef.current) return;
    if (getStreamLookupList(StreamState).length === 0 || !ProfileState) return;
    const current = profileData?.streamDetails?.[0];
    const currentKey = current && typeof current === "object" ? current?.id || current?._id || current?.name : current;
    if (currentKey && isKnownStream(currentKey, StreamState)) return;
    const picked = pickProfileStream(unwrapProfile(ProfileState), StreamState);
    if (!picked) return;
    setProfileData((prev) => ({ ...prev, streamDetails: [picked.name] }));
    dispatch(updateProfileDraft({ streamId: picked.id, selectedStream: picked.name, stream: picked.name }));
  }, [StreamState, ProfileState, profileData?.streamDetails?.[0]]);

  // Email verified status lives in /doctor/accounts-setting (same source as Settings > Account)
  useEffect(() => {
    dispatch(getAccountsSettingHit());
    (async () => {
      try {
        const cached = await AppStorage.getObject("ACCOUNTS_SETTING_CACHE");
        const savedVerifiedEmail = await AppStorage.getKey("VERIFIED_EMAIL");
        const cachedEmail = cached?.verified?.email === true ? cached?.email : null;
        const verified = String(cachedEmail || savedVerifiedEmail || "").trim().toLowerCase();
        if (verified) {
          if (!verifiedEmailRef.current) verifiedEmailRef.current = verified;
          setCachedVerifiedEmail(verified);
        }
      } catch (e) {
        console.log("Could not read cached email verification:", e);
      }
    })();
  }, []);

  // Sync email verification status from backend ProfileState whenever it updates (e.g. after Save / getProfileHit)
  useEffect(() => {
    if (ProfileState) {
      const currentProfile = Array.isArray(ProfileState) ? ProfileState[0] : ProfileState;
      const isBackendVerified = isServerEmailVerified(currentProfile, profileData?.email, AccountsSetting);
      const currentEmailClean = (profileData?.email || "").trim().toLowerCase();
      if (isBackendVerified && currentEmailClean) {
        if (currentEmailClean !== cachedVerifiedEmail) persistVerifiedEmail(currentEmailClean);
        verifiedEmailRef.current = currentEmailClean;
      } else if (cachedVerifiedEmail && currentEmailClean === cachedVerifiedEmail) {
        verifiedEmailRef.current = cachedVerifiedEmail;
      }
      const isVerifiedForThisEmail =
        isBackendVerified ||
        (Boolean(verifiedEmailRef.current) && currentEmailClean === verifiedEmailRef.current);
      setIsEmailVerified(Boolean(isVerifiedForThisEmail));
    }
  }, [ProfileState, AccountsSetting, cachedVerifiedEmail, profileData?.email]);

  useEffect(() => {
    if (route?.params?.selectedStream) {
      hasUserEditedRef.current = true;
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
              const newLat =
                addressParse?.latitude !== undefined && addressParse?.latitude !== null && String(addressParse.latitude).trim() !== ""
                  ? String(addressParse.latitude)
                  : (prev?.address?.coordinates?.latitude || "");
              const newLng =
                addressParse?.longitude !== undefined && addressParse?.longitude !== null && String(addressParse.longitude).trim() !== ""
                  ? String(addressParse.longitude)
                  : (prev?.address?.coordinates?.longitude || "");

              const isChanged =
                newHomeAddress !== (prev?.address?.homeAddress || "") ||
                newState !== (prev?.address?.state || "") ||
                newCity !== (prev?.address?.city || "") ||
                newPincode !== (prev?.address?.pincode || "") ||
                newLat !== (prev?.address?.coordinates?.latitude || "") ||
                newLng !== (prev?.address?.coordinates?.longitude || "");

              if (isChanged) {
                hasUserEditedRef.current = true;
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
                    coordinates: {
                      latitude: newLat,
                      longitude: newLng,
                    },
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
    hasUserEditedRef.current = false;
    isProfileInitialized.current = false;
    dispatch(getStreamHit());
    dispatch(getSpecialityHit());
    dispatch(getMembershipHit());
    dispatch(getProfileHit())
      .finally(() => {
        if (!hasUserEditedRef.current) {
          isProfileInitialized.current = false;
        }
      });
  }, [dispatch]);

  // Debug ProfileState changes

  // Check if all required fields are filled
  const isAllFieldsFilled = () => {
    const currentProfileObj = unwrapProfile(ProfileState);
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
      (!isDegreeCleared && currentProfileObj?.degreeDetails?.[0]?.name) ||
      (!isDegreeCleared && Array.isArray(currentProfileObj?.degreeDetails) && currentProfileObj.degreeDetails.length > 0)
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
    const currentProfileObj = unwrapProfile(ProfileState);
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
    const currentStreamKey =
      currentStream && typeof currentStream === "object"
        ? currentStream?.id || currentStream?._id || currentStream?.name
        : currentStream;
    newErrors.stream = currentStreamKey && isKnownStream(currentStreamKey, StreamState) ? "" : "Please select your stream";

    // Degree validation
    const hasDegree = Boolean(
      (Array.isArray(doctorEducationList) && doctorEducationList.length > 0) ||
      route?.params?.selectedDegree ||
      (!isDegreeCleared && currentProfileObj?.degreeDetails?.[0]?.name) ||
      (!isDegreeCleared && Array.isArray(currentProfileObj?.degreeDetails) && currentProfileObj.degreeDetails.length > 0)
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
          const dupError = getContactDuplicateError(
            profileData?.clinicContactNumber,
            index,
            profileData?.personalContactNumber
          );
          clinicErrors[index] = dupError;
          if (dupError) {
            hasErrors = true;
          } else {
            cleanClinicNumbers.push(validation.cleanNumber);
          }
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
        const idCandidate = item?.id || item?._id || item?.dropdownId;
        if (idCandidate && isObjectId(String(idCandidate))) return String(idCandidate).trim();
      } else if (typeof item === 'string') {
        if (isObjectId(item)) return item.trim();
        const masterList = [
          membershipLookupState,
          membershipLookupState?.data,
          membershipLookupState?.data?.dropdownData,
          membershipLookupState?.dropdownData,
          membershipLookupState?.data?.data,
        ].find((c) => Array.isArray(c) && c.length > 0) || [];
        const allLists = [
          ...(Array.isArray(profileData?.professionalMembership) ? profileData.professionalMembership : []),
          ...(Array.isArray(doctorMembershipList) ? doctorMembershipList : []),
          ...(Array.isArray(memberShip) ? memberShip : []),
          ...(Array.isArray(currentProfileObj?.professionalMembershipDetails) ? currentProfileObj.professionalMembershipDetails : []),
          ...(Array.isArray(currentProfileObj?.membershipDetails) ? currentProfileObj.membershipDetails : []),
          ...masterList,
        ];
        const target = item.trim().toLowerCase();
        const match = allLists.find(m => {
          if (!m || typeof m !== 'object') return false;
          const label = m?.name || m?.label || m?.value || m?.dropdownValue || m?.dropdownName || m?.text || m?.title || "";
          return String(label).trim().toLowerCase() === target;
        });
        const matchId = match?.id || match?._id || match?.dropdownId;
        if (matchId && isObjectId(String(matchId))) {
          return String(matchId).trim();
        }
      }
      return null;
    };

    let membershipIds = [];
    if (Array.isArray(profileData?.professionalMembership)) {
      membershipIds = profileData.professionalMembership.map(extractMembershipId).filter(Boolean);
    }
    membershipIds = [...new Set(membershipIds)];


    const registeredMobile = String(currentProfileObj?.mobile || currentProfileObj?.user?.mobile || "")
      .replace(/\D/g, "")
      .slice(-10);
    // Clean altMobile to be array of 10-digit strings (no +91 prefix)
    const rawAltMobiles = [personalValidation.cleanNumber, ...cleanClinicNumbers];
    const altMobileClean = rawAltMobiles
      .map(num => String(num).replace(/\D/g, ""))
      .map(num => num.startsWith("91") && num.length === 12 ? num.substring(2) : num)
      .filter(num => num.length === 10)
      // The account's own registered mobile can't be an alternate number (server: 409 already registered)
      .filter(num => num !== registeredMobile);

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

    const streamValRaw =
      route?.params?.streamId ||
      profileData?.streamId ||
      selectedStream?.key ||
      (currentProfileObj?.streamDetails?.[0]?.id || currentProfileObj?.streamDetails?.[0]?._id) ||
      (currentProfileObj?.stream?.id || currentProfileObj?.stream?._id || (typeof currentProfileObj?.stream === 'string' ? currentProfileObj.stream : '')) ||
      (currentProfileObj?.doctorProfile?.stream) ||
      profileDraft?.streamId ||
      "";
    // Never send a stream id the stream list doesn't know
    const streamVal = isKnownStream(streamValRaw, StreamState) ? streamValRaw : "";

    const expVal =
      profileData?.experience !== undefined && profileData?.experience !== null && String(profileData.experience).trim() !== ""
        ? profileData.experience
        : currentProfileObj?.doctorProfile?.yearsOfExperience ?? currentProfileObj?.yearsOfExperience ?? currentProfileObj?.experience ?? "";
    const parsedExp = parseInt(expVal, 10);
    const yearsOfExperienceVal = !isNaN(parsedExp) ? parsedExp : 0;

    const dobVal = profileData?.dob || currentProfileObj?.doctorProfile?.dob || currentProfileObj?.dob;

    const coordObj = profileData?.address?.coordinates;
    const latStr =
      coordObj && !Array.isArray(coordObj) && coordObj.latitude != null && String(coordObj.latitude).trim() !== ""
        ? String(coordObj.latitude).trim()
        : Array.isArray(coordObj) && coordObj[1] != null && Number(coordObj[1]) !== 0
          ? String(coordObj[1])
          : profileData?.address?.latitude != null && String(profileData.address.latitude).trim() !== ""
            ? String(profileData.address.latitude).trim()
            : "";
    const lngStr =
      coordObj && !Array.isArray(coordObj) && coordObj.longitude != null && String(coordObj.longitude).trim() !== ""
        ? String(coordObj.longitude).trim()
        : Array.isArray(coordObj) && coordObj[0] != null && Number(coordObj[0]) !== 0
          ? String(coordObj[0])
          : profileData?.address?.longitude != null && String(profileData.address.longitude).trim() !== ""
            ? String(profileData.address.longitude).trim()
            : "";

    // Prepare API payload matching backend exact schema
    const apiPayload = {
      name: {
        firstName: profileData?.firstName?.trim() || "",
        lastName: profileData?.lastName?.trim() || "",
      },
      email: profileData?.email?.trim() || "",
      about: profileData?.about?.trim() || "",
      ...(moment(dobVal).isValid() ? { dob: moment(dobVal).format("YYYY-MM-DD") } : {}),
      state: profileData?.address?.state?.trim() || "",
      city: profileData?.address?.city?.trim() || "",
      pincode: profileData?.address?.pincode?.trim() || "",
      homeAddress: profileData?.address?.homeAddress?.trim() || profileData?.address?.address?.trim() || "",
      latitude: latStr,
      longitude: lngStr,
      altMobile: [...new Set(altMobileClean)],
      gender: (profileData?.gender || currentProfileObj?.doctorProfile?.gender || currentProfileObj?.gender || "male").toLowerCase(),
      stream: streamVal,
      speciality: specIds,
      professionalMembership: membershipIds,
      yearsOfExperience: yearsOfExperienceVal,
    };

    // submit-profile overwrites the whole profile: leave out fields that are empty
    // instead of sending 0 / "" / [] (which would wipe what the server has).
    const hasExperienceInput = String(expVal ?? "").trim().length > 0;
    if (!hasExperienceInput) {
      delete apiPayload.yearsOfExperience;
    }
    console.log("📚 EDUCATION LIST (before payload):", JSON.stringify(doctorEducationList, null, 2));
    // Full education list, in the server's shape: [{ degree, college, yearOfPassing }]
    // The backend writes degree / college from education[0] itself, so only the list is sent.
    const isId = (v) => typeof v === "string" && /^[0-9a-fA-F]{24}$/.test(v.trim());
    const currentYear = new Date().getFullYear();
    let badYear = false;
    const educationPayload = (Array.isArray(doctorEducationList) ? doctorEducationList : [])
      .filter((e) => isId(e?.degreeId) || isId(e?.collegeId))
      .map((e) => {
        const entry = {};
        if (isId(e?.degreeId)) entry.degree = e.degreeId.trim();
        if (isId(e?.collegeId)) entry.college = e.collegeId.trim();
        if (e?.year !== undefined && e?.year !== null && String(e.year).trim() !== "") {
          const yr = Number(String(e.year).trim());
          if (Number.isInteger(yr) && yr >= 1950 && yr <= currentYear) entry.yearOfPassing = yr;
          else badYear = true;
        }
        return entry;
      });
    if (educationPayload.length === 0) {
      setValidationErrors((prev) => ({ ...prev, degree: "Please select your degree" }));
      Alert.alert(t("translation.error"), "Please select your degree");
      return;
    }
    if (badYear) {
      Alert.alert(t("translation.error"), `Year of passing must be between 1950 and ${currentYear}`);
      return;
    }
    apiPayload.education = educationPayload;

    // No hardcoded fallback ids: an unknown stream / speciality is left out
    if (!streamVal) delete apiPayload.stream;
    if (specIds.length === 0) delete apiPayload.speciality;
    const hasUnresolvedMemberships =
      Array.isArray(profileData?.professionalMembership) &&
      profileData.professionalMembership.length > 0 &&
      membershipIds.length === 0;
    const serverHadMemberships =
      (Array.isArray(currentProfileObj?.professionalMembershipDetails) && currentProfileObj.professionalMembershipDetails.length > 0) ||
      (Array.isArray(currentProfileObj?.doctorProfile?.professionalMembership) && currentProfileObj.doctorProfile.professionalMembership.length > 0);
    if (hasUnresolvedMemberships || (membershipIds.length === 0 && !hasEditedMembershipRef.current && serverHadMemberships)) {
      delete apiPayload.professionalMembership;
    }
    const addressKeys = ["state", "city", "pincode", "homeAddress", "latitude", "longitude"];
    if (!["state", "city", "pincode", "homeAddress"].some((k) => String(apiPayload[k] || "").trim())) {
      addressKeys.forEach((k) => delete apiPayload[k]);
    } else {
      ["latitude", "longitude"].forEach((k) => {
        if (!String(apiPayload[k] || "").trim()) delete apiPayload[k];
      });
    }

    console.log("==========================================");
    console.log("🚀 SUBMIT PROFILE API ENDPOINT: PUT /doctor/submit-profile");
    console.log("📦 SUBMIT PROFILE API PAYLOAD:", JSON.stringify(apiPayload, null, 2));
    console.log("==========================================");

    // Call update-contact API for altMobile
    // Background sync: no popup, the profile save shows its own result
    dispatch(updateContactHit({
      type: "altMobile",
      values: apiPayload.altMobile || [],
      silent: true,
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
            homeAddress: apiPayload.homeAddress || "",
            city: apiPayload.city || "",
            state: apiPayload.state || "",
            pincode: apiPayload.pincode || "",
            address: apiPayload.homeAddress || "",
            latitude: apiPayload.latitude || null,
            longitude: apiPayload.longitude || null,
          }));
        }
        dispatch(updateProfileDraft({
          ...apiPayload,
          streamId: streamVal,
          degreeId: educationPayload[0]?.degree || "",
          collegeId: educationPayload[0]?.college || "",
        }));
        // SubmitProfileHit already shows the success alert
        console.log("API Response:", response);
        hasUserEditedRef.current = false;
        hasEditedMembershipRef.current = false;
        specialtyEditedRef.current = false;
        membershipPickedRef.current = false;
        educationPickedRef.current = false;
        isProfileInitialized.current = false;
        dispatch(getProfileHit({ showGlobalLoader: false }));
        dispatch(getDisplayProfileHit());
        refreshDoctorCard();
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
              ? "#000000"
              : colorScheme === "dark"
                ? "#212121"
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
                ? "#000000"
                : colorScheme === "dark"
                  ? "#212121"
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
                <Animated.View
                  style={[
                    styles.progressBar,
                    {
                      width: animatedProgress.interpolate({
                        inputRange: [0, 1],
                        outputRange: ["0%", "100%"],
                      }),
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
                    ? "#000000"
                    : colorScheme === "dark"
                      ? "#212121"
                      : "#F8FAFC",
              },
            ]}
          >
            {/* About Field */}
            <RenderField
              hasUserEditedRef={hasUserEditedRef}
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
                        ? "#2C2C2C"
                        : "#E5E5EA",
                    backgroundColor:
                      colorScheme === "dark" || colorScheme === "justDark"
                        ? "#2C2C2C"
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
                          ? "#2C2C2C"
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
                        hasUserEditedRef.current = true;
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
                          ? "#2C2C2C"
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
                            ? "#2C2C2C"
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

              hasUserEditedRef={hasUserEditedRef}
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
              hasUserEditedRef={hasUserEditedRef}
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
              hasUserEditedRef={hasUserEditedRef}
              textInputId="dob"
              label={t("translation.dobRequired") || "D.O.B*"}
              value={profileData?.dob && moment(profileData.dob).isValid() ? moment(profileData.dob).format("DD/MM/YYYY") : ""}
              profileData={profileData}
              setProfileData={setProfileData}
              validationErrors={validationErrors}
              setValidationErrors={setValidationErrors}
              editable={false}
              onPress={() => setDateVisible(true)}
              setIsProfileSaved={setIsProfileSaved}
            />
            <RenderField
              hasUserEditedRef={hasUserEditedRef}
              textInputId="email"
              label={t("translation.email") || "Email"}
              profileData={profileData}
              setProfileData={setProfileData}
              validationErrors={validationErrors}
              setValidationErrors={setValidationErrors}
              keyboardType="email-address"
              editable={true}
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
                hasUserEditedRef.current = true;
                setProfileData((prev) => ({ ...prev, dob: dates }));
                setIsProfileSaved(false);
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
                    color: colorScheme === "light" ? "#94A3B8" : "#A0A0A0",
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
                    borderBottomColor: getUnderlineColor(colorScheme),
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
                        colorScheme === "light" ? "#0F172A" : "#FFFFFF",
                    },
                  ]}
                  value={profileData?.personalContactNumber || ""}
                  onChangeText={(value) => {
                    const formattedValue = formatMobileNumber(value);
                    hasUserEditedRef.current = true;
                    setIsProfileSaved(false);

                    setProfileData((prev) => ({
                      ...prev,
                      personalContactNumber: formattedValue,
                    }));
                    setValidationErrors((prev) => ({
                      ...prev,
                      clinicContactNumber: getAllContactDuplicateErrors(
                        profileData?.clinicContactNumber,
                        formattedValue
                      ),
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
                    <React.Fragment key={index}>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        marginTop: index === 0 ? 16 : 14,
                        paddingLeft: 60,
                      }}
                    >
                      {isLastRow && canAddMore ? (
                        <TouchableOpacity
                          activeOpacity={0.7}
                          onPress={() => {
                            let list = [...contacts];
                            if (list.length >= 3) return;
                            const lastValue = list[list.length - 1];
                            if (!toTenDigit(lastValue)) {
                              Alert.alert(
                                "Add contact",
                                "Please enter a valid number before adding another contact."
                              );
                              return;
                            }
                            const dupErrors = getAllContactDuplicateErrors(
                              list,
                              profileData?.personalContactNumber
                            );
                            if (dupErrors.some(Boolean)) {
                              setValidationErrors((prev) => ({
                                ...prev,
                                clinicContactNumber: dupErrors,
                              }));
                              return;
                            }
                            list.push("");
                            setProfileData((prev) => ({
                              ...prev,
                              clinicContactNumber: list,
                            }));
                            setIsProfileSaved(false);
                          }}
                          accessibilityLabel="Add another contact number"
                          hitSlop={8}
                          style={{
                            marginRight: 12,
                            width: 28,
                            height: 28,
                            borderRadius: 14,
                            borderWidth: 1.5,
                            borderColor: colorScheme === "light" ? "#94A3B8" : "#6B7280",
                            backgroundColor: colorScheme === "light" ? "#F1F5F9" : "rgba(255, 255, 255, 0.08)",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 18,
                              lineHeight: 20,
                              fontWeight: "700",
                              color: colorScheme === "light" ? "#0F172A" : "#FFFFFF",
                            }}
                          >
                            +
                          </Text>
                        </TouchableOpacity>
                      ) : (
                        <View style={{ width: 40 }} />
                      )}

                      <View
                        style={[
                          styles.fieldInputContainer,
                          {
                            flex: 1,
                            borderBottomWidth: UNDERLINE_WIDTH,
                            borderBottomColor: getUnderlineColor(colorScheme),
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
                                colorScheme === "light" ? "#0F172A" : "#FFFFFF",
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
                            setValidationErrors((prev) => ({
                              ...prev,
                              clinicContactNumber: getAllContactDuplicateErrors(
                                list,
                                profileData?.personalContactNumber
                              ),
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

                      {index > 0 || (contactValue && String(contactValue).trim()) ? (
                        <TouchableOpacity
                          activeOpacity={0.7}
                          disabled={isDeletingContact}
                          hitSlop={8}
                          onPress={() => deleteAdditionalContact(index)}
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
                    {validationErrors.clinicContactNumber?.[index] ? (
                      <Text
                        style={[
                          styles.errorText,
                          { width: "65%", alignSelf: "flex-end", marginRight: 32 },
                        ]}
                      >
                        {validationErrors.clinicContactNumber[index]}
                      </Text>
                    ) : null}
                    </React.Fragment>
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
              disabled={isStreamLocked}
              helperText={
                t("translation.streamLockedMsg") !== "translation.streamLockedMsg" && t("translation.streamLockedMsg")
                  ? t("translation.streamLockedMsg")
                  : "Stream can't be changed once it has been added."
              }
              onStreamSelect={(streamId) => {
                // Fetch degrees when stream is selected
                dispatch(getDegreeHit(streamId));
                streamTouchedRef.current = true;
                const picked = getStreamLookupList(StreamState).find((s) => (s?.id || s?._id) === streamId);
                dispatch(updateProfileDraft({ streamId, selectedStream: picked?.name || "", stream: picked?.name || "" }));
              }}
              onStreamChange={() => {
                setIsDegreeCleared(true);
              }}
              navigation={navigation}
            />

            <FloatingDropdownField
              label={t("translation.selectDegree") || "Degree*"}
              value={
                getEducationDisplay(doctorEducationList) ||
                route?.params?.selectedDegree ||
                (!isDegreeCleared && unwrapProfile(ProfileState)?.degreeDetails?.map((elem) => elem.name).filter(Boolean).join(", ")) ||
                ""
              }
              disabled={!getCurrentStream()}
              onPress={() => {
                educationPickedRef.current = true;
                const currentProfileObj = unwrapProfile(ProfileState);
                const degreeValue =
                  (Array.isArray(doctorEducationList) && doctorEducationList.length > 0
                    ? doctorEducationList.map((e) => e.degree).filter(Boolean).join(", ")
                    : "") ||
                  route?.params?.selectedDegree ||
                  (!isDegreeCleared && currentProfileObj?.degreeDetails?.map((elem) => elem.name).filter(Boolean).join(", ")) ||
                  "";

                const hasDegreeData = Boolean(degreeValue && degreeValue.trim().length > 0);

                const currentStream = getCurrentStream();
                if (hasDegreeData) {
                  navigation.navigate("Qualification", {
                    currentStreamId: currentStream?.id || "",
                    currentStreamName: currentStream?.name || "",
                    selectedDegree: route?.params?.selectedDegree || doctorEducationList?.[0]?.degree || currentProfileObj?.degreeDetails?.[0]?.name,
                    selectedCollege: route?.params?.selectedCollege || doctorEducationList?.[0]?.name || currentProfileObj?.degreeDetails?.[0]?.collegeName || currentProfileObj?.degreeDetails?.[0]?.college,
                    selectedYear: route?.params?.selectedYear || doctorEducationList?.[0]?.year || currentProfileObj?.degreeDetails?.[0]?.passingYear || currentProfileObj?.degreeDetails?.[0]?.year,
                  });
                } else {
                  const streamId = currentStream?.id || "";
                  if (currentStream?.id) {
                    dispatch(updateProfileDraft({ streamId: currentStream.id, selectedStream: currentStream.name, stream: currentStream.name }));
                  }
                  navigation.navigate("SelectDegree", { streamId });
                }
              }}
            />

            <FloatingDropdownField
              label={t("translation.specialityRequired") || "Speciality*"}
              value={getSpecialList(profileData?.speciality, SpecialityState, ProfileState)}
              onPress={() => {
                specialtyEditedRef.current = true;
                dispatch(addSpecialty(profileData?.speciality || []));
                navigation.navigate("SelectSpecial");
              }}
            />

            <FloatingDropdownField
              label={t("translation.professionalMembership") || "Professional membership"}
              value={getMembershipDisplay(profileData?.professionalMembership, memberShip, ProfileState)}
              onPress={() => {
                membershipPickedRef.current = true;
                dispatch(addMembership(profileData?.professionalMembership || memberShip || []));
                navigation.navigate("MembershipSelect");
              }}
            />

            <RenderField

              hasUserEditedRef={hasUserEditedRef}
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

        {/* Save shows when something changed or a required field is still empty.
            It is in the normal layout (negative margin overlays the list) instead of
            position: absolute, so KeyboardAvoidingView lifts it above the keyboard. */}
        {(!isProfileSaved || !isAllFieldsFilled()) && (
          <View
            pointerEvents="box-none"
            style={{
              height: isKeyboardOpen ? 72 : 120,
              marginTop: isKeyboardOpen ? -72 : -120,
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

            {/* Always tappable: handleProfile validates and highlights empty required fields */}
            <RightButton
              backgroundColor="#22C55E"
              onPress={() => {
                handleProfile();
              }}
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

const getStreamLookupList = (StreamState) =>
  Array.isArray(StreamState) ? StreamState : Array.isArray(StreamState?.data) ? StreamState.data : [];

// A 24-char hex value is an id; it only counts if the stream list knows it.
// Until the list has loaded we trust the value.
const isKnownStream = (streamVal, StreamState) => {
  const str = String(streamVal || "").trim();
  if (!str) return false;
  const list = getStreamLookupList(StreamState);
  if (list.length === 0) return true;
  return list.some((s) => s?.id === str || s?._id === str || s?.name === str || s?.label === str);
};

// Where a profile's stream can come from, best first. The saved stream id can be
// stale (backend then returns streamDetails: []), so fall back to the streamId on
// the saved degree / college, which the backend always fills in.
const getProfileStreamCandidates = (p) => {
  if (!p) return [];
  return [
    p?.doctorProfile?.streamName,
    ...(Array.isArray(p?.streamDetails) ? p.streamDetails : []),
    p?.stream,
    p?.doctorProfile?.stream,
    ...(Array.isArray(p?.degreeDetails) ? p.degreeDetails.map((d) => d?.streamId) : []),
    ...(Array.isArray(p?.collegeDetails) ? p.collegeDetails.map((c) => c?.streamId) : []),
  ].filter(Boolean);
};

// First candidate that is a real stream, as { id, name }
const pickProfileStream = (profile, StreamState) => {
  const list = getStreamLookupList(StreamState);
  if (list.length === 0) return null;
  for (const c of getProfileStreamCandidates(profile)) {
    const key = String((typeof c === "object" ? c?.id || c?._id || c?.name : c) || "").trim();
    if (!key) continue;
    const found = list.find((s) => s?.id === key || s?._id === key || s?.name === key || s?.label === key);
    if (found) return { id: found.id || found._id, name: found.name || found.label || "" };
  }
  return null;
};

const resolveStreamName = (streamVal, StreamState, ProfileState) => {
  if (!streamVal) return null;
  if (typeof streamVal === 'object') return streamVal?.name || streamVal?.label || null;
  const str = String(streamVal).trim();
  if (!str) return null;

  const profileObj = unwrapProfile(ProfileState);
  let streamList = [];
  if (Array.isArray(profileObj?.streamDetails)) {
    streamList = [...streamList, ...profileObj.streamDetails];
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
  // Raw id that matches no stream: show nothing instead of the id
  if (/^[a-f0-9]{24}$/i.test(str) && getStreamLookupList(StreamState).length > 0) return null;
  return str;
};

const resolveSpecialityItem = (s, SpecialityState, ProfileState) => {
  if (!s) return "";
  if (typeof s === "object") return s?.name || s?.speciality || s?.title || s?.label || "";
  const str = String(s).trim();
  if (!str) return "";

  const profileObj = unwrapProfile(ProfileState);
  let specList = [];
  if (Array.isArray(profileObj?.specialityDetails)) {
    specList = [...specList, ...profileObj.specialityDetails];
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

// One line per education entry (same as the Education screen: "Degree - Year"),
// so two entries with the same degree at different colleges both show.
const getEducationDisplay = (eduList) => {
  if (!Array.isArray(eduList) || eduList.length === 0) return "";
  return eduList
    .filter((e) => String(e?.degree || "").trim())
    .map((e) => (String(e?.year || "").trim() ? `${e.degree} - ${e.year}` : e.degree))
    .join("\n");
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
  const profileObj = unwrapProfile(ProfileState);
  const serverMemberships = profileObj?.professionalMembershipDetails || profileObj?.membershipDetails;
  if (Array.isArray(serverMemberships) && serverMemberships.length > 0) {
    const list = serverMemberships.map(elem => (typeof elem === 'object' ? elem?.name || "" : String(elem))).filter(Boolean);
    if (list.length > 0) return list.join(", ");
  }
  return "";
};
