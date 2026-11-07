/* @refresh reset */
import React, { useEffect, useState, useMemo } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { imagePath } from "../../../utils/imagePath";
import { appColors } from "../../../utils/appColors";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { textScale } from "../../../utils/responsiveStyle";
import CustomLoader from "../../../components/customLoader";
import CustomMessage from "../../../utils/CustomMessage";
import { getPostMethod, openSupportEmail } from "../../../utils/commonFunction";
import { AppStorage } from "../../../utils/mmkvStorage";
import { useDispatch, useSelector } from "react-redux";
import { getProfilePhoto } from "../../../utils/profileImageHelper";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { getAppVersion, getAppVersionSync } from "../../../utils/appVersionHelper";
import { getTimeBasedHeaderColor } from "../../../utils/timeColorHelper";
import { getSalesAgentStageZeroHit } from "../../../features/profile";

const ISSUE_OPTIONS = [
  "General issue",
  "Technical issue",
  "Non - Technical issue",
  "Added Extra QR",
  "Stop service",
  "Second clinic activation",
  "Request to reapply",
  "Request to eliminate miss fee",
  "Enquire about ban",
];

const ISSUE_KEYS = {
  "General issue": "generalIssue",
  "Technical issue": "technicalIssue",
  "Non - Technical issue": "nonTechnicalIssue",
  "Added Extra QR": "addedExtraQR",
  "Stop service": "stopService",
  "Second clinic activation": "secondClinicActivation",
  "Request to reapply": "requestToReapply",
  "Request to eliminate miss fee": "requestToEliminateMissFee",
  "Enquire about ban": "enquireAboutBan",
};

