import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  Platform,
  Alert,
} from "react-native";
import React, {
  useEffect,
  useRef,
  useCallback,
  useState,
  useMemo,
} from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { appColors } from "../../../utils/appColors";
import ProfileBar from "../../../components/ProfileBar";
import CustomLoader from "../../../components/customLoader";
import { BlurView } from "@react-native-community/blur";

import { useIsFocused } from "@react-navigation/native";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { imagePath } from "../../../utils/imagePath";
import RBSheet from "react-native-raw-bottom-sheet";
import BankProfileBar from "../../../components/ProfileBar/BankProfileBar";
import { textScale } from "../../../utils/responsiveStyle";
import { todaysWorkingHourCallHit } from "../../../features/working-hours/workingHoursSlice";
import { useDispatch, useSelector } from "react-redux";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { ProfilePercentage, getProfileHit } from "../../../features/profile/profileSlice";
import { getAppVersion } from "../../../utils/appVersionHelper";
import { getProfileImageSource } from "../../../utils/profileImageHelper";
import { AppStorage } from "../../../utils/mmkvStorage";
import moment from "moment";
import { getApiMethod, openSupportEmail, getPostMethod } from "../../../utils/commonFunction";
import CustomMessage from "../../../utils/CustomMessage";
import { calculatePersonalProfilePercentage, normalizeProfileForProgress } from "../../../utils/profileProgressHelper";

const formatTimeToAMPM = (timeStr) => {
  if (!timeStr) return "";
  let str = String(timeStr).trim();
  if (str.toUpperCase().includes("AM") || str.toUpperCase().includes("PM")) {
    return str.replace(/\s+/g, "").toUpperCase();
  }
  const parts = str.split(":");
  if (parts.length >= 2) {
    let hours = parseInt(parts[0], 10);
    const minutes = parts[1];
    if (isNaN(hours)) return str;
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12;
    const minNum = parseInt(minutes, 10);
    const minStr = isNaN(minNum) || minNum === 0 ? "" : `:${minutes.substring(0, 2)}`;
    return `${hours}${minStr}${ampm}`;
  }
  return str;
};

const parseWorkingHoursResponse = (res) => {
  if (!res) return "";
  const data = res?.data !== undefined ? res.data : res;
  if (!data) return "";

  if (typeof data === "string" && data.trim() !== "") {
    const cleanStr = data.trim();
    return cleanStr.includes("|") ? cleanStr.split("|")[0].trim() : cleanStr;
  }

  if (Array.isArray(data)) {
    if (data.length === 0) return "Closed";
    const parts = [];
    data.forEach((item) => {
      if (!item) return;
      if (typeof item === "string" && item.trim() !== "") {
        const itemStr = item.trim();
        parts.push(itemStr.includes("|") ? itemStr.split("|")[0].trim() : itemStr);
        return;
      }
      if (typeof item === "object") {
        const sessionKey = Object.keys(item)[0];
        const targetObj = (sessionKey && typeof item[sessionKey] === "object" && item[sessionKey] !== null)
          ? item[sessionKey]
          : item;
        const start = targetObj?.start || targetObj?.startTime || targetObj?.start_time;
        const end = targetObj?.end || targetObj?.endTime || targetObj?.end_time;
        if (start && end) {
          parts.push(`${formatTimeToAMPM(start)}-${formatTimeToAMPM(end)}`);
        }
      }
    });
    if (parts.length > 0) return parts[0];
  } else if (typeof data === "object") {
    const start = data.start || data.startTime || data.start_time;
    const end = data.end || data.endTime || data.end_time;
    if (start && end) {
      return `${formatTimeToAMPM(start)}-${formatTimeToAMPM(end)}`;
    }
    if (data.workingHours || data.working_hours) {
      const wh = String(data.workingHours || data.working_hours).trim();
      return wh.includes("|") ? wh.split("|")[0].trim() : wh;
    }
  }

  return "";
};

