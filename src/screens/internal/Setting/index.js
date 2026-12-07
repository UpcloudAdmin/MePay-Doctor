import {
  StyleSheet,
  ScrollView,
  View,
  TouchableOpacity,
  Image,
  Text,
  Platform,
  Switch,
  Alert,
} from "react-native";
import React, { useState, useEffect, useMemo } from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { appColors } from "../../../utils/appColors";
import CommonHeader from "../../../components/CommonHeader";
import ProfileBar from "../../../components/ProfileBar";
import { BlurView } from "@react-native-community/blur";

import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import BankProfileBar from "../../../components/ProfileBar/BankProfileBar";
import { imagePath } from "../../../utils/imagePath";
import Share from "react-native-share";
import { textScale } from "../../../utils/responsiveStyle";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { getAppVersion } from "../../../utils/appVersionHelper";
import { getProfileImageSource } from "../../../utils/profileImageHelper";
import { useSelector } from "react-redux";
import { openSupportEmail } from "../../../utils/commonFunction";
import RateUsModal from "../../../components/RateUsModal";
import CalendarSyncModal from "../../../components/CalendarSyncModal";
import {
  authenticateWithBiometrics,
  getBiometricStatus,
  isBiometricEnabled,
  setBiometricEnabled,
} from "../../../utils/biometricHelper";

const SettingScreen = ({ navigation }) => {
  const { colorScheme, headerColor } = useAppCommonDataProvider();
  const { t } = useLocalization();
  const [isRateModalVisible, setIsRateModalVisible] = useState(false);
  const [isCalendarModalVisible, setIsCalendarModalVisible] = useState(false);
  const profileState = useSelector((store) => store?.profile?.profile || store?.getProfile || {});
  const { data: getProfileData } = profileState;
  const profileImageSource = useMemo(() => {
    return getProfileImageSource(getProfileData);
  }, [getProfileData]);
  const [appVersion, setAppVersion] = useState("v 1.0"); // Default version
  const [biometricOn, setBiometricOn] = useState(() => isBiometricEnabled());
  const [biometricLabel, setBiometricLabel] = useState("Face ID");
  const [biometricBusy, setBiometricBusy] = useState(false);

  useEffect(() => {
    getBiometricStatus().then((status) => setBiometricLabel(status.label));
  }, []);

  // Turning on asks for Face ID once, so the user knows it works before relying on it
  const toggleBiometric = async (value) => {
    if (biometricBusy) return;
    if (!value) {
      setBiometricEnabled(false);
      setBiometricOn(false);
      return;
    }
    setBiometricBusy(true);
    try {
      const status = await getBiometricStatus();
      if (!status.available) {
        Alert.alert(
          "Not available",
          "Face ID / fingerprint is not set up on this phone. Turn it on in the phone settings first."
        );
        return;
      }
      const ok = await authenticateWithBiometrics(`Turn on ${status.label} login`);
      if (ok) {
        setBiometricEnabled(true);
        setBiometricOn(true);
      }
    } finally {
      setBiometricBusy(false);
    }
  };

  useEffect(() => {
    const fetchAppVersion = async () => {
      const version = await getAppVersion();
      setAppVersion(version);
    };

    fetchAppVersion();
  }, []);

  const downloadPageLink =
    "https://chat.openai.com/c/182c7820-e955-4bb8-bb0f-bac6ebca8566"; // Replace with your actual download page link
  const shareContent = async () => {
    try {
      const options = {
        title: "Share via",
        message: "Check out our app downloads page:",
        url: downloadPageLink,
      };

      await Share.open(options);
    } catch (error) {
      console.error("Error sharing:", error.message);
    }
  };
  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const isJustDark = colorScheme === "justDark";

  const contentBg = isJustDark ? "#000000" : (isDark ? "#212121" : "#F8FAFC");
  const headerBg = headerColor || appColors.brown;

  return (
    <ScreenWrapper statusBarColor={headerBg}>
      <View>
        <View
          style={{
            backgroundColor: headerBg,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 5,
              height: 64,
              backgroundColor: headerBg,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  if (navigation?.canGoBack()) {
                    navigation.goBack();
                  } else {
                    navigation?.navigate("TabNavigator", { screen: "Profile" });
                  }
                }}
                style={{ paddingLeft: 16, paddingRight: 8 }}
              >
                <Image
                  source={imagePath.back}
                  style={{ width: 24, height: 24, resizeMode: "contain", tintColor: "#FFFFFF" }}
                />
              </TouchableOpacity>
              <Text
                style={{
                  fontSize: textScale(26),
                  color: appColors?.white,
                  fontWeight: "700",
                  lineHeight: textScale(34),
                  paddingVertical: 4,
                }}
              >
                {t("translation.settings")}
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginRight: 24,
                gap: 16,
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  navigation?.navigate("TabNavigator", {
                    screen: "Display Profile",
                  });
                }}
              >
                <View style={styles.profileImageContainer}>
                  <Image
                    source={profileImageSource}
                    style={styles.profileImage}
                    resizeMode="cover"
                    defaultSource={imagePath.demoProfile}
                  />
                  <View style={styles.profileStatusIndicator} />
                </View>
              </TouchableOpacity>
            </View>
          </View>
          <TouchableOpacity activeOpacity={0.7} onPress={() => openSupportEmail()}>
            {Platform.OS === "ios" ? (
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
            )}
          </TouchableOpacity>
        </View>
      </View>
      <View style={{ flex: 1, backgroundColor: contentBg }}>
        <View
          style={{
            flex: 1,
            paddingHorizontal: "4%",
            backgroundColor: contentBg,
            paddingTop: 8,
          }}
        >
          <ScrollView>
            <ProfileBar
              text={t("translation.Account")}
              onPress={() => {
                navigation?.navigate("Account");
              }}
            />
            <View
              style={[
                styles.toggleRow,
                { borderBottomColor: isDark ? appColors?.loaderColor : appColors?.gray },
              ]}
            >
              <View style={{ flex: 1, paddingRight: 16, justifyContent: "center" }}>
                <Text style={[styles.toggleTitle, { color: isDark ? appColors?.lightWhite : appColors?.black }]}>
                  {`${biometricLabel} Login`}
                </Text>
                <Text style={styles.toggleSubtitle} numberOfLines={1}>
                  {`Unlock the app with ${biometricLabel}`}
                </Text>
              </View>
              <Switch
                value={biometricOn}
                disabled={biometricBusy}
                onValueChange={toggleBiometric}
                trackColor={{ false: "#CBD5E1", true: "#22C55E" }}
                thumbColor="#FFFFFF"
                ios_backgroundColor="#CBD5E1"
                style={styles.toggleSwitch}
              />
            </View>
            <ProfileBar
              text={t("translation.Rate_us")}
              onPress={() => {
                setIsRateModalVisible(true);
              }}
            />
            <BankProfileBar
              text={t("translation.Doctor_Card")}
              onPress={() => {
                navigation?.navigate("DoctorCardshare");
              }}
            />
            <ProfileBar
              text={t("translation.Invite_friends")}
              onPress={() => {
                shareContent();
              }}
            />
            <ProfileBar
              text={t("translation.Theme")}
              onPress={() => {
                navigation?.navigate("ThemeChange");
              }}
            />
            <ProfileBar
              text={t("translation.Change_Language")}
              onPress={() => {
                navigation?.navigate("LanguageSelector");
              }}
            />
            <ProfileBar
              text={t("translation.Calendar_Sync") || "Calendar Sync"}
              onPress={() => {
                setIsCalendarModalVisible(true);
              }}
            />
          </ScrollView>
        </View>
      </View>
      <RateUsModal
        visible={isRateModalVisible}
        onClose={() => setIsRateModalVisible(false)}
      />
      <CalendarSyncModal
        visible={isCalendarModalVisible}
        onClose={() => setIsCalendarModalVisible(false)}
      />
    </ScreenWrapper>
  );
};

