/* @refresh reset */
import React, { useEffect, useState, useMemo } from "react";
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { appColors } from "../../../utils/appColors";
import { imagePath } from "../../../utils/imagePath";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { textScale } from "../../../utils/responsiveStyle";
import { AppStorage } from "../../../utils/mmkvStorage";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { getProfileImageSource } from "../../../utils/profileImageHelper";
import { getAppVersion, getAppVersionSync } from "../../../utils/appVersionHelper";
import { getTimeBasedHeaderColor } from "../../../utils/timeColorHelper";
import { openSupportEmail, putMethod } from "../../../utils/commonFunction";
import { getClinicProfileHit } from "../../../features/clinic/clinicSlice";
import CustomMessage from "../../../utils/CustomMessage";
import { findClinicById, getClinicId } from "../../../utils/clinicId";

const DAYS = [
  { id: "monday", label: "Monday", transKey: "monday" },
  { id: "tuesday", label: "Tuesday", transKey: "tuesday" },
  { id: "wednesday", label: "Wednesday", transKey: "wednesday" },
  { id: "thursday", label: "Thursday", transKey: "thursday" },
  { id: "friday", label: "Friday", transKey: "friday" },
  { id: "saturday", label: "Saturday", transKey: "saturday" },
  { id: "sunday", label: "Sunday", transKey: "sunday" },
];

const parseInitialDays = (raw) => {
  if (Array.isArray(raw)) {
    return raw.map((d) => String(d).trim().toLowerCase()).filter(Boolean);
  }
  if (typeof raw === "string" && raw.trim().length > 0) {
    return raw
      .split(",")
      .map((d) => String(d).trim().toLowerCase())
      .filter(Boolean);
  }
  return [];
};

// Objects / ids -> list of 24-char Mongo ids (anything without an id is dropped)
const toIdList = (arr) =>
  (Array.isArray(arr) ? arr : [])
    .map((item) =>
      item && typeof item === "object" ? item._id || item.id : item
    )
    .filter((id) => /^[0-9a-fA-F]{24}$/.test(String(id ?? "")))
    .map(String);