const RequestAgent = ({ navigation }) => {
  const dispatch = useDispatch();
  const { t } = useLocalization();
  const { colorScheme, headerColor } = useAppCommonDataProvider();
  const isDark = colorScheme === "dark" || colorScheme === "justDark";

  const profileState = useSelector((store) => store?.profile?.profile || store?.getProfile || {});
  const profileData = profileState?.data;
  const salesAgentStageZeroState = useSelector(
    (store) => store?.profile?.salesAgentStageZero || {}
  );

  const profileImageSource = useMemo(() => {
    const photo = getProfilePhoto(profileData);
    if (photo && typeof photo === "string" && photo.trim() !== "") {
      return { uri: photo };
    }
    return imagePath.demoProfile;
  }, [profileData]);

  const [page, setPage] = useState(0); // 0: Form, 1: Requested Status
  const [selectedIssues, setSelectedIssues] = useState([]);
  const [issueOptions, setIssueOptions] = useState(ISSUE_OPTIONS);
  const [otherText, setOtherText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestedData, setRequestedData] = useState(null);
  const [appVersion, setAppVersion] = useState(() => getAppVersionSync());

  useEffect(() => {
    loadSavedRequest();
    fetchAppVersion();
    dispatch(getSalesAgentStageZeroHit());
  }, []);

  // Update dynamic issues or existing request status from sales-agent/stage-zero API
  useEffect(() => {
    const stageZeroData = salesAgentStageZeroState?.data;
    if (!stageZeroData) return;

    // 1. Extract dynamic issues / options if returned by API
    const rawOptions =
      stageZeroData?.issues ||
      stageZeroData?.options ||
      stageZeroData?.dropdownData ||
      stageZeroData?.stageZero?.issues ||
      stageZeroData?.stage_zero?.issues ||
      (Array.isArray(stageZeroData) ? stageZeroData : null);

    if (Array.isArray(rawOptions) && rawOptions.length > 0) {
      const parsed = rawOptions
        .map((item) => {
          if (typeof item === "string") return item;
          return item?.title || item?.name || item?.label || item?.issue || String(item);
        })
        .filter(Boolean);

      if (parsed.length > 0) {
        setIssueOptions(parsed);
      }
    }

    // 2. Check if an active request or stage exists
    const activeStatus =
      stageZeroData?.status ||
      stageZeroData?.stageStatus ||
      stageZeroData?.stageZero?.status ||
      stageZeroData?.requestStatus;

    const hasActiveRequest =
      Boolean(activeStatus) ||
      stageZeroData?.isRequested === true ||
      stageZeroData?.stageZero?.isRequested === true ||
      (Array.isArray(stageZeroData?.requestedIssues) && stageZeroData.requestedIssues.length > 0);

    if (hasActiveRequest) {
      const activeObj = {
        issues: stageZeroData?.requestedIssues || stageZeroData?.issues || [],
        note: stageZeroData?.note || stageZeroData?.notes || "",
        status: activeStatus || "Req. in succession to assign an agent.",
        assignedAgent: stageZeroData?.assignedAgent || stageZeroData?.agent || null,
        submittedAt: stageZeroData?.submittedAt || stageZeroData?.createdAt || new Date().toISOString(),
      };
      setRequestedData(activeObj);
      setPage(1);
      AppStorage.setRequestAgentData(activeObj);
    }
  }, [salesAgentStageZeroState?.data]);

  const fetchAppVersion = async () => {
    try {
      const version = await getAppVersion();
      if (version) {
        setAppVersion(version);
      }
    } catch (e) {
      console.log("Error getting app version:", e);
    }
  };

  const loadSavedRequest = async () => {
    try {
      const saved = await AppStorage.getRequestAgentData();
      if (saved && Array.isArray(saved.issues) && saved.issues.length > 0) {
        setRequestedData(saved);
        setPage(1);
      }
    } catch (error) {
      console.log("Error loading saved agent request:", error);
    }
  };

  const handleToggleIssue = (issue) => {
    if (selectedIssues.includes(issue)) {
      setSelectedIssues(selectedIssues.filter((item) => item !== issue));
    } else {
      setSelectedIssues([...selectedIssues, issue]);
    }
  };

  const handleSubmitRequest = async () => {
    if (selectedIssues.length === 0 && !otherText.trim()) return;

    setIsSubmitting(true);
    const payload = {
      issues: selectedIssues,
      note: otherText,
      status: "Req. in succession to assign an agent.",
      stage: "stage-zero",
    };

    const isApiSuccess = (res) => {
      if (!res) return false;
      if (res instanceof Error || res?.isAxiosError) return false;
      if (
        res?.statusCode === 400 ||
        res?.statusCode === 401 ||
        res?.statusCode === 404 ||
        res?.statusCode === 500
      ) {
        return false;
      }
      return (
        res?.status === "success" ||
        res?.statusCode === 200 ||
        res?.status === 200 ||
        res?.success === true
      );
    };

    let isSuccess = false;
    let successMsg = "Request submitted successfully!";
    let lastErrorMsg = "";

    try {
      // 1. Try /sales-agent/stage-zero
      let res = await getPostMethod(
        "/sales-agent/stage-zero",
        payload,
        false,
        { showGlobalLoader: false }
      );

      if (isApiSuccess(res)) {
        isSuccess = true;
        successMsg = res?.message || res?.data?.message || successMsg;
      } else {
        lastErrorMsg = res?.message || res?.data?.message || res?.error || "";
        console.log("POST /sales-agent/stage-zero not successful, trying /doctor/sales-agent/stage-zero...");

        // 2. Try /doctor/sales-agent/stage-zero
        res = await getPostMethod(
          "/doctor/sales-agent/stage-zero",
          payload,
          false,
          { showGlobalLoader: false }
        );

        if (isApiSuccess(res)) {
          isSuccess = true;
          successMsg = res?.message || res?.data?.message || successMsg;
        } else {
          lastErrorMsg = res?.message || res?.data?.message || res?.error || lastErrorMsg;
          console.log("POST /doctor/sales-agent/stage-zero not successful, trying /doctor/request-agent...");

          // 3. Try /doctor/request-agent
          res = await getPostMethod(
            "/doctor/request-agent",
            payload,
            false,
            { showGlobalLoader: false }
          );

          if (isApiSuccess(res)) {
            isSuccess = true;
            successMsg = res?.message || res?.data?.message || successMsg;
          } else {
            lastErrorMsg = res?.message || res?.data?.message || res?.error || lastErrorMsg;
          }
        }
      }
    } catch (e) {
      console.log("Request agent API exception:", e);
      lastErrorMsg = e?.message || lastErrorMsg;
    } finally {
      setIsSubmitting(false);
    }

    if (isSuccess) {
      CustomMessage(successMsg, "success");
      const savedObj = {
        issues: selectedIssues,
        note: otherText,
        status: "Req. in succession to assign an agent.",
        stage: "stage-zero",
        submittedAt: new Date().toISOString(),
      };

      await AppStorage.setRequestAgentData(savedObj);
      setRequestedData(savedObj);
      setPage(1);
      dispatch(getSalesAgentStageZeroHit());
    } else {
      const errMsg = lastErrorMsg || "Failed to submit request. Please try again.";
      CustomMessage(errMsg, "danger");
    }
  };

  const handleMakeAnotherRequest = async () => {
    await AppStorage.setRequestAgentData(null);
    setRequestedData(null);
    setSelectedIssues([]);
    setOtherText("");
    setPage(0);
  };

  const formattedIssuesSummary = useMemo(() => {
    if (!requestedData?.issues || !Array.isArray(requestedData.issues)) {
      return "";
    }
    return requestedData.issues
      .map((iss) => t(`translation.${ISSUE_KEYS[iss] || iss}`) || iss)
      .join(" - ");
  }, [requestedData, t]);

  const textColor = isDark ? appColors?.white : appColors?.black;
  const bgColor = isDark ? appColors?.black : appColors?.white;
  const effectiveHeaderColor = headerColor || getTimeBasedHeaderColor() || "#7C5B3E";

  return (
    <ScreenWrapper statusBarColor={effectiveHeaderColor}>
      <CustomLoader visible={isSubmitting} />

      <View style={[styles.container, { backgroundColor: bgColor }]}>
        {/* Top Banner Header (Consistent on all pages) */}
        <View style={{ backgroundColor: effectiveHeaderColor }}>
          <View style={styles.statusHeaderTop}>
            <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backBtn}>
              <Image
                source={imagePath.back}
                style={[styles.backIcon, { tintColor: "#FFFFFF" }]}
              />
              <Text style={styles.statusHeaderTitle}>{t("translation.requestAgent") || "Request Agent"}</Text>
            </TouchableOpacity>

            <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
              <TouchableOpacity onPress={() => navigation?.navigate("SettingScreen")}>
                <Image source={imagePath.settings} style={{ tintColor: "#FFFFFF", width: 22, height: 22 }} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => navigation?.navigate("TabNavigator", { screen: "Display Profile" })}
                style={styles.avatarContainer}
              >
                <Image source={profileImageSource} style={styles.avatarImage} />
                <View style={styles.statusDot} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Sub-header Band */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => openSupportEmail()}
            style={styles.statusSubHeader}
          >
            <View>
              <Text style={styles.contactUsText}>{t("translation.contactUs") || "Contact us"}</Text>
              <Text style={styles.versionText}>{appVersion}</Text>
            </View>
            <View style={styles.mailIconContainer}>
              <Image source={imagePath.mail} style={styles.mailIcon} />
            </View>
          </TouchableOpacity>
        </View>

        {page === 0 ? (
          // PAGE 0: FORM SCREEN
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.formScrollContent}
          >
            <Text style={[styles.subLabel, { color: isDark ? "#A0A0A0" : "#666666" }]}>
              {t("translation.selectIssue") || "Select issue"}
            </Text>

            {/* List of Issues */}
            <View style={styles.optionsList}>
              {issueOptions.map((issue) => {
                const isSelected = selectedIssues.includes(issue);
                const issueTranslationKey = ISSUE_KEYS[issue];
                const displayedText = issueTranslationKey
                  ? (t(`translation.${issueTranslationKey}`) || issue)
                  : issue;

                return (
                  <TouchableOpacity
                    key={issue}
                    activeOpacity={0.7}
                    onPress={() => handleToggleIssue(issue)}
                    style={styles.issueRow}
                  >
                    <Text
                      style={[
                        styles.issueText,
                        {
                          color: isSelected
                            ? (appColors?.green || "#10B981")
                            : textColor,
                          fontWeight: isSelected ? "600" : "400",
                        },
                      ]}
                    >
                      {displayedText}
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
            </View>

            {/* Other Input Box */}
            <View style={styles.otherContainer}>
              <Text style={[styles.otherLabel, { color: isDark ? "#CCCCCC" : "#333333" }]}>
                {t("translation.other") || "Other"}
              </Text>
              <TextInput
                style={[
                  styles.otherInput,
                  {
                    color: textColor,
                    borderColor: isDark ? appColors?.loaderColor : "#D1D5DB",
                    backgroundColor: isDark ? "#1C1C1E" : "#FFFFFF",
                  },
                ]}
                multiline
                numberOfLines={3}
                value={otherText}
                onChangeText={setOtherText}
                placeholder=""
                placeholderTextColor="#9CA3AF"
              />
            </View>

            {/* Request Agent Submit Button */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleSubmitRequest}
              disabled={selectedIssues.length === 0 && !otherText.trim()}
              style={[
                styles.submitBtn,
                (selectedIssues.length === 0 && !otherText.trim()) && styles.submitBtnDisabled,
              ]}
            >
              <View style={styles.circleIconWrapper}>
                <Image
                  source={imagePath.chevron}
                  style={styles.chevronIcon}
                />
              </View>
              <Text style={styles.submitBtnText}>
                {t("translation.requestAgent") || "Request Agent"}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        ) : (
          // PAGE 1: STATUS SCREEN
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.statusScrollContent}>
            {/* Status Card */}
            <View style={styles.statusCard}>
              <Text style={styles.cardTitle}>{t("translation.requested") || "Requested"}</Text>
              <Text style={styles.cardStatusText}>
                {t("translation.status") || "Status"} : {t("translation.statusReqSuccession") || requestedData?.status || "Req. in succession to assign an agent."}
              </Text>

              <View style={styles.cardDivider} />

              <Text style={styles.cardIssuesSummary}>
                {formattedIssuesSummary || (t("translation.generalIssue") || "General issue")}
              </Text>
            </View>

            {/* Make Another Request Button */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleMakeAnotherRequest}
              style={styles.makeAnotherBtn}
            >
              <Image source={imagePath.add} style={styles.addIcon} />
              <Text style={styles.makeAnotherBtnText}>{t("translation.makeAnotherRequest") || "Make another request"}</Text>
            </TouchableOpacity>
          </ScrollView>
        )}
      </View>
    </ScreenWrapper>
  );
};

