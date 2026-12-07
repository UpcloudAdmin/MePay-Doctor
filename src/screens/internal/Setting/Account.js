import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
  Modal,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import React, { useState, useEffect, useMemo, useRef } from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { appColors } from "../../../utils/appColors";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { BlurView } from "@react-native-community/blur";
import { imagePath } from "../../../utils/imagePath";
import { textScale } from "../../../utils/responsiveStyle";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { logoutUser } from "../../../utils/logoutHelper";
import { getAppVersion } from "../../../utils/appVersionHelper";
import { getProfileImageSource } from "../../../utils/profileImageHelper";
import { useSelector, useDispatch } from "react-redux";
import { useIsFocused } from "@react-navigation/native";
import { AppStorage } from "../../../utils/mmkvStorage";
import {
  getProfileHit,
  getAccountsSettingHit,
  sendEditMobileEmailOtpHit,
  validateEditOtpHit,
  getDoctorQRCodeHit,
} from "../../../features/profile/profileSlice";
import Share from "react-native-share";
import { getTimeBasedHeaderColor } from "../../../utils/timeColorHelper";
import { openSupportEmail } from "../../../utils/commonFunction";
import CustomMessage from "../../../utils/CustomMessage";

const Account = ({ navigation }) => {
  const { colorScheme, headerColor } = useAppCommonDataProvider();
  const effectiveHeaderColor = headerColor || getTimeBasedHeaderColor();
  const { t } = useLocalization();
  const dispatch = useDispatch();
  const isFocused = useIsFocused();
  const profileState = useSelector((store) => store?.profile?.profile || store?.getProfile || {});
  const { data: getProfileData } = profileState;

  const accountsSettingState = useSelector(
    (store) => store?.profile?.accountsSetting || {}
  );
  const accountsSettingData = useMemo(() => {
    const raw = accountsSettingState?.data;
    return raw?.data ? raw.data : raw;
  }, [accountsSettingState?.data]);

  const profileImageSource = useMemo(() => {
    return getProfileImageSource(getProfileData);
  }, [getProfileData]);

  const profile = useMemo(() => {
    return Array.isArray(getProfileData) ? getProfileData[0] : getProfileData;
  }, [getProfileData]);

  const [profileData, setProfileData] = useState(null);

  const [phoneNumber, setPhoneNumber] = useState(
    accountsSettingData?.mobile ||
    accountsSettingData?.phoneNumber ||
    profile?.mobile ||
    profile?.user?.mobile ||
    ""
  );
  const [email, setEmail] = useState(
    accountsSettingData?.email ||
    profile?.email ||
    profile?.user?.email ||
    profile?.doctorProfile?.email ||
    ""
  );
  const [isMobileVerified, setIsMobileVerified] = useState(
    Boolean(
      accountsSettingData?.verified?.mobile ??
      profile?.isMobileVerified ??
      profile?.user?.isMobileVerified ??
      false
    )
  );
  const [isEmailVerified, setIsEmailVerified] = useState(
    Boolean(
      accountsSettingData?.verified?.email ??
      profile?.isEmailVerified ??
      profile?.user?.isEmailVerified ??
      false
    )
  );
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isValidatingOtp, setIsValidatingOtp] = useState(false);

  // QR Code Modal State
  const [isQRModalVisible, setIsQRModalVisible] = useState(false);
  const [isQRLoading, setIsQRLoading] = useState(false);
  const [qrCodeData, setQrCodeData] = useState(null);
  const [qrCodeError, setQrCodeError] = useState(null);
  const [qrScanUrl, setQrScanUrl] = useState(null);

  // Edit & OTP Modal State
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editModalType, setEditModalType] = useState("mobile"); // "mobile" | "email"
  const [editModalStep, setEditModalStep] = useState("input"); // "input" | "otp"
  const [editInputValue, setEditInputValue] = useState("");
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [otpTimer, setOtpTimer] = useState(30);
  const otpInputRefs = useRef([]);

  // OTP Countdown Timer
  useEffect(() => {
    let interval = null;
    if (isEditModalVisible && editModalStep === "otp" && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isEditModalVisible, editModalStep, otpTimer]);

  const validateEmailFormat = (emailStr) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(emailStr).toLowerCase().trim());
  };

  const handleOpenEditModal = (type) => {
    setEditModalType(type);
    const initialVal =
      type === "mobile"
        ? String(phoneNumber || "").trim()
        : String(email || "").trim();
    setEditInputValue(initialVal);
    setEditModalStep("input");
    setOtpDigits(["", "", "", "", "", ""]);
    setOtpTimer(30);
    setIsEditModalVisible(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalVisible(false);
    setIsSendingOtp(false);
    setIsValidatingOtp(false);
  };

  const handleSendOtp = async (overrideValue) => {
    const valueToUse =
      overrideValue !== undefined ? overrideValue : editInputValue;
    const cleanValue = String(valueToUse || "").trim();

    if (editModalType === "mobile") {
      const cleanPhone = cleanValue.replace(/[^0-9]/g, "");
      if (!cleanPhone || cleanPhone.length !== 10) {
        CustomMessage("Please enter a valid 10-digit mobile number", "danger");
        return;
      }
      setIsSendingOtp(true);
      try {
        const res = await dispatch(
          sendEditMobileEmailOtpHit({ type: "mobile", value: cleanPhone })
        );
        setIsSendingOtp(false);
        if (
          sendEditMobileEmailOtpHit.fulfilled.match(res) ||
          res?.meta?.requestStatus === "fulfilled"
        ) {
          setEditInputValue(cleanPhone);
          setEditModalStep("otp");
          setOtpDigits(["", "", "", "", "", ""]);
          setOtpTimer(30);
          setTimeout(() => {
            otpInputRefs.current[0]?.focus();
          }, 300);
        }
      } catch (err) {
        setIsSendingOtp(false);
      }
    } else {
      if (!cleanValue || !validateEmailFormat(cleanValue)) {
        CustomMessage("Please enter a valid email address", "danger");
        return;
      }
      setIsSendingOtp(true);
      try {
        const res = await dispatch(
          sendEditMobileEmailOtpHit({
            type: "email",
            value: cleanValue.toLowerCase(),
          })
        );
        setIsSendingOtp(false);
        if (
          sendEditMobileEmailOtpHit.fulfilled.match(res) ||
          res?.meta?.requestStatus === "fulfilled"
        ) {
          setEditInputValue(cleanValue.toLowerCase());
          setEditModalStep("otp");
          setOtpDigits(["", "", "", "", "", ""]);
          setOtpTimer(30);
          setTimeout(() => {
            otpInputRefs.current[0]?.focus();
          }, 300);
        }
      } catch (err) {
        setIsSendingOtp(false);
      }
    }
  };

  const handleResendOtp = async () => {
    if (otpTimer > 0 || isSendingOtp) return;
    await handleSendOtp(editInputValue);
  };

  const handleConfirmVerifyOtp = async () => {
    const otpCode = otpDigits.join("");
    if (otpCode.length < 6 || isValidatingOtp) return;

    setIsValidatingOtp(true);
    try {
      const res = await dispatch(
        validateEditOtpHit({ type: editModalType, otp: otpCode })
      );
      setIsValidatingOtp(false);
      if (
        validateEditOtpHit.fulfilled.match(res) ||
        res?.meta?.requestStatus === "fulfilled"
      ) {
        setIsEditModalVisible(false);
        if (editModalType === "mobile") {
          setPhoneNumber(editInputValue);
          setIsMobileVerified(true);
          await AppStorage.saveKey("VERIFIED_MOBILE", editInputValue);
        } else {
          setEmail(editInputValue);
          setIsEmailVerified(true);
          await AppStorage.saveKey("VERIFIED_EMAIL", editInputValue);
        }

        try {
          const cached =
            (await AppStorage.getObject("ACCOUNTS_SETTING_CACHE")) || {};
          cached[editModalType] = editInputValue;
          cached.verified = cached.verified || {};
          cached.verified[editModalType] = true;
          await AppStorage.saveObject("ACCOUNTS_SETTING_CACHE", cached);
        } catch (e) {
          console.log("Error updating cached setting:", e);
        }

        dispatch(getAccountsSettingHit());
        dispatch(getProfileHit());

        try {
          const info = await AppStorage.getInfo();
          if (info) {
            const parsedInfo =
              typeof info === "string" ? JSON.parse(info) : info;
            if (editModalType === "mobile") {
              parsedInfo.mobile = editInputValue;
            } else {
              parsedInfo.email = editInputValue;
            }
            await AppStorage.setInfo(parsedInfo);
          }
        } catch (e) {
          console.log("Error updating storage with new contact:", e);
        }
      }
    } catch (err) {
      setIsValidatingOtp(false);
    }
  };

  const handleOtpChange = (value, index) => {
    const cleanValue = value.replace(/[^0-9]/g, "");
    if (cleanValue.length > 1) {
      const pastedDigits = cleanValue.split("").slice(0, 6);
      const newDigits = ["", "", "", "", "", ""];
      pastedDigits.forEach((d, i) => {
        newDigits[i] = d;
      });
      setOtpDigits(newDigits);
      const targetIndex = Math.min(pastedDigits.length - 1, 5);
      otpInputRefs.current[targetIndex]?.focus();
    } else {
      const newDigits = [...otpDigits];
      newDigits[index] = cleanValue;
      setOtpDigits(newDigits);
      if (cleanValue && index < 5) {
        otpInputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleOtpKeyPress = (key, index) => {
    if (key === "Backspace") {
      if (!otpDigits[index] && index > 0) {
        const newDigits = [...otpDigits];
        newDigits[index - 1] = "";
        setOtpDigits(newDigits);
        otpInputRefs.current[index - 1]?.focus();
      }
    }
  };

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const storedData = await AppStorage.getProfileData();
        if (storedData) {
          setProfileData(storedData);
        } else if (profile?.data) {
          setProfileData(profile.data);
        }
      } catch (error) {
        console.error("Error fetching profile data:", error);
      }
    };

    fetchProfileData();
  }, [profile]);

  useEffect(() => {
    let isMounted = true;

    const loadAccountsSetting = async () => {
      try {
        // 1. Immediately read from MMKV cache for instant rendering upon reload
        const cached = await AppStorage.getObject("ACCOUNTS_SETTING_CACHE");
        const savedVerifiedMobile = await AppStorage.getKey("VERIFIED_MOBILE");
        const savedVerifiedEmail = await AppStorage.getKey("VERIFIED_EMAIL");

        if (isMounted) {
          if (cached?.mobile) setPhoneNumber(cached.mobile);
          if (cached?.email) setEmail(cached.email);

          if (cached?.verified?.mobile !== undefined) {
            setIsMobileVerified(Boolean(cached.verified.mobile));
          } else if (savedVerifiedMobile) {
            setIsMobileVerified(true);
          }

          if (cached?.verified?.email !== undefined) {
            setIsEmailVerified(Boolean(cached.verified.email));
          } else if (savedVerifiedEmail) {
            setIsEmailVerified(true);
          }
        }

        // Fallback to AppStorage info if not in cache
        if (!cached?.mobile || !cached?.email) {
          try {
            const info = await AppStorage.getInfo();
            const parsedInfo =
              info ? (typeof info === "string" ? JSON.parse(info) : info) : null;
            if (isMounted) {
              if (!cached?.mobile) {
                const fbMobile =
                  parsedInfo?.mobile ||
                  parsedInfo?.phone ||
                  parsedInfo?.user?.mobile ||
                  "";
                if (fbMobile) setPhoneNumber(fbMobile);
              }
              if (!cached?.email) {
                const fbEmail =
                  parsedInfo?.email ||
                  parsedInfo?.user?.email ||
                  parsedInfo?.doctorProfile?.email ||
                  "";
                if (fbEmail) setEmail(fbEmail);
              }
            }
          } catch (e) {
            console.log("Error reading info fallback:", e);
          }
        }

        // 2. Fetch fresh from API
        const actionResult = await dispatch(getAccountsSettingHit());
        const payload = actionResult?.payload;
        const data = payload?.data ? payload.data : payload;

        if (data && isMounted) {
          const freshMobile = data.mobile || data.phoneNumber || data.phone;
          const freshEmail = data.email;

          if (freshMobile) setPhoneNumber(freshMobile);
          if (freshEmail) setEmail(freshEmail);

          const mobileIsVerified = Boolean(
            data.verified?.mobile ||
            (savedVerifiedMobile &&
              (savedVerifiedMobile === freshMobile ||
                savedVerifiedMobile === phoneNumber))
          );

          const emailIsVerified = Boolean(
            data.verified?.email ||
            (savedVerifiedEmail &&
              savedVerifiedEmail.toLowerCase() ===
              (freshEmail || email).toLowerCase())
          );

          setIsMobileVerified(mobileIsVerified);
          setIsEmailVerified(emailIsVerified);

          // Update cache with fresh verified status
          await AppStorage.saveObject("ACCOUNTS_SETTING_CACHE", {
            ...data,
            mobile: freshMobile || phoneNumber,
            email: freshEmail || email,
            verified: {
              mobile: mobileIsVerified,
              email: emailIsVerified,
            },
          });

          if (mobileIsVerified && freshMobile) {
            await AppStorage.saveKey("VERIFIED_MOBILE", freshMobile);
          }
          if (emailIsVerified && freshEmail) {
            await AppStorage.saveKey("VERIFIED_EMAIL", freshEmail);
          }
        }
      } catch (err) {
        console.log("Error loading accounts setting:", err);
      }
    };

    if (isFocused) {
      loadAccountsSetting();
      dispatch(getProfileHit());
    }

    return () => {
      isMounted = false;
    };
  }, [dispatch, isFocused]);
  const backgroundColor = effectiveHeaderColor; // Dynamic background color
  const [appVersion, setAppVersion] = useState("v 1.0"); // Default version

  useEffect(() => {
    const fetchAppVersion = async () => {
      const version = await getAppVersion();
      setAppVersion(version);
    };

    fetchAppVersion();
  }, []);

  const getContentBackgroundColor = () => {
    switch (colorScheme) {
      case "light":
        return appColors?.white;
      case "dark":
      case "justDark":
        return appColors?.black;
      default:
        return appColors?.brown;
    }
  };

  const getTextColor = () => {
    return colorScheme === "light" ? appColors?.black : appColors?.white;
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout Confirmation",
      "Are you sure you want to log out?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: () => {
            logoutUser(navigation);
          },
        },
      ],
      { cancelable: true }
    );
  };

  // Only accept a real QR image from the backend (data URL / image URL / raw base64).
  // No third-party QR generator and no hardcoded link.
  const extractQRCodeUri = (data) => {
    if (!data) return null;

    const processString = (str) => {
      if (!str || typeof str !== "string") return null;
      const s = str.trim();
      if (s.startsWith("data:image")) return s;
      if ((s.startsWith("http://") || s.startsWith("https://")) && /\.(png|jpg|jpeg|svg|webp)($|\?)/i.test(s)) {
        return s;
      }
      if (s.length > 50 && !s.includes(" ") && !s.includes("://")) {
        return `data:image/png;base64,${s}`;
      }
      return null;
    };

    if (typeof data === "string") return processString(data);

    if (typeof data === "object") {
      const keys = ["qrCode", "qrCodeUrl", "qr_code", "qr_image", "qrCodeImage", "image", "imageUrl", "qr"];
      for (const source of [data, data?.data]) {
        if (!source || typeof source !== "object") continue;
        for (const k of keys) {
          const res = processString(source[k]);
          if (res) return res;
        }
      }
    }
    return null;
  };

  const extractScanUrl = (data) => {
    for (const source of [data, data?.data]) {
      const url = source && typeof source === "object" ? source.scanUrl : null;
      if (typeof url === "string" && /^https?:\/\//.test(url.trim())) return url.trim();
    }
    return null;
  };

  const handleQRCode = async () => {
    setIsQRModalVisible(true);
    setQrCodeError(null);
    setQrCodeData(null);
    setQrScanUrl(null);
    setIsQRLoading(true);

    try {
      const res = await dispatch(getDoctorQRCodeHit({ showGlobalLoader: false }));
      if (getDoctorQRCodeHit.fulfilled.match(res)) {
        const payload = res?.payload?.data || res?.payload;
        const uri = extractQRCodeUri(payload);
        const scanUrl = extractScanUrl(payload) || extractScanUrl(res?.payload);
        if (uri) {
          setQrCodeData(uri);
          setQrScanUrl(scanUrl);
        } else {
          setQrCodeError("QR code is not available right now. Please try again.");
        }
      } else {
        console.log("QR Code API error:", res?.payload || res?.error);
        setQrCodeError("Could not load your QR code. Please try again.");
      }
    } catch (e) {
      console.log("QR Code fetch error:", e);
      setQrCodeError("Could not load your QR code. Please check your connection and try again.");
    } finally {
      setIsQRLoading(false);
    }
  };

  const handleShareQRCode = async () => {
    try {
      const doctorName = profile?.name
        ? `Dr. ${profile.name.firstName || ""} ${profile.name.lastName || ""}`.trim()
        : "Doctor";
      const regNo = profile?.doctorProfile?.registrationNo;
      if (!qrCodeData) {
        Alert.alert("QR code", qrCodeError || "Your QR code is not loaded yet.");
        return;
      }

      await Share.open({
        title: `${doctorName} QR Code`,
        message: `Scan QR code to connect with ${doctorName}${regNo ? ` (${regNo})` : ""} on MePay${qrScanUrl ? `:\n${qrScanUrl}` : ""}`,
        url: qrCodeData,
      });
    } catch (err) {
      if (
        err &&
        !err.message?.includes("User did not share") &&
        !err.message?.includes("dismissed")
      ) {
        console.log("Share error:", err);
      }
    }
  };

  return (
    <ScreenWrapper statusBarColor={backgroundColor}>
      {/* Header Section */}
      <View
        style={[styles.headerContainer, { backgroundColor: backgroundColor }]}
      >
        <View style={styles.headerTop}>
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={() => navigation?.goBack()}>
              <Image source={imagePath.back} style={styles.backIcon} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{t("translation.Account") || "Account"}</Text>
          </View>

          <TouchableOpacity
            onPress={() => {
              navigation?.navigate("TabNavigator", {
                screen: "Display Profile",
              });
            }}
          >
            <View style={styles.headerRight}>
              <View style={styles.profileImageContainer}>
                <Image
                  source={profileImageSource}
                  style={styles.profileIcon}
                  resizeMode="cover"
                  defaultSource={imagePath.demoProfile}
                />
                <View style={styles.profileStatusIndicator} />
              </View>
            </View>
          </TouchableOpacity>
        </View>
        {/* {Platform.OS === "ios" ? (
          <BlurView
            blurType="light"
            blurAmount={10}
            reducedTransparencyFallbackColor="white"
            style={styles.blurContainer}
          >
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>
                {t("translation.Contact_us")}
              </Text>
              <Text style={styles.versionText}>{appVersion}</Text>
            </View>
            <View style={styles.mailIcon}>
              <Image source={imagePath.mail} style={styles.mailImage} />
            </View>
          </BlurView>
        ) : (
          <View style={[styles.blurContainer, styles.androidBlurContainer]}>
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>
                {t("translation.Contact_us")}
              </Text>
              <Text style={styles.versionText}>{appVersion}</Text>
            </View>
            <View style={styles.mailIcon}>
              <Image source={imagePath.mail} style={styles.mailImage} />
            </View>
          </View>
        )} */}
        <TouchableOpacity activeOpacity={0.7} onPress={() => openSupportEmail()}>
          <BlurView
            blurType="light"
            blurAmount={0.45}
            reducedTransparencyFallbackColor="white"
            style={styles.blurContainer}
          >
            <View style={styles.blurContent}>
              <Text style={styles.contactText}>
                {t("translation.Contact_us")}
              </Text>
              <Text style={styles.versionText}>{appVersion}</Text>
            </View>
            <View style={styles.mailIconContainer}>
              <Image source={imagePath.mail} style={styles.mailIcon} />
            </View>
          </BlurView>
        </TouchableOpacity>
      </View>

      {/* Content Section */}
      <View
        style={[styles.contentContainer, { backgroundColor: backgroundColor }]}
      >
        <View
          style={[
            styles.contentInner,
            { backgroundColor: getContentBackgroundColor() },
          ]}
        >
          {/* Phone Number Row */}
          <View style={styles.rowContainer}>
            <View style={styles.rowLeft}>
              <Image source={imagePath.accountCall} style={styles.rowIcon} />
              <Text
                style={[
                  styles.rowText,
                  { color: getTextColor(), flexShrink: 1 },
                ]}
                numberOfLines={1}
              >
                {phoneNumber || "Add mobile number"}
              </Text>
              {isMobileVerified && (
                <View
                  style={[
                    styles.verifiedWrapper,
                    {
                      backgroundColor:
                        colorScheme === "light"
                          ? "#E8F5E9"
                          : "rgba(52, 199, 89, 0.2)",
                    },
                  ]}
                >
                  <Image
                    source={imagePath.tick}
                    style={styles.greenTick}
                    resizeMode="contain"
                  />
                </View>
              )}
            </View>
            <TouchableOpacity onPress={() => handleOpenEditModal("mobile")}>
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.separator} />

          {/* Email Row */}
          <View style={styles.rowContainer}>
            <View style={styles.rowLeft}>
              <Image source={imagePath.accountEmail} style={styles.rowIcon} />
              <Text
                style={[
                  styles.rowText,
                  styles.emailText,
                  { color: getTextColor() },
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit={true}
                minimumFontScale={0.75}
              >
                {email || "Add email address"}
              </Text>
              {isEmailVerified && (
                <View
                  style={[
                    styles.verifiedWrapper,
                    {
                      backgroundColor:
                        colorScheme === "light"
                          ? "#E8F5E9"
                          : "rgba(52, 199, 89, 0.2)",
                    },
                  ]}
                >
                  <Image
                    source={imagePath.tick}
                    style={styles.greenTick}
                    resizeMode="contain"
                  />
                </View>
              )}
            </View>
            <TouchableOpacity onPress={() => handleOpenEditModal("email")}>
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.separator} />

          {/* QR Code Row */}
          <TouchableOpacity style={styles.rowContainer} onPress={handleQRCode}>
            <View style={styles.rowLeft}>
              <Image source={imagePath.accountQR} style={styles.rowIcon} />
              <Text style={[styles.rowText, { color: getTextColor() }]}>
                QR Code
              </Text>
            </View>
            <Image
              tintColor={getTextColor()}
              source={imagePath.chevron}
              style={styles.chevronIcon}
            />
          </TouchableOpacity>
          <View style={styles.separator} />

          {/* Logout Row */}
          <TouchableOpacity style={styles.rowContainer} onPress={handleLogout}>
            <View style={styles.rowLeft}>
              <Image source={imagePath.accountLogout} style={styles.rowIcon} />
              <Text style={[styles.rowText, { color: getTextColor() }]}>
                Log Out
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Edit & OTP Verification Modal */}
      <Modal
        visible={isEditModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCloseEditModal}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalOverlay}
        >
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={handleCloseEditModal}
          />
          <View
            style={styles.modalContent}
            onStartShouldSetResponder={() => true}
          >
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editModalStep === "input"
                  ? editModalType === "mobile"
                    ? "Edit Mobile Number"
                    : "Edit Email Address"
                  : editModalType === "mobile"
                    ? "Verify Mobile Number"
                    : "Verify Email Address"}
              </Text>
              <TouchableOpacity
                onPress={handleCloseEditModal}
                style={styles.modalCloseButton}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            {editModalStep === "input" ? (
              /* Step 1: Input & Send OTP */
              <View>
                <Text style={styles.modalSubtitle}>
                  {editModalType === "mobile"
                    ? "Enter your mobile number to receive a 6-digit verification code."
                    : "Enter your email address to receive a 6-digit verification code."}
                </Text>

                <View style={styles.modalInputGroup}>
                  <Text style={styles.modalInputLabel}>
                    {editModalType === "mobile"
                      ? "Mobile Number"
                      : "Email Address"}
                  </Text>
                  <View style={styles.modalInputWrapper}>
                    {editModalType === "mobile" && (
                      <Text style={styles.prefixText}>+91</Text>
                    )}
                    <TextInput
                      style={styles.modalTextInput}
                      value={editInputValue}
                      onChangeText={setEditInputValue}
                      placeholder={
                        editModalType === "mobile"
                          ? "Enter 10-digit number"
                          : "Enter email address"
                      }
                      placeholderTextColor="#9CA3AF"
                      keyboardType={
                        editModalType === "mobile"
                          ? "phone-pad"
                          : "email-address"
                      }
                      maxLength={editModalType === "mobile" ? 10 : 80}
                      autoCapitalize="none"
                      autoFocus
                    />
                  </View>
                </View>

                <TouchableOpacity
                  onPress={() => handleSendOtp()}
                  disabled={isSendingOtp}
                  style={[
                    styles.primaryButton,
                    isSendingOtp
                      ? styles.primaryButtonDisabled
                      : styles.primaryButtonActive,
                  ]}
                >
                  {isSendingOtp ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <Text style={styles.primaryButtonText}>Send OTP</Text>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              /* Step 2: 6-Digit OTP Verification */
              <View>
                <View style={styles.otpSubtitleContainer}>
                  <Text style={styles.modalSubtitle}>
                    Enter the 6-digit code sent to{"\n"}
                    <Text style={styles.modalHighlight}>{editInputValue}</Text>
                  </Text>
                  <TouchableOpacity
                    onPress={() => setEditModalStep("input")}
                    style={styles.changeTouchable}
                  >
                    <Text style={styles.changeTouchableText}>Change</Text>
                  </TouchableOpacity>
                </View>

                {/* 6-digit OTP Inputs */}
                <View style={styles.otpContainer}>
                  {otpDigits.map((digit, index) => (
                    <TextInput
                      key={index}
                      ref={(ref) => {
                        otpInputRefs.current[index] = ref;
                      }}
                      style={[
                        styles.otpBox,
                        digit ? styles.otpBoxFilled : null,
                      ]}
                      value={digit}
                      onChangeText={(val) => handleOtpChange(val, index)}
                      onKeyPress={({ nativeEvent }) =>
                        handleOtpKeyPress(nativeEvent.key, index)
                      }
                      keyboardType="number-pad"
                      maxLength={6}
                      selectTextOnFocus
                    />
                  ))}
                </View>

                <View style={styles.resendContainer}>
                  <TouchableOpacity
                    onPress={handleResendOtp}
                    disabled={otpTimer > 0 || isSendingOtp}
                  >
                    <Text
                      style={[
                        styles.resendText,
                        otpTimer > 0 ? styles.resendDisabled : null,
                      ]}
                    >
                      {otpTimer > 0
                        ? `Resend code in 0:${otpTimer < 10 ? "0" : ""}${otpTimer}`
                        : "Resend OTP"}
                    </Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  onPress={handleConfirmVerifyOtp}
                  disabled={otpDigits.join("").length < 6 || isValidatingOtp}
                  style={[
                    styles.primaryButton,
                    otpDigits.join("").length === 6 && !isValidatingOtp
                      ? styles.primaryButtonActive
                      : styles.primaryButtonDisabled,
                  ]}
                >
                  {isValidatingOtp ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <Text style={styles.primaryButtonText}>Verify & Update</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Doctor QR Code Modal */}
      <Modal
        visible={isQRModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsQRModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => setIsQRModalVisible(false)}
          />
          <View
            style={styles.qrModalContent}
            onStartShouldSetResponder={() => true}
          >
            {/* Header */}
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Doctor QR Code</Text>
                <Text style={styles.qrModalSubtitle}>
                  Scan to connect with doctor
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setIsQRModalVisible(false)}
                style={styles.modalCloseButton}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Doctor Info Card */}
            <View style={styles.qrDoctorCard}>
              <Image
                source={profileImageSource}
                style={styles.qrDoctorImage}
                defaultSource={imagePath.demoProfile}
              />
              <View style={styles.qrDoctorInfo}>
                <Text style={styles.qrDoctorName} numberOfLines={1}>
                  {profile?.name
                    ? `Dr. ${profile.name.firstName || ""} ${profile.name.lastName || ""}`.trim()
                    : "Dr. Doctor"}
                </Text>
                {profile?.doctorProfile?.registrationNo ? (
                  <Text style={styles.qrDoctorReg}>
                    Reg: {profile.doctorProfile.registrationNo}
                  </Text>
                ) : null}
                {profile?.specialityDetails?.[0]?.name ? (
                  <Text style={styles.qrDoctorSpeciality} numberOfLines={1}>
                    {profile.specialityDetails[0].name}
                  </Text>
                ) : null}
              </View>
            </View>

            {/* QR Code Container */}
            <View style={styles.qrCardContainer}>
              {isQRLoading ? (
                <View style={styles.qrStateContainer}>
                  <ActivityIndicator size="large" color="#007AFF" />
                  <Text style={styles.qrLoadingText}>
                    Loading QR Code...
                  </Text>
                </View>
              ) : !qrCodeData ? (
                <View style={styles.qrStateContainer}>
                  <Text style={[styles.qrLoadingText, { textAlign: "center" }]}>
                    {qrCodeError || "QR code is not available."}
                  </Text>
                  <TouchableOpacity
                    onPress={handleQRCode}
                    style={{ marginTop: 12, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 8, backgroundColor: "#007AFF" }}
                  >
                    <Text style={{ color: "#FFFFFF", fontWeight: "600" }}>Retry</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.qrImageWrapper}>
                  <Image
                    source={{ uri: qrCodeData }}
                    style={styles.qrImage}
                    resizeMode="contain"
                  />
                  <Text style={styles.qrInstructionText}>
                    Point any camera to scan
                  </Text>
                </View>
              )}
            </View>

            {/* Bottom Actions */}
            <View style={styles.qrActionsContainer}>
              <TouchableOpacity
                style={styles.qrShareButton}
                onPress={handleShareQRCode}
              >
                <Text style={styles.qrShareButtonText}>Share QR Code</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.qrCloseButton}
                onPress={() => setIsQRModalVisible(false)}
              >
                <Text style={styles.qrCloseButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
};

