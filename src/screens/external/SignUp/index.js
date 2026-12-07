import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React, { useState } from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import CommonTextInput from "../../../components/CommonTextInput/index";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { appColors } from "../../../utils/appColors";
import CommonButton from "../../../components/CommonButton";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { useDispatch } from "react-redux";
import { textScale } from "../../../utils/responsiveStyle";
import { SignupHit } from "../../../features/auth/authSlice";
import { fonts } from "../../../utils/fonts";
import { useLocalization } from "../../../providers/LocalizationProvider";
const SignUp = ({ navigation }) => {
  const dispatch = useDispatch();
  const { t } = useLocalization();

  const [signUpValues, setSignUpValues] = useState({
    firstName: "",
    lastName: "",
    Phone: "",
  });

  const [fieldStates, setFieldStates] = useState({
    phoneFocused: false,
    phoneError: false,
    phoneSuccess: false,
    firstNameFocused: false,
    firstNameError: false,
    firstNameSuccess: false,
    lastNameFocused: false,
    lastNameError: false,
    lastNameSuccess: false,
  });

  const [errorMessage, setErrorMessage] = useState("");

  const { colorScheme } = useAppCommonDataProvider();

  // Validate phone number (10-digit Indian mobile number)
  const validatePhoneNumber = (phone) => {
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phone);
  };

  // Validate name (minimum 2 characters, only letters)
  const validateName = (name) => {
    const nameRegex = /^[a-zA-Z\s]{2,}$/;
    return nameRegex.test(name);
  };

  // Check if all fields are valid
  const isFormValid = () => {
    return (
      validatePhoneNumber(signUpValues?.Phone) &&
      validateName(signUpValues?.firstName) &&
      validateName(signUpValues?.lastName)
    );
  };

  const signUpProcess = async () => {
    // Clear previous error messages
    setErrorMessage("");

    // Validate all fields
    if (!validatePhoneNumber(signUpValues?.Phone)) {
      setErrorMessage(t("translation.invalidPhoneNumber"));
      return;
    }

    if (!validateName(signUpValues?.firstName)) {
      setErrorMessage(t("translation.pleaseEnterValidFirstName"));
      return;
    }

    if (!validateName(signUpValues?.lastName)) {
      setErrorMessage(t("translation.pleaseEnterValidLastName"));
      return;
    }

    // Log the payload being sent
    const signupPayload = {
      firstName: signUpValues?.firstName,
      lastName: signUpValues?.lastName,
      mobile: signUpValues?.Phone,
      role: "doctor",
    };

    console.log("🚀 SignUp API Payload:", signupPayload);

    try {
      const result = await dispatch(SignupHit(signupPayload));

      console.log("📥 SignUp API Response:", result);
      console.log("📥 SignUp API Response Payload:", result?.payload);
      console.log("📥 SignUp API Response Status:", result?.payload?.status);
      console.log(
        "📥 SignUp API Response Status Code:",
        result?.payload?.statusCode
      );
      console.log(
        "📥 SignUp API Response Error Code:",
        result?.payload?.errorCode
      );
      console.log("📥 SignUp API Response Message:", result?.payload?.message);

      if (result?.payload?.status === "success") {
        console.log("✅ SignUp successful, navigating to Verification");
        navigation?.navigate("Verification", {
          contact: signUpValues?.Phone,
          signUpFlag: true,
        });
      } else {
        // Handle different error cases
        const errorMessage = result?.payload?.message;
        const statusCode = result?.payload?.statusCode;

        console.log("❌ SignUp failed with status code:", statusCode);
        console.log("❌ SignUp failed with message:", errorMessage);

        if (statusCode === 401 && errorMessage === "User already exists") {
          setErrorMessage(t("translation.thisPhoneNumberAlreadyRegistered"));
        } else if (errorMessage === "Phone number is on waitlist") {
          setErrorMessage(t("translation.thisPhoneNumberAlreadyOnWaitlist"));
        } else if (errorMessage) {
          setErrorMessage(errorMessage);
        } else {
          setErrorMessage(t("translation.somethingWentWrong"));
        }
      }
    } catch (error) {
      console.log("💥 SignUp API Error:", error);
      setErrorMessage(t("translation.somethingWentWrong"));
    }
  };

  // Handle phone number input change
  const handlePhoneChange = (text) => {
    // Only allow numeric input and limit to 10 digits
    const numericText = text.replace(/[^0-9]/g, "").slice(0, 10);
    setSignUpValues({ ...signUpValues, Phone: numericText });

    // Clear error message when user starts typing
    if (errorMessage) {
      setErrorMessage("");
    }

    // Update field states
    if (numericText.length === 0) {
      setFieldStates({
        ...fieldStates,
        phoneError: false,
        phoneSuccess: false,
      });
    } else if (validatePhoneNumber(numericText)) {
      setFieldStates({
        ...fieldStates,
        phoneError: false,
        phoneSuccess: true,
      });
    } else {
      setFieldStates({
        ...fieldStates,
        phoneError: true,
        phoneSuccess: false,
      });
    }
  };

  // Handle phone number focus
  const handlePhoneFocus = () => {
    setFieldStates({
      ...fieldStates,
      phoneFocused: true,
    });
  };

  // Handle phone number blur
  const handlePhoneBlur = () => {
    setFieldStates({
      ...fieldStates,
      phoneFocused: false,
    });
  };

  // Handle first name input change
  const handleFirstNameChange = (text) => {
    const noSpaceText = text.replace(/\s/g, "");
    setSignUpValues({ ...signUpValues, firstName: noSpaceText });

    if (errorMessage) {
      setErrorMessage("");
    }

    if (noSpaceText.length === 0) {
      setFieldStates({
        ...fieldStates,
        firstNameError: false,
        firstNameSuccess: false,
      });
    } else if (validateName(noSpaceText)) {
      setFieldStates({
        ...fieldStates,
        firstNameError: false,
        firstNameSuccess: true,
      });
    } else {
      setFieldStates({
        ...fieldStates,
        firstNameError: true,
        firstNameSuccess: false,
      });
    }
  };

  // Handle last name input change
  const handleLastNameChange = (text) => {
    const noSpaceText = text.replace(/\s/g, "");
    setSignUpValues({ ...signUpValues, lastName: noSpaceText });

    if (errorMessage) {
      setErrorMessage("");
    }

    if (noSpaceText.length === 0) {
      setFieldStates({
        ...fieldStates,
        lastNameError: false,
        lastNameSuccess: false,
      });
    } else if (validateName(noSpaceText)) {
      setFieldStates({
        ...fieldStates,
        lastNameError: false,
        lastNameSuccess: true,
      });
    } else {
      setFieldStates({
        ...fieldStates,
        lastNameError: true,
        lastNameSuccess: false,
      });
    }
  };

  return (
    <ScreenWrapper
      statusBarColor={colorScheme === "light" ? appColors?.white : appColors?.black}
    >
      <View style={styles.container(colorScheme)}>
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          enableOnAndroid={true}
          contentContainerStyle={styles.scrollContent(colorScheme)}
        >
          <View style={styles.headerContainer}>
            <Text style={styles.title(colorScheme)}>
              {t("translation.joinUs")}
            </Text>
            <Text style={styles.subtitle(colorScheme)}>
              {t("translation.signUpToJoinWaitlist")}
            </Text>
          </View>
          <View style={styles.formContainer}>
            <View style={styles.inputContainer}>
              <CommonTextInput
                initvalue="🇮🇳 +91"
                label={t("translation.enterPhoneNumber")}
                value={signUpValues?.Phone}
                sucess={fieldStates.phoneSuccess}
                focus={fieldStates.phoneFocused}
                placeholderTextColor={appColors.lightblack}
                onChangeText={handlePhoneChange}
                onFocus={handlePhoneFocus}
                onBlur={handlePhoneBlur}
                keyboardType="numeric"
                maxLength={10}
                style={{ fontSize: textScale(17), fontWeight: "400" }}
                phoneLength={signUpValues?.Phone?.length}
              />
              <CommonTextInput
                label={t("translation.firstName")}
                value={signUpValues?.firstName}
                sucess={fieldStates.firstNameSuccess}
                focus={fieldStates.firstNameFocused}
                onChangeText={handleFirstNameChange}
                placeholderTextColor={appColors.lightblack}
                style={{ fontSize: textScale(17), fontWeight: "400" }}
              />
              <CommonTextInput
                label={t("translation.lastName")}
                value={signUpValues?.lastName}
                sucess={fieldStates.lastNameSuccess}
                focus={fieldStates.lastNameFocused}
                onChangeText={handleLastNameChange}
                placeholderTextColor={appColors.lightblack}
                style={{ fontSize: textScale(17), fontWeight: "400" }}
              />
            </View>

            {/* Error Message */}
            {errorMessage ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}
            <View style={styles.buttonContainer}>
              <View style={styles.buttonWrapper}>
                <CommonButton
                  buttonText={t("translation.sendOTP")}
                  onPress={signUpProcess}
                  disabled={!isFormValid()}
                  success={isFormValid()}
                />
              </View>
            </View>

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>
                {t("translation.ifYouAlreadyHaveAccount")}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                navigation?.navigate("Login");
              }}
            >
              <Text style={styles.loginLink}> {t("translation.signIn")}</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAwareScrollView>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: (colorScheme) => ({
    flex: 1,
    backgroundColor: colorScheme === "light" ? appColors?.white : appColors.black,
  }),
  scrollContent: (colorScheme) => ({
    paddingHorizontal: "7%",
    paddingVertical: "15%",
    backgroundColor:
      colorScheme === "light" ? appColors?.white : appColors?.black,
  }),
  headerContainer: {
    marginTop: 10,
    flex: 0.2,
  },
  title: (colorScheme) => ({
    fontSize: textScale(37),
    fontWeight: "500",
    color: colorScheme === "light" ? appColors.black : "white",
  }),
  subtitle: (colorScheme) => ({
    fontSize: textScale(19),
    color: colorScheme === "light" ? appColors.lightblack : appColors.gray,
    fontFamily: fonts.SF_Black,
    fontWeight: "500",
  }),
  formContainer: {
    flex: 9,
  },
  inputContainer: {
    flex: 1,
  },
  buttonContainer: {
    marginTop: "15%",
    width: "50%",
    flex: 0.2,
  },
  buttonWrapper: {
    flexDirection: "row",
    alignItems: "center",
  },
  loginContainer: {
    flex: 0.1,
    flexDirection: "row",
    marginTop: "35%",
    alignSelf: "center",
    alignItems: "center",
  },
  loginText: {
    color: appColors?.gray,
  },
  loginLink: {
    color: appColors?.joinnow,
    fontSize: textScale(25),
    fontWeight: "500",
    textAlign: "right",
    textDecorationLine: "underline",
  },
  errorContainer: {
    marginTop: 12,
    paddingHorizontal: 4,
  },
  errorText: {
    color: "#EF4444",
    fontSize: textScale(14),
    fontWeight: "500",
    lineHeight: 20,
  },
});

export default SignUp;
