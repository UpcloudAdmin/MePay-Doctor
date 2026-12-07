import { Text, TouchableOpacity, View, TextInput, Image, ActivityIndicator } from "react-native";
import React, { useState, useRef, useEffect } from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { appColors } from "../../../utils/appColors";
import CommonButton from "../../../components/CommonButton";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { getPostMethod } from "../../../utils/commonFunction";
import { useDispatch } from "react-redux";
import CustomMessage from "../../../utils/CustomMessage";
import { textScale } from "../../../utils/responsiveStyle";
import { AppStorage } from "../../../utils/mmkvStorage";
import { verifyOtpHit } from "../../../features/auth/authSlice";
import { setClinicData } from "../../../features/clinic/clinicSlice";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { imagePath } from "../../../utils/imagePath";

const Verification = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const { colorScheme } = useAppCommonDataProvider();
  const { t } = useLocalization();
  const isDark = colorScheme === "dark" || colorScheme === "justDark";

  const [Otp, setOtp] = useState("");
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef([]);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [timer, setTimer] = useState(30);
  const [isResendActive, setIsResendActive] = useState(false);
  const [loading, setLoading] = useState(false);

  const contactNumber = route?.params?.contact || "";
  const formattedContact = contactNumber
    ? contactNumber.replace(/(\d{2})(\d{4})(\d{4})/, "+91 $1*** *$3")
    : "";

  // 30s Countdown timer for resend OTP
  useEffect(() => {
    let interval = null;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      setIsResendActive(true);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timer]);

  // Update combined OTP string whenever digits change
  useEffect(() => {
    const otpString = otpDigits.join("");
    setOtp(otpString);
  }, [otpDigits]);

  // OTP Change & Auto-fill Handler
  const handleOtpChange = (value, index) => {
    const cleanValue = value.replace(/[^0-9]/g, "");

    if (cleanValue.length > 1) {
      // Handle SMS auto-fill or multi-digit paste
      const pastedDigits = cleanValue.split("").slice(0, 6);
      const newDigits = ["", "", "", "", "", ""];
      pastedDigits.forEach((digit, i) => {
        newDigits[i] = digit;
      });
      setOtpDigits(newDigits);

      const targetIndex = Math.min(pastedDigits.length - 1, 5);
      inputRefs.current[targetIndex]?.focus();
    } else {
      // Single digit entry
      const newDigits = [...otpDigits];
      newDigits[index] = cleanValue;
      setOtpDigits(newDigits);

      if (cleanValue && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyPress = (key, index) => {
    if (key === "Backspace") {
      if (!otpDigits[index] && index > 0) {
        const newDigits = [...otpDigits];
        newDigits[index - 1] = "";
        setOtpDigits(newDigits);
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const clearOtp = () => {
    setOtpDigits(["", "", "", "", "", ""]);
    setOtp("");
    inputRefs.current[0]?.focus();
  };

  const requestOtp = async () => {
    if (!isResendActive) return;
    try {
      const res = await getPostMethod("v11/user/requestotp", {
        contact: route?.params?.contact,
      });
      console.log("Resend OTP response:", res);
      CustomMessage("OTP has been resent successfully", "success");
      setTimer(30);
      setIsResendActive(false);
    } catch (err) {
      console.log("Resend OTP error:", err);
      CustomMessage("Failed to resend OTP. Please try again.", "danger");
    }
  };

  const verify = async () => {
    if (Otp.length < 6 || loading) return;
    setLoading(true);

    const fcmToken = await AppStorage.getFcmToken();
    console.log("fcmToken333", fcmToken);

    try {
      dispatch(
        verifyOtpHit({
          mobile: route?.params?.contact,
          role: "doctor",
          otp: Otp,
          fcmToken: fcmToken,
          signUpFlag: route?.params?.signUpFlag,
        })
      ).then(async (itm) => {
        setLoading(false);
        if (itm?.payload?.status === "success") {
          if (
            itm?.payload?.data?.signUpFlag === false &&
            itm?.payload?.data?.userStatus !== "Active"
          ) {
            CustomMessage(
              t("translation.yourPhoneNumberOnWaitlist"),
              "warning"
            );
            setTimeout(() => {
              navigation?.reset({
                index: 0,
                routes: [{ name: "Login" }],
              });
            }, 3000);
          } else if (
            itm?.payload?.data?.clinicPresent === false &&
            itm?.payload?.data?.userStatus !== "Active"
          ) {
            await AppStorage.setToken(itm?.payload?.data?.token);
            const userInfo = {
              mobile: route?.params?.contact,
              ...(itm?.payload?.data?.user || itm?.payload?.data || {}),
            };
            await AppStorage.setInfo(userInfo);
            const userId =
              itm?.payload?.data?.id ||
              itm?.payload?.data?._id ||
              itm?.payload?.data?.user?.id ||
              itm?.payload?.data?.user?._id;
            navigation?.navigate("ClinicDetails", {
              token: itm?.payload?.data?.token,
              userId: userId,
            });
          } else {
            await AppStorage.setToken(itm?.payload?.data?.token);
            const userInfo = {
              mobile: route?.params?.contact,
              ...(itm?.payload?.data?.user || itm?.payload?.data || {}),
            };
            await AppStorage.setInfo(userInfo);
            const clinic = itm?.payload?.data?.clinic?.[0];
            if (clinic) {
              await AppStorage.setSelectedClinicId(`${clinic.id}`);
              dispatch(setClinicData(clinic));
            }
            navigation?.navigate("TabNavigator", {
              token: itm?.payload?.data?.token,
            });
          }
        } else {
          CustomMessage(itm?.payload?.message, "danger");
        }
      });
    } catch (err) {
      setLoading(false);
      console.log(err, "<--verify error");
    }
  };

  return (
    <ScreenWrapper
      statusBarColor={isDark ? appColors?.black : appColors?.white}
    >
      <View
        style={{
          flex: 1,
          paddingHorizontal: "6%",
          paddingTop: "6%",
          paddingBottom: 24,
          backgroundColor: isDark ? appColors?.black : appColors?.white,
        }}
      >
        {/* Top Header with Back Button */}
        <TouchableOpacity
          onPress={() => navigation?.goBack()}
          hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 20,
            backgroundColor: isDark ? "#2C2C2C" : "#F1F5F9",
          }}
        >
          <Image
            source={imagePath.back}
            style={{
              width: 24,
              height: 24,
              tintColor: isDark ? appColors?.white : appColors?.black,
            }}
            resizeMode="contain"
          />
        </TouchableOpacity>

        {/* Title & Subtitle */}
        <View style={{ marginBottom: 28 }}>
          <Text
            style={{
              fontSize: textScale(32),
              fontWeight: "700",
              color: isDark ? appColors?.white : appColors?.black,
              marginBottom: 8,
            }}
          >
            {t("translation.Verification")}
          </Text>
          <Text
            style={{
              fontSize: textScale(14),
              lineHeight: 22,
              color: isDark ? "#A0A0A0" : "#64748B",
              fontWeight: "400",
            }}
          >
            {t("translation.enter6DigitVerificationCode")}
            {formattedContact ? `\n${formattedContact}` : ""}
          </Text>
        </View>

        {/* OTP Input Boxes */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 24,
          }}
        >
          {otpDigits.map((digit, index) => {
            const isFilled = !!digit;
            const isFocused = focusedIndex === index;
            const isAllFilled = Otp.length === 6;

            let borderColor = isDark ? "#3A3A3A" : "#E2E8F0";
            if (isAllFilled) {
              borderColor = appColors?.purple || "#8B5CF6";
            } else if (isFocused || isFilled) {
              borderColor = appColors?.purple || "#8B5CF6";
            }

            return (
              <TextInput
                key={index}
                ref={(ref) => {
                  inputRefs.current[index] = ref;
                }}
                style={{
                  width: 48,
                  height: 52,
                  borderWidth: isFocused ? 2 : 1.5,
                  borderRadius: 12,
                  borderColor: borderColor,
                  color: isDark ? appColors?.white : appColors?.black,
                  fontSize: 22,
                  fontWeight: "700",
                  textAlign: "center",
                  backgroundColor: isDark
                    ? isFocused
                      ? "#2C2C2C"
                      : "#212121"
                    : isFocused
                      ? "#F8FAFC"
                      : "#FAFAFA",
                }}
                onFocus={() => setFocusedIndex(index)}
                onBlur={() => setFocusedIndex(-1)}
                value={digit}
                onChangeText={(value) => handleOtpChange(value, index)}
                onKeyPress={({ nativeEvent }) =>
                  handleKeyPress(nativeEvent.key, index)
                }
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                autoComplete="one-time-code"
                maxLength={6}
                selectTextOnFocus
                autoFocus={index === 0}
              />
            );
          })}
        </View>

        {/* Resend & Clear Actions */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 36,
          }}
        >
          <TouchableOpacity
            onPress={requestOtp}
            disabled={!isResendActive}
            activeOpacity={0.7}
          >
            <Text
              style={{
                fontSize: textScale(14),
                fontWeight: "600",
                color: isResendActive
                  ? appColors?.purple || "#8B5CF6"
                  : isDark
                    ? "#8A8A8A"
                    : "#94A3B8",
              }}
            >
              {isResendActive
                ? t("translation.resend")
                : `Resend code in 0:${timer < 10 ? `0${timer}` : timer}`}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={clearOtp} activeOpacity={0.7}>
            <Text
              style={{
                fontSize: textScale(14),
                fontWeight: "500",
                color: isDark ? "#A0A0A0" : "#64748B",
              }}
            >
              {t("translation.clear")}
            </Text>
          </TouchableOpacity>
        </View>

        {/* CTA Verify Button (Positioned 36px below Resend/Clear) */}
        <View style={{ width: "100%" }}>
          <CommonButton
            fullWidth
            success={Otp.length === 6}
            buttonText={
              loading ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                t("translation.verify")
              )
            }
            onPress={verify}
          />
        </View>

        {/* Helper Footer */}
        <Text
          style={{
            color: isDark ? "#8A8A8A" : "#94A3B8",
            marginTop: 16,
            textAlign: "center",
            fontSize: textScale(13),
            fontWeight: "400",
          }}
        >
          {t("translation.clickToVerifyAndProceed")}
        </Text>
      </View>
    </ScreenWrapper>
  );
};

export default Verification;
