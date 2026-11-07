import {
  StyleSheet,
  ScrollView,
  View,
  TouchableOpacity,
  Image,
  Text,
  Platform,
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

  const contentBg = isJustDark ? "#09090B" : (isDark ? "#0F172A" : "#F8FAFC");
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
  mailIcon: {
    width: 38,
    height: 38,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  mailImage: {
    width: 32,
    height: 32,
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
    paddingRight: 15,
    width: 30,
    height: 30,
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
