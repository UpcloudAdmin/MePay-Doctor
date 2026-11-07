import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React, { useEffect, useState, useCallback, useMemo } from "react";
import { imagePath } from "../../utils/imagePath";
import { appColors } from "../../utils/appColors";
import * as Progress from "react-native-progress";
import { useAppCommonDataProvider } from "../../navigation/AppCommonDataProvider";
import { textScale } from "../../utils/responsiveStyle";
import { AppStorage } from "../../utils/mmkvStorage";
import { useSelector } from "react-redux";
import { useLocalization } from "../../providers/LocalizationProvider";
import { getProfileImageSource } from "../../utils/profileImageHelper";

const CommonHeader = ({
  showProgress,
  text,
  navigation,
  progressValue,
  clearAsync,
  onBackPress,
}) => {
  const { t } = useLocalization();
  const { colorScheme, headerColor } = useAppCommonDataProvider();
  const profileState = useSelector((store) => store?.profile?.profile || store?.getProfile || {});
  const getProfileData = profileState?.data;
  const profileImageSource = useMemo(() => {
    const source = getProfileImageSource(getProfileData);
    // Debug logging
    if (__DEV__) {
      console.log(
        "CommonHeader - Profile Data:",
        JSON.stringify(getProfileData, null, 2)
      );
      console.log("CommonHeader - Profile Image Source:", source);
    }
    return source;
  }, [getProfileData]);

  const backgroundColor = headerColor || appColors.brown;

  // Calculate progress percentage from progressValue string or number
  const calculateProgress = () => {
    if (progressValue === undefined || progressValue === null) {
      return 0;
    }

    if (typeof progressValue === "number") {
      return progressValue > 1 ? progressValue / 100 : progressValue;
    }

    const strVal = String(progressValue).trim();
    const numVal = parseFloat(strVal);
    if (!isNaN(numVal) && !strVal.includes("/")) {
      return numVal > 1 ? numVal / 100 : numVal;
    }

    // Extract percentage from string like "5/10" or "50%"
    const percentageMatch = strVal.match(/(\d+(?:\.\d+)?)%/);
    if (percentageMatch) {
      const val = parseFloat(percentageMatch[1]);
      return val > 1 ? val / 100 : val;
    }

    const fractionMatch = strVal.match(/(\d+)\/(\d+)/);
    if (fractionMatch) {
      const numerator = parseInt(fractionMatch[1], 10);
      const denominator = parseInt(fractionMatch[2], 10);
      return denominator > 0 ? numerator / denominator : 0;
    }

    return 0;
  };
  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={[styles.headerRow, { backgroundColor }]}>
        <View style={styles.leftSection}>
          <TouchableOpacity
            onPress={() => {
              if (onBackPress) {
                onBackPress();
              } else {
                clearAsync && AppStorage.removeItemKey("address");
                if (navigation?.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation?.navigate("TabNavigator", { screen: "Profile" });
                }
              }
            }}
            style={styles.backButton}
          >
            <Image source={imagePath.back} style={styles.backIcon} />
          </TouchableOpacity>
          <Text style={styles.headerText}>{text}</Text>
        </View>
        <View style={styles.rightSection}>
          <TouchableOpacity
            onPress={() => {
              navigation?.navigate("SettingScreen");
            }}
            style={styles.settingsButton}
          >
            <Image source={imagePath.settings} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              navigation?.navigate("TabNavigator", {
                screen: "Display Profile",
              });
            }}
            style={styles.profileButton}
          >
            <Image
              source={profileImageSource}
              style={styles.profileImage}
              resizeMode="cover"
              defaultSource={imagePath.demoProfile}
            />
            <View style={styles.profileStatusIndicator} />
          </TouchableOpacity>
        </View>
      </View>

      {showProgress && (
        <View style={[styles.profileCompleteSection, { backgroundColor }]}>
          <View style={styles.progressHeaderRow}>
            <Text style={styles.profileCompleteText}>{t("translation.profileComplete") || "Profile Complete"}</Text>
            <Text style={styles.progressMaxText}>
              {Math.round(calculateProgress() * 100)}%
            </Text>
          </View>

          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${Math.max(
                    0,
                    Math.min(100, Math.round(calculateProgress() * 100))
                  )}%`,
                },
              ]}
            />
          </View>

          <View style={styles.progressTextContainer}>
            <Text
              style={[
                styles.progressFloatingPercentage,
                {
                  left: `${Math.max(
                    0,
                    Math.min(100, Math.round(calculateProgress() * 100))
                  )}%`,
                  transform: [{ translateX: -15 }],
                },
              ]}
            >
              {Math.round(calculateProgress() * 100)}%
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default CommonHeader;

const styles = StyleSheet.create({
  container: {},
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
    paddingBottom: 8,
    minHeight: 60,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    paddingLeft: 10,
  },
  backButton: {
    padding: 5,
    marginRight: 4,
  },
  backIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  headerText: {
    fontSize: textScale(22),
    color: appColors?.white,
    fontWeight: "600",
    lineHeight: textScale(34),
    paddingTop: 4,
    paddingBottom: 4,
  },
  rightSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginRight: 24,
  },
  settingsButton: {
    padding: 5,
  },
  profileButton: {
    position: "relative",
    padding: 5,
    borderRadius: 15,
    overflow: "visible",
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  profileImage: {
    width: 30,
    height: 30,
    borderRadius: 15,
    resizeMode: "cover",
    borderWidth: 2,
    borderColor: appColors?.white || "#FFFFFF",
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
  profileCompleteSection: {
    paddingHorizontal: 30,
    marginTop: 15,
    paddingBottom: 10,
  },
  progressHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  profileCompleteText: {
    fontSize: textScale(16),
    color: "#FFFFFF",
    fontWeight: "600",
  },
  progressMaxText: {
    fontSize: textScale(16),
    color: "#FFFFFF",
    fontWeight: "600",
    textAlign: "right",
  },
  progressBarTrack: {
    height: 12,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    borderRadius: 6,
    overflow: "hidden",
    marginBottom: 6,
    width: "100%",
  },
  progressBarFill: {
    height: 12,
    backgroundColor: "#007AFF",
    borderRadius: 6,
  },
  progressTextContainer: {
    flexDirection: "row",
    position: "relative",
    height: 20,
  },
  progressFloatingPercentage: {
    fontSize: textScale(14),
    color: "#FFFFFF",
    fontWeight: "600",
    position: "absolute",
  },
});