const HolidaySelector = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const { t } = useLocalization();
  const { colorScheme, headerColor } = useAppCommonDataProvider();
  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const effectiveHeaderColor =
    headerColor || getTimeBasedHeaderColor() || "#7C5B3E";

  // Redux profile & clinic data for header symmetry
  const profileState = useSelector(
    (store) => store?.profile?.profile || store?.getProfile || {}
  );
  const getClinicProfile = useSelector(
    (store) => store?.clinic?.clinicProfile || store?.getClinicProfile || {}
  );
  const getProfileData = profileState?.data;
  const profileImageSource = useMemo(
    () => getProfileImageSource(getProfileData),
    [getProfileData]
  );

  const [appVersion, setAppVersion] = useState(() => getAppVersionSync());
  const [daySelect, setDaySelect] = useState(() =>
    parseInitialDays(route?.params?.selectedDaysss)
  );

  useEffect(() => {
    const fetchAppVersion = async () => {
      try {
        const v = await getAppVersion();
        if (v) setAppVersion(v);
      } catch (e) {
        console.log("Error getting app version:", e);
      }
    };
    fetchAppVersion();
  }, []);

  useEffect(() => {
    AppStorage.setClinicalDataHolidays(daySelect);
  }, [daySelect]);

  const toggleDay = (dayId) => {
    setDaySelect((prev) => {
      const isSelected = prev?.includes(dayId);
      if (isSelected) {
        return prev.filter((d) => d !== dayId);
      } else {
        return [...prev, dayId];
      }
    });
  };

  const handleClinicProfile = async () => {
    try {
      AppStorage.setClinicalDataHolidays(daySelect);

      const targetClinicId =
        route?.params?.clinicId || getClinicId(route?.params?.clinic);

      if (targetClinicId) {
        let selectedClinic = findClinicById(getClinicProfile?.data, targetClinicId);
        if (!selectedClinic) {
          // Clinic list not loaded yet: fetch it, then look again
          const fresh = await dispatch(getClinicProfileHit()).unwrap().catch(() => null);
          selectedClinic = findClinicById(fresh, targetClinicId);
        }
        if (!selectedClinic) {
          // Never claim success when nothing was saved
          CustomMessage("Could not find this clinic. Please go back and try again.", "danger");
          return;
        }

        {
          // The clinic from the server has services / issues as full objects
          // ({ id, name, status, ... }); the server only accepts their ids back.
          const payload = {
            ...selectedClinic,
            clinicId: targetClinicId,
            clinicServices: toIdList(selectedClinic?.clinicServices),
            clinicIssue: toIdList(selectedClinic?.clinicIssue),
            holidays: daySelect,
          };
          const res = await putMethod("/doctor/submit-clinic-profile", payload);
          const isSuccess =
            (res?.status === "success" ||
              res?.statusCode === 200 ||
              res?.status === 200 ||
              res?.success === true) &&
            res?.statusCode !== 400 &&
            res?.statusCode !== 401 &&
            res?.statusCode !== 404 &&
            res?.statusCode !== 500;

          if (isSuccess) {
            CustomMessage(
              res?.message || "Holidays updated successfully!",
              "success"
            );
            // Wait for fresh clinic data so the previous screen shows the new holidays
            await dispatch(getClinicProfileHit()).unwrap().catch(() => null);
            if (route?.params?.goBack) {
              route.params.goBack(daySelect);
            }
            navigation.goBack();
            return;
          } else {
            const errMsg =
              res?.message ||
              res?.data?.message ||
              res?.error ||
              "Failed to update holidays";
            CustomMessage(errMsg, "danger");
            return;
          }
        }
      }

      CustomMessage("Holidays updated successfully!", "success");
      if (route?.params?.goBack) {
        route.params.goBack(daySelect);
      }
      navigation.goBack();
    } catch (error) {
      console.log("Error saving holidays:", error);
      CustomMessage(
        error?.message || "An error occurred while saving holidays",
        "danger"
      );
    }
  };

  return (
    <ScreenWrapper statusBarColor={effectiveHeaderColor}>
      <View
        style={[
          styles.container,
          { backgroundColor: isDark ? appColors.black : appColors.white },
        ]}
      >
        {/* Top Banner Header (Theme header with visual symmetry) */}
        <View style={{ backgroundColor: effectiveHeaderColor }}>
          <View style={styles.headerTop}>
            <View style={styles.headerTitleContainer}>
              <TouchableOpacity
                onPress={() => navigation?.goBack()}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.backButton}
              >
                <Image source={imagePath.back} style={styles.backIcon} />
              </TouchableOpacity>
              <Text style={styles.headerTitle} numberOfLines={1}>
                {t("translation.holidays") || "Holidays"}
              </Text>
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={() => navigation?.navigate("SettingScreen")}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Image source={imagePath.settings} style={styles.settingsIcon} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() =>
                  navigation?.navigate("TabNavigator", {
                    screen: "Display Profile",
                  })
                }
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

          {/* Sub-header Band: Contact us via Mail */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => openSupportEmail()}
            style={{ width: "100%" }}
          >
            <View style={styles.contactUsBanner}>
              <View style={styles.contactInfo}>
                <Text style={styles.contactTitle}>
                  {t("translation.contactUs") ||
                    t("translation.Contact_us") ||
                    "Contact us"}
                </Text>
                <Text style={styles.versionText}>{appVersion}</Text>
              </View>
              <View style={styles.mailIcon}>
                <Image source={imagePath.mail} style={styles.mailImage} />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Days Selection List */}
        <ScrollView
          style={styles.contentContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {DAYS.map((day) => {
            const isSelected = daySelect?.includes(day.id);
            const translatedLabel =
              t(`translation.${day.transKey}`) || day.label;

            return (
              <TouchableOpacity
                key={day.id}
                activeOpacity={0.7}
                onPress={() => toggleDay(day.id)}
                style={styles.dayRow}
              >
                <Text
                  style={[
                    styles.dayLabel,
                    { color: isDark ? appColors.white : "#212121" },
                  ]}
                >
                  {translatedLabel}
                </Text>

                <View
                  style={[
                    styles.checkbox,
                    isSelected && styles.checkboxSelected,
                  ]}
                >
                  {isSelected && (
                    <Image
                      source={imagePath.tick}
                      style={styles.tickIcon}
                    />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Pinned Bottom Save Button */}
        <View
          style={[
            styles.bottomButtonContainer,
            { backgroundColor: isDark ? appColors.black : appColors.white },
          ]}
        >
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleClinicProfile}
            activeOpacity={0.8}
          >
            <Text style={styles.saveButtonText}>
              {t("translation.save") || "Save"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default HolidaySelector;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColors.white,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 5,
    height: 64,
    paddingHorizontal: 16,
  },
  headerTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 10,
  },
  backButton: {
    padding: 4,
    marginRight: 8,
  },
  backIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
    tintColor: "#FFFFFF",
  },
  headerTitle: {
    fontSize: textScale(20),
    color: "#FFFFFF",
    fontWeight: "700",
    lineHeight: textScale(28),
    flex: 1,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginRight: 8,
  },
  settingsIcon: {
    width: 22,
    height: 22,
    resizeMode: "contain",
    tintColor: "#FFFFFF",
  },
  profileImageContainer: {
    position: "relative",
    width: 30,
    height: 30,
    overflow: "visible",
  },
  profileImage: {
    width: 30,
    height: 30,
    borderRadius: 15,
    resizeMode: "cover",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  profileStatusIndicator: {
    position: "absolute",
    top: -2,
    left: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#22C55E",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  contactUsBanner: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    alignItems: "center",
    height: 56,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingHorizontal: 24,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: textScale(15),
  },
  versionText: {
    color: "rgba(255, 255, 255, 0.85)",
    fontWeight: "400",
    fontSize: textScale(11),
    marginTop: 2,
  },
  mailIcon: {
    width: 38,
    height: 38,
    justifyContent: "center",
    alignItems: "center",
  },
  mailImage: {
    width: 30,
    height: 30,
    resizeMode: "contain",
    tintColor: "#FFFFFF",
  },
  contentContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 25,
    paddingTop: 12,
    paddingBottom: 20,
  },
  dayRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  dayLabel: {
    fontSize: textScale(18),
    fontWeight: "600",
    color: "#212121",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: "#4B5563",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  checkboxSelected: {
    backgroundColor: "#FF3B30",
    borderColor: "#FF3B30",
  },
  tickIcon: {
    width: 14,
    height: 14,
    resizeMode: "contain",
    tintColor: "#FFFFFF",
  },
  bottomButtonContainer: {
    paddingHorizontal: 25,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 34 : 20,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  saveButton: {
    height: 50,
    borderRadius: 10,
    backgroundColor: "#10B981",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  saveButtonText: {
    fontSize: textScale(18),
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
  },
});