const Profile = ({ navigation }) => {
  const { colorScheme, headerColor, memberShip } = useAppCommonDataProvider();
  const userBottomSheetRef = useRef();
  const dispatch = useDispatch();
  const { t } = useLocalization();
  const isFocused = useIsFocused();
  const [appVersion, setAppVersion] = useState("v 1.0"); // Default version

  const handleOpenBottomSheet = useCallback(() => {
    userBottomSheetRef.current?.open();
  }, []);

  const getBackgroundColor = useCallback(() => {
    return headerColor || "#8B7156";
  }, [headerColor]);

  const getContentBackgroundColor = useCallback(() => {
    return colorScheme === "light" ? appColors?.white : appColors?.black;
  }, [colorScheme]);

  const getTextColor = useCallback(() => {
    return colorScheme === "light" ? appColors?.black : appColors?.white;
  }, [colorScheme]);

  const profilePercentageState = useSelector(
    (store) => store?.ProfilePercentage || store?.profile?.percentage || {}
  ) || {};
  const { data: profileData, isLoading, isError } = profilePercentageState;

  const getProfileState = useSelector(
    (store) => store?.getProfile || store?.profile?.profile || {}
  ) || {};
  const { isLoading: isProfileLoading, data: getProfileData } = getProfileState;

  const doctorEducationList = useSelector((state) => state?.doctor?.educationList || []);
  const doctorSpecialtyList = useSelector((state) => state?.doctor?.specialtyList || state?.SpecialtyList?.specialty || []);
  const doctorMembershipList = useSelector((state) => state?.doctor?.membershipList || []);
  const profileDraft = useSelector((state) => state?.doctor?.profileDraft || {});
  const clinicProfileState = useSelector(
    (store) => store?.clinic?.clinicProfile || store?.getClinicProfile || {}
  ) || {};
  const clinicList = clinicProfileState?.data || [];

  const [imageError, setImageError] = useState(false);

  const personalProfilePercentage = useMemo(() => {
    // Server value is the single source of truth (same number as the Personal Profile header)
    const rawPct = profileData?.profilePercentage ?? profileData?.data?.profilePercentage;
    const serverPct =
      rawPct !== undefined && rawPct !== null && String(rawPct).trim() !== ""
        ? Number(rawPct)
        : NaN;
    if (Number.isFinite(serverPct)) {
      return Math.max(0, Math.min(100, serverPct));
    }
    try {
      const raw = Array.isArray(getProfileData) ? getProfileData[0] : getProfileData;
      const normalized = normalizeProfileForProgress(raw || {});
      // draft values (unsaved edits) fill any gaps, same as the Personal Profile screen
      const merged = { ...normalized };
      Object.keys(profileDraft || {}).forEach((k) => {
        const v = merged[k];
        if (v === undefined || v === null || (typeof v === "string" && !v.trim()) || (Array.isArray(v) && v.length === 0)) {
          merged[k] = profileDraft[k];
        }
      });

      const hasMembership = Boolean(
        (Array.isArray(doctorMembershipList) && doctorMembershipList.length > 0) ||
        (Array.isArray(memberShip) && memberShip.length > 0) ||
                raw?.professionalMembershipDetails?.[0]?.name
      );

      return calculatePersonalProfilePercentage(merged, {
        specialtyList: doctorSpecialtyList,
        educationList: doctorEducationList,
        hasMembership,
      });
    } catch (e) {
      console.log("Profile percentage error:", e);
      return 0;
    }
  }, [profileData, getProfileData, profileDraft, doctorEducationList, doctorSpecialtyList, doctorMembershipList, memberShip]);

  const clinicProfilePercentage = useMemo(() => {
    const activeClinic = (Array.isArray(clinicList) && clinicList.length > 0)
      ? clinicList[0]
      : (clinicProfileState?.data?.[0] || clinicProfileState?.data || {});

    if (activeClinic && (activeClinic.clinicName || activeClinic.name || activeClinic.clinicType || activeClinic.type)) {
      const typeVal = activeClinic?.clinicType || activeClinic?.type;
      const nameVal = activeClinic?.clinicName || activeClinic?.name;
      const addressVal = typeof activeClinic?.address === 'object' ? activeClinic?.address?.homeAddress || activeClinic?.address?.address : activeClinic?.address || activeClinic?.clinicAddress;
      const contactVal = activeClinic?.contact || activeClinic?.clinicContactNumber;
      const servicesVal = activeClinic?.services || activeClinic?.clinicServices;
      const issuesVal = activeClinic?.issues || activeClinic?.clinicIssues;
      const daysVal = activeClinic?.holidays || activeClinic?.workingDays;
      const avgptVal = activeClinic?.avgpt || activeClinic?.averagePatientsPerDay;

      const isValidStr = (str, placeholder) =>
        Boolean(str && String(str).trim().length > 0 && String(str).trim() !== placeholder);

      const isValidArrOrStr = (val, placeholder) => {
        if (Array.isArray(val)) return val.length > 0;
        return isValidStr(val, placeholder);
      };

      const fields = [
        isValidStr(typeVal, "Select Clinic Type"),
        isValidStr(nameVal, ""),
        isValidStr(addressVal, "Search Clinic Address"),
        isValidStr(contactVal, "Select Clinic Contact Number"),
        isValidArrOrStr(servicesVal, "Select Clinic Services"),
        isValidArrOrStr(issuesVal, "Select Clinic Issues"),
        Boolean(daysVal && String(daysVal).trim().length > 0),
        isValidStr(avgptVal, ""),
      ];

      const filledCount = fields.filter(Boolean).length;
      return Math.round((filledCount / fields.length) * 100);
    }

    return 38;
  }, [profileData, clinicProfileState, clinicList]);

  // Get profile image source using common function with memoization
  const profileImageSource = useMemo(() => {
    return getProfileImageSource(getProfileData);
  }, [getProfileData]);

  const todaysWorkingHoursState = useSelector(
    (store) => store?.workingHours?.todays?.data || store?.todaysWorkingHour || {}
  );

  const formattedWorkingHours = useMemo(() => {
    const parsed = parseWorkingHoursResponse(todaysWorkingHoursState);
    return parsed || "9AM-4:30PM";
  }, [todaysWorkingHoursState]);

  useEffect(() => {
    const initializeData = async () => {
      try {
        let clinicId = await AppStorage.getSelectedClinicId();
        if (!clinicId) {
          try {
            const profileRes = await getApiMethod("/doctor/get-clinic-profile", { showGlobalLoader: false });
            const clinicData = profileRes?.data?.[0] || profileRes?.data || profileRes?.[0];
            const foundId = clinicData?.clinicId || clinicData?._id || clinicData?.id;
            if (foundId) {
              clinicId = String(foundId);
              await AppStorage.setSelectedClinicId(clinicId);
            }
          } catch (e) {}
        }
        const todayStr = moment().format("YYYY-MM-DD");
        dispatch(todaysWorkingHourCallHit({ clinicId: clinicId || "", date: todayStr }));
        dispatch(ProfilePercentage({ showGlobalLoader: false }));
        dispatch(getProfileHit({ showGlobalLoader: false }));
      } catch (error) {
        console.error("Error initializing profile data:", error);
      }
    };

    initializeData();
  }, [dispatch]);

  useEffect(() => {
    if (isFocused) {
      dispatch(ProfilePercentage({ showGlobalLoader: false }));
    }
  }, [isFocused, dispatch]);

  useEffect(() => {
    const fetchAppVersion = async () => {
      const version = await getAppVersion();
      setAppVersion(version);
    };

    fetchAppVersion();
  }, []);

  const handleRequestAgent = async () => {
    try {
      const res = await getPostMethod(
        "/doctor/request-agent",
        {},
        false,
        { showGlobalLoader: true }
      );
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
          res?.message ||
            "Your request for an agent has been submitted successfully. An agent will contact you shortly.",
          "success"
        );
      } else {
        const errorMsg =
          res?.message ||
          res?.data?.message ||
          res?.error ||
          "Failed to submit agent request";
        CustomMessage(errorMsg, "danger");
      }
    } catch (e) {
      console.log("Request agent API error:", e);
      CustomMessage(
        e?.message || "An error occurred while submitting request",
        "danger"
      );
    }
  };

  return (
    <ScreenWrapper statusBarColor={getBackgroundColor()}>
      <View
        style={[styles.container, { backgroundColor: getBackgroundColor() }]}
      >
        <View style={styles.headerContainer}>
          <View style={styles.headerTop}>
            <View style={styles.headerTitleContainer}>
              <Text style={styles.headerTitle}>{t("translation.profile")}</Text>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={() => navigation?.navigate("SettingScreen")}
                accessibilityLabel="Settings"
                accessibilityRole="button"
              >
                <Image source={imagePath.settings} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  navigation?.navigate("TabNavigator", {
                    screen: "Display Profile",
                  })
                }
                style={styles.profileImageContainer}
              >
                <Image
                  source={
                    imageError ? imagePath.demoProfile : profileImageSource
                  }
                  accessibilityLabel="Profile picture"
                  style={styles.profileImage}
                  resizeMode="cover"
                  onError={() => setImageError(true)}
                />
                <View style={styles.profileStatusIndicator} />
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
      <View
        style={[
          styles.contentContainer,
          { backgroundColor: getContentBackgroundColor() },
        ]}
      >
        <View style={styles.scrollContainer}>
          {isLoading && <CustomLoader visible={true} />}
          {isError && (
            <Text style={[styles.errorText, { color: getTextColor() }]}>
              Error loading profile data
            </Text>
          )}

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <ProfileBar
              progress={true}
              text={t("translation.PersonalProfile")}
              onPress={() => {
                navigation?.navigate("PersonalProfile", {
                  progressValue: personalProfilePercentage,
                });
              }}
              progressValue={personalProfilePercentage}
            />
            <ProfileBar
              progress={true}
              text={t("translation.Clinic Profile")}
              onPress={() => {
                navigation?.navigate("ClinicProfile", {
                  progressValue: clinicProfilePercentage,
                });
              }}
              progressValue={clinicProfilePercentage}
            />
            <BankProfileBar
              bstyle={styles.bankProfileBar}
              text={t("translation.Add_Bank_Account")}
              // onPress={handleOpenBottomSheet}
              onPress={() => {
                navigation?.navigate("BankAccounts");
              }}
            />
            <ProfileBar
              text={t("translation.Working_Hours")}
              workingText={true}
              workingValue={formattedWorkingHours}
              onPress={() => {
                navigation?.navigate("WorkingHoursList");
              }}
            />
            <ProfileBar
              text={t("translation.requestAgent")}
              onPress={() => {
                navigation?.navigate("RequestAgent");
              }}
            />
            {/* <ProfileBar
              text={t("translation.Services")}
              onPress={() => {
                navigation?.navigate("ServicesScreen");
              }}
            /> */}
            <ProfileBar
              text={t("translation.Verification")}
              onPress={() => {
                navigation?.navigate("VerificationDoc");
              }}
            />
            {/* <ProfileBar
              text={"Video Call"}
              onPress={() => {
                navigation?.navigate("VideoCall");
              }}
            /> */}
          </ScrollView>
        </View>
        <RBSheet
          ref={userBottomSheetRef}
          closeOnDragDown={true}
          closeOnPressMask={true}
          height={410}
          customStyles={{
            wrapper: styles.bottomSheetWrapper,
            draggableIcon: [
              styles.bottomSheetDraggableIcon,
              { backgroundColor: getTextColor() },
            ],
            container: [
              styles.bottomSheetContainer,
              { backgroundColor: getContentBackgroundColor() },
            ],
          }}
        >
          <View
            style={[
              styles.bottomSheetContent,
              { backgroundColor: getContentBackgroundColor() },
            ]}
          >
            <Text style={[styles.bottomSheetTitle, { color: getTextColor() }]}>
              {t("translation.selectOption")}
            </Text>
            <TouchableOpacity
              onPress={() => {
                navigation?.navigate("AddBankAccount", { bankType: "bank" });
                userBottomSheetRef?.current?.close();
              }}
              style={[styles.optionContainer, styles.bankOption]}
              accessibilityLabel="Proceed with Bank Info"
              accessibilityRole="button"
            >
              <Image source={imagePath.handCard} style={styles.optionIcon} />
              <Text style={[styles.optionText, { color: getTextColor() }]}>
                {t("translation.proceedWithBankInfo")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                navigation?.navigate("AddBankAccount", { bankType: "upi" });
                userBottomSheetRef?.current?.close();
              }}
              style={[styles.optionContainer, styles.upiOption]}
              accessibilityLabel="Proceed Through UPI ID"
              accessibilityRole="button"
            >
              <Image source={imagePath.upi} style={styles.optionIcon} />
              <Text style={[styles.optionText, { color: getTextColor() }]}>
                {t("translation.proceedThroughUPI")}
              </Text>
            </TouchableOpacity>
          </View>
        </RBSheet>
      </View>
    </ScreenWrapper>
  );
};