export default SettingScreen;

const styles = StyleSheet.create({
  // Same height / border / title look as ProfileBar rows
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    paddingHorizontal: 12,
    height: 89,
  },
  toggleTitle: {
    fontSize: textScale(16),
    fontWeight: "700",
  },
  toggleSubtitle: {
    fontSize: textScale(13),
    color: "#94A3B8",
    marginTop: 4,
  },
  toggleSwitch: {
    alignSelf: "center",
    // Android switches render small; bring them closer to the iOS size
    transform: Platform.OS === "android" ? [{ scale: 1.1 }] : [],
  },
  profileImageContainer: {
    position: "relative",
    width: 30,
    height: 30,
    overflow: "visible",
  },
  contactInfo: {
    flex: 1,
  },
  profileImage: {
    width: 30,
    height: 30,
    borderRadius: 15,
    resizeMode: "cover",
    borderWidth: 2,
    borderColor: appColors?.white || "#FFFFFF",
  },
  blurContainer: {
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
    width: 28,
    height: 28,
    resizeMode: "contain",
    tintColor: "white",
  },
  contactTitle: {
    color: appColors?.white,
    fontWeight: "600",
    fontSize: 15,
    marginLeft: 30,
  },
  versionText: {
    color: appColors?.white,
    fontWeight: "400",
    fontSize: 10,
    marginLeft: 30,
  },
  mailIcon: {
    width: 44,
    height: 44,
    marginRight: 16,
    justifyContent: "center",
    alignItems: "center",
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
});