export default RequestAgent;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
  },
  backIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
    marginRight: 6,
  },
  headerTitle: {
    fontSize: textScale(24),
    lineHeight: textScale(34),
    paddingVertical: 4,
  },
  formScrollContent: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 40,
  },
  subLabel: {
    fontSize: textScale(15),
    fontWeight: "400",
    marginBottom: 16,
  },
  optionsList: {
    marginBottom: 20,
  },
  issueRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 0.8,
    borderBottomColor: "#E5E7EB",
  },
  issueText: {
    fontSize: textScale(15),
    width: "82%",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: "#9CA3AF",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  checkboxSelected: {
    backgroundColor: appColors?.green || "#10B981",
    borderColor: appColors?.green || "#10B981",
  },
  tickIcon: {
    width: 14,
    height: 14,
    tintColor: "#FFFFFF",
  },
  otherContainer: {
    marginTop: 10,
    marginBottom: 25,
  },
  otherLabel: {
    fontSize: textScale(15),
    fontWeight: "500",
    marginBottom: 8,
  },
  otherInput: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    height: 75,
    textAlignVertical: "top",
    fontSize: textScale(14),
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: appColors?.green || "#10B981",
    borderRadius: 30,
    height: 52,
    marginHorizontal: 10,
    marginTop: 10,
    shadowColor: appColors?.green || "#10B981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  submitBtnDisabled: {
    backgroundColor: appColors?.lightGreen || "#CBFFE0",
    opacity: 0.7,
    shadowOpacity: 0,
    elevation: 0,
  },
  circleIconWrapper: {
    position: "absolute",
    left: 8,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  chevronIcon: {
    width: 18,
    height: 18,
    tintColor: appColors?.green || "#10B981",
  },
  submitBtnText: {
    color: "#FFFFFF",
    fontSize: textScale(16),
    fontWeight: "700",
  },

  // PAGE 1 STYLES
  statusHeaderTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
    height: 64,
  },
  statusHeaderTitle: {
    color: "#FFFFFF",
    fontSize: textScale(22),
    fontWeight: "700",
    marginLeft: 6,
    lineHeight: textScale(32),
    paddingVertical: 4,
  },
  avatarContainer: {
    position: "relative",
  },
  avatarImage: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  statusDot: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#22C55E",
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  statusSubHeader: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    height: 56,
    paddingHorizontal: 24,
  },
  contactUsText: {
    color: "#FFFFFF",
    fontSize: textScale(15),
    fontWeight: "600",
  },
  versionText: {
    color: "rgba(255, 255, 255, 0.85)",
    fontSize: textScale(11),
    fontWeight: "400",
    marginTop: 2,
  },
  mailIconContainer: {
    width: 38,
    height: 38,
    justifyContent: "center",
    alignItems: "center",
  },
  mailIcon: {
    width: 30,
    height: 30,
    resizeMode: "contain",
    tintColor: "#FFFFFF",
  },
  statusScrollContent: {
    paddingTop: 24,
    paddingHorizontal: 20,
  },
  statusCard: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#93C5FD",
    borderRadius: 8,
    padding: 18,
    marginBottom: 30,
  },
  cardTitle: {
    fontSize: textScale(16),
    fontWeight: "700",
    color: "#1E293B",
    marginBottom: 6,
  },
  cardStatusText: {
    fontSize: textScale(14),
    color: "#475569",
    marginBottom: 12,
  },
  cardDivider: {
    borderBottomWidth: 1,
    borderBottomColor: "#CBD5E1",
    marginBottom: 12,
  },
  cardIssuesSummary: {
    fontSize: textScale(14),
    fontWeight: "600",
    color: "#2563EB",
  },
  makeAnotherBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#007AFF",
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 8,
    alignSelf: "center",
  },
  addIcon: {
    width: 18,
    height: 18,
    tintColor: "#FFFFFF",
    marginRight: 8,
  },
  makeAnotherBtnText: {
    color: "#FFFFFF",
    fontSize: textScale(15),
    fontWeight: "600",
  },
});
