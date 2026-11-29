import React, { useState, useEffect } from "react";
import {
  Text,
  TouchableOpacity,
  View,
  Image,
  StyleSheet,
  Platform,
  ScrollView,
} from "react-native";
import Svg, { Path, Circle } from "react-native-svg";
import { useLocalization } from "../../../providers/LocalizationProvider";
import ScreenWrapper from "../../../components/ScreenWrapper";
import CommonHeader from "../../../components/CommonHeader";
import { appColors } from "../../../utils/appColors";
import { imagePath } from "../../../utils/imagePath";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { textScale } from "../../../utils/responsiveStyle";
import { BlurView } from "@react-native-community/blur";
import { getAppVersion } from "../../../utils/appVersionHelper";
import { getTimeBasedHeaderColor } from "../../../utils/timeColorHelper";
import { openSupportEmail } from "../../../utils/commonFunction";

const LanguageSelector = ({ navigation }) => {
  const { currentLanguage, changeLanguage, getAvailableLanguages, t } =
    useLocalization();
  const { colorScheme, headerColor } = useAppCommonDataProvider();
  const effectiveHeaderColor = headerColor || getTimeBasedHeaderColor();
  const [appVersion, setAppVersion] = useState("v 1.0");
  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const isJustDark = colorScheme === "justDark";

  // Palette follows the app theme: brown accent (same family as the header)
  // and the same content backgrounds as the Settings screen.
  const palette = {
    // Light mode reuses the live header color; on dark backgrounds the night
    // header color is too dark to read, so use the app brown instead.
    accent: isDark ? appColors.brown : effectiveHeaderColor,
    screenBg: isJustDark ? "#09090B" : isDark ? "#0F172A" : "#F8FAFC",
    cardBg: isJustDark ? "#18181B" : isDark ? "#1E293B" : "#FFFFFF",
    cardBgSelected: isDark ? "rgba(139, 113, 86, 0.22)" : "#F6EFE8",
    cardBorder: isJustDark ? "#27272A" : isDark ? "#334155" : "#E7E0D8",
    badgeBg: isJustDark ? "#27272A" : isDark ? "#334155" : "#F3EEE9",
    badgeText: isDark ? "#E5DCD3" : appColors.specialityColor,
    title: isDark ? "#F8FAFC" : appColors.black,
    subtitle: isDark ? "#A8A29E" : "#7A6F66",
    radioBorder: isDark ? "#6B625B" : "#D5CABF",
  };

  useEffect(() => {
    const fetchAppVersion = async () => {
      const version = await getAppVersion();
      setAppVersion(version);
    };

    fetchAppVersion();
  }, []);

  const languages = getAvailableLanguages();

  // Language badges metadata
  const languageMeta = {
    en: { badge: "EN", subtitle: "English" },
    hi: { badge: "अ", subtitle: "Hindi" },
    mr: { badge: "म", subtitle: "Marathi" },
  };

  return (
    <ScreenWrapper statusBarColor={effectiveHeaderColor}>
      <View
        style={{
          flex: 1,
          backgroundColor: palette.screenBg,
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

        {/* Standard CommonHeader matching all internal screens */}
        <View style={{ width: "100%", backgroundColor: effectiveHeaderColor }}>
          <CommonHeader
            navigation={navigation}
            text={t("translation.Change_Language") || "Change Language"}
            showProgress={false}
            onBackPress={() => {
              if (navigation?.canGoBack()) {
                navigation.goBack();
              } else {
                navigation?.navigate("SettingScreen");
              }
            }}
          />

          {/* Full-width Contact Us Sub-Header Strip (Matching Image 1) */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => openSupportEmail()}
            style={{
              width: "100%",
              marginTop: 10,
              backgroundColor: "rgba(255, 255, 255, 0.18)",
            }}
          >
            <View style={styles.blurContainer}>
              <View style={styles.contactInfo}>
                <Text style={styles.contactTitle}>
                  {t("translation.Contact_us") || "Contact us"}
                </Text>
                <Text style={styles.versionText}>{appVersion}</Text>
              </View>
              <View style={styles.mailIconContainer}>
                <Image source={imagePath.mail} style={styles.mailImage} />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Language Selection List */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 24,
            paddingTop: 28,
            paddingBottom: 40,
          }}
        >
          <Text
            style={{
              fontSize: textScale(14),
              fontWeight: "600",
              color: palette.subtitle,
              marginBottom: 16,
              letterSpacing: 0.5,
              textTransform: "uppercase",
            }}
          >
            {t("translation.selectLanguage") || "Select Language"}
          </Text>

          {languages.map((lang) => {
            const isSelected = currentLanguage === lang.code;
            const meta = languageMeta[lang.code] || {
              badge: lang.code.toUpperCase(),
              subtitle: lang.name,
            };

            return (
              <TouchableOpacity
                key={lang.code}
                activeOpacity={0.7}
                onPress={() => changeLanguage(lang.code)}
                style={[
                  styles.languageCard,
                  {
                    backgroundColor: isSelected
                      ? palette.cardBgSelected
                      : palette.cardBg,
                    borderColor: isSelected
                      ? palette.accent
                      : palette.cardBorder,
                  },
                ]}
              >
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  {/* Avatar / Badge Circle */}
                  <View
                    style={[
                      styles.badgeCircle,
                      {
                        backgroundColor: isSelected
                          ? palette.accent
                          : palette.badgeBg,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: textScale(16),
                        fontWeight: "700",
                        color: isSelected ? "#FFFFFF" : palette.badgeText,
                      }}
                    >
                      {meta.badge}
                    </Text>
                  </View>

                  {/* Language Title & Subtitle */}
                  <View style={{ marginLeft: 16 }}>
                    <Text
                      style={{
                        fontSize: textScale(17),
                        fontWeight: isSelected ? "700" : "600",
                        color: palette.title,
                        marginBottom: 2,
                      }}
                    >
                      {lang.nativeName}
                    </Text>
                    <Text
                      style={{
                        fontSize: textScale(13),
                        fontWeight: "500",
                        color: palette.subtitle,
                      }}
                    >
                      {meta.subtitle}
                    </Text>
                  </View>
                </View>

                {/* Right Selection Radio Circle / Checkmark */}
                <View
                  style={[
                    styles.radioCircle,
                    {
                      borderColor: isSelected
                        ? palette.accent
                        : palette.radioBorder,
                      backgroundColor: isSelected
                        ? palette.accent
                        : "transparent",
                    },
                  ]}
                >
                  {isSelected && (
                    <Svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <Path
                        d="M20 6L9 17L4 12"
                        stroke="#FFFFFF"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </Svg>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </ScreenWrapper>
  );
};

export default LanguageSelector;

const styles = StyleSheet.create({
  blurContainer: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    alignItems: "center",
    height: 56,
    paddingHorizontal: 24,
    backgroundColor: "transparent",
  },
  contactInfo: {
    flex: 1,
    justifyContent: "center",
  },
  contactTitle: {
    color: appColors?.white || "#FFFFFF",
    fontWeight: "600",
    fontSize: textScale(14),
  },
  versionText: {
    color: "rgba(255, 255, 255, 0.85)",
    fontWeight: "400",
    fontSize: textScale(11),
    marginTop: 2,
  },
  mailIconContainer: {
    width: 38,
    height: 38,
    justifyContent: "center",
    alignItems: "center",
  },
  mailImage: {
    width: 32,
    height: 32,
    resizeMode: "contain",
    tintColor: appColors?.white || "#FFFFFF",
  },
  languageCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1.5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  badgeCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  radioCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});

