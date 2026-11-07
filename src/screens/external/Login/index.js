import {
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  Vibration,
} from "react-native";
import React, { useState } from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import CommonTextInput from "../../../components/CommonTextInput";
import CommonButton from "../../../components/CommonButton";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useDispatch } from "react-redux";
import { fonts } from "../../../utils/fonts";
import { moderateScale, textScale } from "../../../utils/responsiveStyle";
import { loginHit } from "../../../features/auth/authSlice";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { useTheme } from "../../../providers/ThemeProvider";
import { appColors } from "../../../utils/appColors";

const Login = ({ navigation }) => {
  const { colorScheme } = useAppCommonDataProvider();
  const dispatch = useDispatch();
  const { t } = useLocalization();
  const { getColors } = useTheme();
  const colors = getColors();

  const [loginValue, setLoginValue] = useState({
    phoneNumber: "",
  });

  const [fieldStates, setFieldStates] = useState({
    phoneFocused: false,
    phoneError: false,
    phoneSuccess: false,
  });

  const [errorMessage, setErrorMessage] = useState("");

  // Validate phone number (10-digit Indian mobile number)
  const validatePhoneNumber = (phone) => {
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phone);
  };

  // Check if phone number is valid for button state
  const isPhoneValid = validatePhoneNumber(loginValue.phoneNumber);

  const handlePhoneChange = (text) => {
    // Only allow numeric input and limit to 10 digits
    const numericText = text.replace(/[^0-9]/g, "").slice(0, 10);
    setLoginValue({ ...loginValue, phoneNumber: numericText });

    // Clear error message when user starts typing
    if (errorMessage) {
      setErrorMessage("");
    }

    // Update field states
    if (numericText.length === 0) {
      setFieldStates({
        phoneFocused: fieldStates.phoneFocused,
        phoneError: false,
        phoneSuccess: false,
      });
    } else if (validatePhoneNumber(numericText)) {
      setFieldStates({
        phoneFocused: fieldStates.phoneFocused,
        phoneError: false,
        phoneSuccess: true,
      });
    } else {
      setFieldStates({
        phoneFocused: fieldStates.phoneFocused,
        phoneError: true,
        phoneSuccess: false,
      });
    }
  };

  const handlePhoneFocus = () => {
    setFieldStates({
      ...fieldStates,
      phoneFocused: true,
    });
  };

  const handlePhoneBlur = () => {
    setFieldStates({
      ...fieldStates,
      phoneFocused: false,
    });
  };

  const loginMethod = async () => {
    if (!isPhoneValid) {
      setErrorMessage(t("translation.invalidPhoneNumber"));
      // Vibrate when phone number is invalid
      Vibration.vibrate(200); // Vibrate for 200ms for button press error
      return;
    }

    setErrorMessage("");

    try {
      const rawMobile = loginValue?.phoneNumber;
      const formattedMobile = `+91${rawMobile}`;

      let result = await dispatch(
        loginHit({
          mobile: rawMobile,
          role: "doctor",
        })
      );

      // If raw mobile fails, retry with +91 country code prefix
      if (result?.payload?.status !== "success") {
        const retryResult = await dispatch(
          loginHit({
            mobile: formattedMobile,
            role: "doctor",
          })
        );
        if (retryResult?.payload?.status === "success") {
          result = retryResult;
        }
      }

      if (result?.payload?.status === "success") {
        // Edge Case 1: Phone number is associated with active account
        navigation?.navigate("Verification", {
          contact: rawMobile,
          fullContact: formattedMobile,
          signUpFlag: result?.payload?.data?.signUpFlag,
        });
      } else {
        // Handle different error cases based on response
        const errorCode =
          result?.payload?.errorCode || result?.payload?.message;
        console.log(errorCode, "errorCode");

        if (errorCode === "WAITLIST_USER") {
          // Edge Case 2: Phone number is on waitlist
          setErrorMessage(t("translation.phoneOnWaitlist"));
          Vibration.vibrate(200); // Vibrate for waitlist error
        } else {
          // Edge Case 3: No account exists
          setErrorMessage(t("translation.noAccountExists"));
          Vibration.vibrate(200); // Vibrate for no account error
        }
      }
    } catch (error) {
      setErrorMessage(t("translation.noAccountExists"));
      Vibration.vibrate(200); // Vibrate for catch error
    }
  };

  return (
    <ScreenWrapper
      statusBarColor={
        colorScheme === "light" ? colors.background : colors.background
      }
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContainer,
            { backgroundColor: colors.background },
          ]}
        >
          {/* Header Section */}
          <View style={styles.headerSection}>
            <Text
              style={[
                styles.welcomeText,
                {
                  fontSize: textScale(33),
                  fontFamily: fonts.SF_Black,
                  color: colors.text,
                  fontWeight: "500",
                },
              ]}
            >
              {t("translation.welcome")}
            </Text>
            <Text
              style={[
                styles.subtitleText,
                {
                  fontSize: textScale(19),
                  color: colors.textSecondary,
                  fontFamily: fonts.SF_Black,
                  fontWeight: "500",
                },
              ]}
            >
              {t("translation.signInToContinue")}
            </Text>
          </View>
          {/* Phone Input Section */}
          <View style={styles.phoneInputSection}>
            <View style={styles.phoneInputContainer}>
              <CommonTextInput
                initvalue="🇮🇳 +91"
                sucess={fieldStates.phoneSuccess}
                focus={fieldStates.phoneFocused}
                value={loginValue?.phoneNumber}
                phoneLength={loginValue?.phoneNumber?.length || 0}
                placeholderTextColor={appColors.lightblack}
                style={[
                  styles.phoneInputStyle,
                  {
                    fontSize: textScale(17),
                  },
                ]}
                label={t("translation.enterPhoneNumber")}
                keyboardType="numeric"
                maxlength={10}
                onChangeText={handlePhoneChange}
                onFocus={handlePhoneFocus}
                onBlur={handlePhoneBlur}
              />
            </View>

            {/* Error Message */}
            {errorMessage ? (
              <View style={styles.errorContainer}>
                <Text
                  style={[
                    styles.errorText,
                    {
                      fontSize: textScale(14),
                    },
                  ]}
                >
                  {errorMessage}
                </Text>
                {errorMessage === t("translation.noAccountExists") && (
                  <TouchableOpacity
                    onPress={() => {
                      navigation?.navigate("SignUp");
                    }}
                    style={styles.joinWaitlistButton}
                  >
                    <Text
                      style={[
                        styles.joinWaitlistText,
                        {
                          color: colors.primary,
                          fontSize: textScale(14),
                        },
                      ]}
                    >
                      {t("translation.joinWaitlist")}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : null}
          </View>
          {/* Send OTP Button */}
          <View style={styles.buttonSection}>
            <CommonButton
              buttonText={t("translation.sendOTP")}
              onPress={loginMethod}
              buttonStyle={{ fontSize: textScale(19), fontWeight: "600" }}
              disabled={!isPhoneValid}
              success={isPhoneValid}
            />
          </View>
          {/* Waitlist Section */}

          <View
            style={{
              flex: 1,
              justifyContent: "flex-end",
              marginBottom: moderateScale(50),
            }}
          >
            <View style={styles.waitlistTextContainer}>
              <Text
                style={[
                  styles.waitlistText,
                  {
                    color: colors.textSecondary,
                    fontSize: textScale(16),
                    fontWeight: "500",
                  },
                ]}
              >
                {t("translation.ifYouAreNewUser")}
              </Text>
              <Text
                style={[
                  styles.waitlistText,
                  {
                    color: colors.textSecondary,
                    fontSize: textScale(15),
                    fontWeight: "500",
                  },
                ]}
              >
                {t("translation.tapOnJoinNow")}
              </Text>
              <Text
                style={[
                  styles.waitlistLastText,
                  {
                    color: colors.textSecondary,
                    fontSize: textScale(20),
                    fontWeight: "300",
                  },
                ]}
              >
                {t("translation.ourMuchAwaitedWaitlist")}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => {
                navigation?.navigate("SignUp");
              }}
              style={styles.signUpButton}
            >
              <Text
                style={[
                  styles.signUpText,
                  {
                    color: appColors.joinnow,
                    fontSize: textScale(16),
                    fontStyle: "italic",
                  },
                ]}
              >
                {t("translation.signUp")}
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAwareScrollView>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  headerSection: {
    marginBottom: 60,
    alignItems: "flex-start",
  },
  welcomeText: {
    fontSize: 36,
    fontWeight: "700",
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  subtitleText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400",
    opacity: 0.8,
  },
  phoneInputSection: {
    marginBottom: 40,
  },
  phoneInputContainer: {
    position: "relative",
    marginBottom: 8,
  },
  phoneInputStyle: {
    fontSize: 17,
    fontWeight: "400",
  },
  errorContainer: {
    marginTop: 12,
    paddingHorizontal: 4,
  },
  errorText: {
    color: "#EF4444",
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
  joinWaitlistButton: {
    marginTop: 8,
    alignSelf: "flex-start",
  },
  joinWaitlistText: {
    fontSize: 14,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  buttonSection: {
    alignItems: "center",
    marginBottom: 60,
    width: "50%",
  },

  waitlistTextContainer: {
    alignItems: "center",
  },
  waitlistText: {
    fontSize: 15,
    fontWeight: "500",
    marginBottom: 4,
    lineHeight: 22,
  },
  waitlistLastText: {
    fontSize: 15,
    fontWeight: "500",
    marginBottom: 16,
    lineHeight: 22,
  },
  signUpButton: {
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: "",
  },
  signUpText: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "right",
    textDecorationLine: "underline",
  },
});

export default Login;