export default Account;

const styles = StyleSheet.create({
  // Header Styles
  headerContainer: {},
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 5,
    height: 64,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  blurContainerOld: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    alignItems: "center",
    height: 64,
    // marginTop: 32,
  },
  androidBlurContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderRadius: 0,
  },
  mailImage: {
    tintColor: "white",
    paddingRight: 15,
  },
  contactTitle: {
    color: appColors?.white,
    fontWeight: "600",
    fontSize: 15,
    marginLeft: 30,
  },
  versionTextOld: {
    color: appColors?.white,
    fontWeight: "400",
    fontSize: 10,
    marginLeft: 30,
  },
  mailIconOld: {
    paddingRight: 15,
    width: 30,
    height: 30,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 24,
  },
  backIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  headerTitle: {
    fontSize: textScale(28),
    color: appColors?.white,
    fontWeight: "600",
  },
  profileIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    resizeMode: "cover",
    borderWidth: 2,
    borderColor: appColors?.white || "#FFFFFF",
  },
  profileImageContainer: {
    position: "relative",
    width: 30,
    height: 30,
    overflow: "visible",
  },
  profileStatusIndicator: {
    position: "absolute",
    top: -2,
    left: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#4CAF50",
    borderWidth: 2,
    borderColor: appColors?.white || "#FFFFFF",
  },

  // Blur Section Styles
  blurContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 64,
    marginTop: 32,
  },
  blurContent: {
    flex: 1,
  },
  contactText: {
    color: appColors?.white,
    fontWeight: "600",
    fontSize: textScale(15),
    marginLeft: 30,
  },
  versionText: {
    color: appColors?.white,
    fontWeight: "400",
    fontSize: textScale(10),
    marginLeft: 30,
  },
  mailIconContainer: {
    paddingRight: 15,
  },
  mailIcon: {
    tintColor: "white",
  },

  // Content Styles
  contentContainer: {
    flex: 1,
  },
  contentInner: {
    flex: 1,
    paddingHorizontal: 20,
  },

  // Row Styles
  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingRight: 12,
    paddingLeft: 12,
    minHeight: 89,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },
  rowIcon: {
    resizeMode: "contain",
  },
  rowText: {
    marginLeft: 15,
    fontSize: textScale(16),
    fontWeight: "600",
  },
  emailText: {
    marginLeft: 12,
    fontSize: textScale(14.5),
    flexShrink: 1,
  },
  textInput: {
    marginLeft: 15,
    fontSize: textScale(16),
    fontWeight: "600",
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: "#007AFF",
    paddingVertical: 4,
  },
  editText: {
    color: "#007AFF",
    fontSize: textScale(16),
    fontWeight: "600",
  },
  chevronIcon: {
    resizeMode: "contain",
  },
  separator: {
    borderBottomColor: appColors?.gray,
    borderBottomWidth: 0.6,
    width: "110%",
  },
  verifiedWrapper: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#E8F5E9",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
    flexShrink: 0,
  },
  greenTick: {
    width: 12,
    height: 12,
    tintColor: "#34C759",
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: textScale(18),
    fontWeight: "700",
    color: "#111827",
  },
  modalCloseButton: {
    padding: 6,
  },
  modalCloseText: {
    fontSize: textScale(18),
    color: "#6B7280",
    fontWeight: "400",
  },
  modalSubtitle: {
    fontSize: textScale(13),
    color: "#6B7280",
    lineHeight: 20,
    marginBottom: 18,
  },
  modalHighlight: {
    fontWeight: "700",
    color: "#007AFF",
  },
  modalInputGroup: {
    marginBottom: 22,
  },
  modalInputLabel: {
    fontSize: textScale(13),
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  modalInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 14,
    height: 50,
  },
  prefixText: {
    fontSize: textScale(16),
    fontWeight: "700",
    color: "#374151",
    marginRight: 8,
  },
  modalTextInput: {
    flex: 1,
    fontSize: textScale(16),
    fontWeight: "600",
    color: "#111827",
    paddingVertical: 0,
  },
  otpSubtitleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  changeTouchable: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  changeTouchableText: {
    fontSize: textScale(13),
    color: "#007AFF",
    fontWeight: "700",
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  otpBox: {
    width: 42,
    height: 50,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    textAlign: "center",
    fontSize: 22,
    fontWeight: "700",
    color: "#111827",
    backgroundColor: "#FAFAFA",
  },
  otpBoxFilled: {
    borderColor: "#007AFF",
    backgroundColor: "#EFF6FF",
  },
  resendContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  resendText: {
    fontSize: textScale(13),
    fontWeight: "600",
    color: "#007AFF",
  },
  resendDisabled: {
    color: "#9CA3AF",
  },
  primaryButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonActive: {
    backgroundColor: "#007AFF",
  },
  primaryButtonDisabled: {
    backgroundColor: "#D1D5DB",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: textScale(16),
    fontWeight: "700",
  },

  // QR Modal Styles
  qrModalContent: {
    width: "90%",
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 22,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 12,
  },
  qrModalSubtitle: {
    fontSize: textScale(12),
    color: "#6B7280",
    marginTop: 2,
  },
  qrDoctorCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 14,
    padding: 12,
    marginTop: 14,
    marginBottom: 16,
  },
  qrDoctorImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E5E7EB",
  },
  qrDoctorInfo: {
    marginLeft: 12,
    flex: 1,
  },
  qrDoctorName: {
    fontSize: textScale(15),
    fontWeight: "700",
    color: "#111827",
  },
  qrDoctorReg: {
    fontSize: textScale(12),
    color: "#4B5563",
    marginTop: 2,
    fontWeight: "500",
  },
  qrDoctorSpeciality: {
    fontSize: textScale(12),
    color: "#007AFF",
    marginTop: 2,
    fontWeight: "600",
  },
  qrCardContainer: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    borderRadius: 18,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 250,
  },
  qrStateContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  qrLoadingText: {
    fontSize: textScale(13),
    color: "#6B7280",
    marginTop: 12,
    fontWeight: "500",
  },
  qrErrorIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  qrErrorText: {
    fontSize: textScale(13),
    color: "#DC2626",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 14,
  },
  qrErrorButtonRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },
  qrRetryButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  qrRetryButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: textScale(13),
  },
  qrFallbackButton: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  qrFallbackButtonText: {
    color: "#374151",
    fontWeight: "600",
    fontSize: textScale(13),
  },
  qrImageWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  qrImage: {
    width: 210,
    height: 210,
  },
  qrInstructionText: {
    fontSize: textScale(12),
    color: "#9CA3AF",
    marginTop: 10,
    fontWeight: "500",
  },
  qrActionsContainer: {
    marginTop: 18,
    gap: 10,
  },
  qrShareButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  qrShareButtonText: {
    color: "#FFFFFF",
    fontSize: textScale(15),
    fontWeight: "700",
  },
  qrCloseButton: {
    backgroundColor: "#F3F4F6",
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  qrCloseButtonText: {
    color: "#4B5563",
    fontSize: textScale(14),
    fontWeight: "600",
  },
});