export default Profile;

const styles = StyleSheet.create({
  container: {},
  headerContainer: {
    justifyContent: "space-between",
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 5,
    height: 64,
  },
  headerTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: textScale(28),
    paddingLeft: 30,
    color: appColors?.white,
    fontWeight: "600",
    lineHeight: textScale(36),
    paddingVertical: 4,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 24,
    gap: 16,
  },
  blurContainer: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    alignItems: "center",
    height: 64,
    marginBottom: 0,
  },
  androidBlurContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderRadius: 0,
  },
  contactInfo: {
    flex: 1,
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
  mailImage: {
    tintColor: "white",
  },
  contentContainer: {
    flex: 1,
  },
  scrollContainer: {
    flex: 1,
    paddingHorizontal: "4%",
    paddingTop: 7,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 100,
  },
  bottomSheetWrapper: {
    backgroundColor: "rgba(0, 0, 0, .8)",
  },
  bottomSheetDraggableIcon: {
    width: 42,
  },
  bottomSheetContainer: {
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
  },
  bottomSheetContent: {
    paddingTop: 20,
    paddingLeft: 25,
    paddingRight: 25,
    flex: 1,
  },
  bottomSheetTitle: {
    fontSize: textScale(25),
    fontWeight: "600",
  },
  optionContainer: {
    borderBottomWidth: 1,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    height: 105,
  },
  bankOption: {
    borderBottomColor: "green",
  },
  upiOption: {
    borderBottomColor: "#007AFF",
  },
  optionIcon: {
    height: 55,
    width: 55,
    marginRight: 20,
    marginLeft: 10,
  },
  optionText: {
    fontSize: textScale(16),
    fontWeight: "500",
  },
  errorText: {
    textAlign: "center",
    marginTop: 20,
    fontSize: textScale(16),
  },
  bankProfileBar: {
    width: 300,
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
});
