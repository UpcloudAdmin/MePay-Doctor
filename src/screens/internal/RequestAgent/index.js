/* @refresh reset */
import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  ActivityIndicator,
  Image,
  RefreshControl,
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
import { getApiMethod, getPostMethod, openSupportEmail } from "../../../utils/commonFunction";
import { AppStorage } from "../../../utils/mmkvStorage";
import { useSelector } from "react-redux";
import { getProfilePhoto } from "../../../utils/profileImageHelper";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { getAppVersion, getAppVersionSync } from "../../../utils/appVersionHelper";
import { getTimeBasedHeaderColor } from "../../../utils/timeColorHelper";
import { resolveClinicId } from "../../../utils/clinicHelper";

// Fallback list, used only if /general/dropdown fails or returns nothing.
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

const PAGE_LIMIT = 10;
const DEFAULT_STATUS = "Req. in succession to assign an agent.";
const OPEN_REQUEST_MSG =
  "A revisit request is already open for this clinic. Please wait for it to be completed.";
const CLOSED_STATUS_REGEX = /complet|closed|resolv|reject|cancel|done|finish/i;

// A request is "open" until the backend marks it completed / closed / rejected / cancelled.
const isOpenRequest = (r) => !!r && !CLOSED_STATUS_REGEX.test(String(r.rawStatus || r.status || ""));

// ---------- response helpers (backend shapes vary across endpoints) ----------
const isApiSuccess = (res) => {
  if (!res || res instanceof Error || res?.isAxiosError) return false;
  const code = Number(res?.statusCode ?? res?.code);
  if (Number.isFinite(code) && code >= 400) return false;
  if (res?.success === false || res?.status === "error" || res?.status === "fail") return false;
  return (
    res?.status === "success" ||
    res?.success === true ||
    code === 200 ||
    code === 201 ||
    res?.status === 200 ||
    res?.status === 201
  );
};

const getErrorMessage = (res, fallback) => {
  const msg = res?.message || res?.data?.message || res?.error;
  if (Array.isArray(msg)) return msg.join(", ");
  return typeof msg === "string" && msg.trim() ? msg : fallback;
};

const getItemName = (item) => {
  if (item == null) return "";
  if (typeof item === "string") return item;
  return String(
    item?.name || item?.title || item?.label || item?.value || item?.issue || ""
  );
};

const extractDropdown = (res) => {
  const list =
    res?.data?.dropdownData ||
    res?.dropdownData ||
    res?.data?.options ||
    res?.data?.list ||
    (Array.isArray(res?.data) ? res.data : null) ||
    (Array.isArray(res) ? res : []);
  return Array.isArray(list) ? list.map(getItemName).filter(Boolean) : [];
};

const extractList = (res) => {
  const d = res?.data;
  const list =
    (Array.isArray(d) && d) ||
    d?.requests ||
    d?.list ||
    d?.items ||
    d?.docs ||
    d?.data ||
    res?.requests ||
    [];
  const pagination = d?.pagination || res?.pagination || d?.meta || {};
  const total = Number(pagination?.total ?? d?.total ?? res?.total);
  const totalPages = Number(pagination?.totalPages ?? pagination?.pages ?? d?.totalPages);
  return {
    list: Array.isArray(list) ? list : [],
    total: Number.isFinite(total) ? total : null,
    totalPages: Number.isFinite(totalPages) ? totalPages : null,
  };
};

const getRequestId = (r) => r?._id || r?.id || r?.requestId;

const normalizeRequest = (r) => {
  if (!r || typeof r !== "object") return null;
  const issues = Array.isArray(r?.issues) ? r.issues.map(getItemName).filter(Boolean) : [];
  const agent = r?.assignedAgent || r?.agent || r?.salesAgent || null;
  const clinic = r?.clinic || r?.clinicId;
  return {
    id: getRequestId(r),
    clinicId:
      typeof clinic === "object" && clinic !== null
        ? String(clinic?._id || clinic?.id || clinic?.clinicId || "")
        : clinic
        ? String(clinic)
        : "",
    rawStatus: typeof r?.status === "string" ? r.status : "",
    issues,
    status: r?.statusLabel || r?.statusText || r?.status || DEFAULT_STATUS,
    clinicName: r?.clinic?.name || r?.clinic?.clinicName || r?.clinicName || "",
    agentName:
      typeof agent === "string"
        ? agent
        : agent?.name || agent?.fullName || [agent?.firstName, agent?.lastName].filter(Boolean).join(" "),
    agentPhone: typeof agent === "object" ? agent?.phone || agent?.mobile || agent?.phoneNumber : "",
    remarks: r?.remarks || r?.note || r?.adminNote || "",
    createdAt: r?.createdAt || r?.submittedAt || null,
  };
};

const formatDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const RequestAgent = ({ navigation, route }) => {
  const preselectIssue = route?.params?.preselectIssue;
  const { t } = useLocalization();
  const { colorScheme, headerColor } = useAppCommonDataProvider();
  const isDark = colorScheme === "dark" || colorScheme === "justDark";

  // i18next returns the key itself when a translation is missing, so `t(key) || fallback`
  // never falls back. This helper does.
  const tr = useCallback(
    (key, fallback) => {
      const fullKey = `translation.${key}`;
      const value = t(fullKey);
      return value && value !== fullKey && value !== key ? value : fallback;
    },
    [t]
  );
  const translateIssue = useCallback(
    (issue) => (ISSUE_KEYS[issue] ? tr(ISSUE_KEYS[issue], issue) : issue),
    [tr]
  );

  const profileState = useSelector((store) => store?.profile?.profile || store?.getProfile || {});
  const profileData = profileState?.data;

  const profileImageSource = useMemo(() => {
    const photo = getProfilePhoto(profileData);
    if (photo && typeof photo === "string" && photo.trim() !== "") {
      return { uri: photo };
    }
    return imagePath.demoProfile;
  }, [profileData]);

  const [page, setPage] = useState(0); // 0: Form, 1: Requests list / status
  const [selectedIssues, setSelectedIssues] = useState([]);
  const [issueOptions, setIssueOptions] = useState(ISSUE_OPTIONS);
  const [otherText, setOtherText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [appVersion, setAppVersion] = useState(() => getAppVersionSync());

  // list state
  const [requests, setRequests] = useState([]);
  const [listPage, setListPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [clinicId, setClinicId] = useState(null);
  // Set when the backend rejects a submit because a request is already open.
  const [serverBlockMsg, setServerBlockMsg] = useState("");

  // Open request for the current clinic (requests without a clinicId are treated as matching).
  const openRequestMsg = useMemo(() => {
    if (serverBlockMsg) return serverBlockMsg;
    const hasOpen = requests.some(
      (r) => isOpenRequest(r) && (!r.clinicId || !clinicId || r.clinicId === String(clinicId))
    );
    return hasOpen ? OPEN_REQUEST_MSG : "";
  }, [requests, clinicId, serverBlockMsg]);

  const showOpenRequestError = () => CustomMessage(openRequestMsg, "danger");

  // detail state
  const [expandedId, setExpandedId] = useState(null);
  const [detailLoadingId, setDetailLoadingId] = useState(null);

  const fetchIssueOptions = async () => {
    try {
      const res = await getPostMethod(
        "/general/dropdown",
        { dropdownCode: "revisitRequestIssues" },
        false,
        { showGlobalLoader: false }
      );
      const parsed = extractDropdown(res);
      if (parsed.length > 0) setIssueOptions(parsed);
    } catch (e) {
      console.log("Error fetching revisit issues dropdown:", e);
    }
  };

  // Returns the number of requests loaded on this page (or -1 on failure).
  const fetchRequests = async (pageNo = 1) => {
    try {
      const res = await getApiMethod(
        `/doctor/request-revisit-list?page=${pageNo}&limit=${PAGE_LIMIT}`,
        { showGlobalLoader: false }
      );
      if (!isApiSuccess(res) && !Array.isArray(res?.data) && !res?.data?.requests) {
        return -1;
      }
      const { list, total, totalPages } = extractList(res);
      const normalized = list.map(normalizeRequest).filter(Boolean);

      setRequests((prev) => {
        if (pageNo === 1) return normalized;
        const seen = new Set(prev.map((r) => r.id));
        return [...prev, ...normalized.filter((r) => !seen.has(r.id))];
      });
      setListPage(pageNo);

      if (totalPages != null) setHasMore(pageNo < totalPages);
      else if (total != null) setHasMore(pageNo * PAGE_LIMIT < total);
      else setHasMore(normalized.length === PAGE_LIMIT);

      return normalized.length;
    } catch (e) {
      console.log("Error fetching revisit request list:", e);
      return -1;
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      fetchAppVersion();
      const [, count, cid] = await Promise.all([
        fetchIssueOptions(),
        fetchRequests(1),
        resolveClinicId(),
      ]);
      if (!mounted) return;
      setClinicId(cid);
      if (preselectIssue) {
        // Opened from a specific flow (e.g. "Request to remove Miss Fee"): go to the form.
        setPage(0);
      } else if (count > 0) {
        setPage(1);
      }
      setInitialLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const fetchAppVersion = async () => {
    try {
      const version = await getAppVersion();
      if (version) setAppVersion(version);
    } catch (e) {
      console.log("Error getting app version:", e);
    }
  };

  // Pre-select the issue passed via navigation once options + open-request state are known.
  useEffect(() => {
    if (initialLoading || !preselectIssue) return;
    if (openRequestMsg) {
      showOpenRequestError();
      return;
    }
    const match = issueOptions.find(
      (o) => o.trim().toLowerCase() === String(preselectIssue).trim().toLowerCase()
    );
    if (match) setSelectedIssues((prev) => (prev.includes(match) ? prev : [...prev, match]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLoading, preselectIssue]);

  const handleToggleIssue = (issue) => {
    // Block new selections right away if a request is already open for this clinic.
    if (openRequestMsg && !selectedIssues.includes(issue)) {
      showOpenRequestError();
      return;
    }
    setSelectedIssues((prev) =>
      prev.includes(issue) ? prev.filter((item) => item !== issue) : [...prev, issue]
    );
  };

  const canSubmit = selectedIssues.length > 0 || otherText.trim().length > 0;

  const handleSubmitRequest = async () => {
    if (!canSubmit || isSubmitting) return;
    if (openRequestMsg) {
      showOpenRequestError();
      return;
    }

    setIsSubmitting(true);
    try {
      const cid = clinicId || (await resolveClinicId());
      if (cid && cid !== clinicId) setClinicId(cid);
      if (!cid) {
        CustomMessage("No clinic found. Please add a clinic first.", "danger");
        return;
      }

      const issues = [...selectedIssues];
      const other = otherText.trim();
      if (other) issues.push(other);

      const res = await getPostMethod(
        "/doctor/request-revisit",
        { clinicId: cid, issues },
        false,
        { showGlobalLoader: false }
      );

      if (!isApiSuccess(res)) {
        const errMsg = getErrorMessage(res, "Failed to submit request. Please try again.");
        if (/already open|already exist|pending request|already.*request/i.test(errMsg)) {
          // Remember it so further selections are blocked immediately, and clear the form.
          setServerBlockMsg(errMsg);
          setSelectedIssues([]);
          setOtherText("");
          fetchRequests(1);
        }
        CustomMessage(errMsg, "danger");
        return;
      }

      CustomMessage(getErrorMessage(res, "Request submitted successfully!"), "success");
      setSelectedIssues([]);
      setOtherText("");
      setExpandedId(null);

      const count = await fetchRequests(1);
      if (count <= 0) {
        // List API didn't return it yet — show what was just created so the user sees confirmation.
        const created = normalizeRequest(res?.data) || {
          id: `local-${Date.now()}`,
          issues,
          status: DEFAULT_STATUS,
          createdAt: new Date().toISOString(),
        };
        setRequests([{ ...created, issues: created.issues?.length ? created.issues : issues }]);
      }
      setPage(1);
    } catch (e) {
      console.log("Request revisit API exception:", e);
      CustomMessage(e?.message || "Failed to submit request. Please try again.", "danger");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleDetail = async (item) => {
    if (!item?.id || String(item.id).startsWith("local-")) return;
    if (expandedId === item.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(item.id);
    setDetailLoadingId(item.id);
    try {
      const res = await getApiMethod(`/doctor/request-revisit/${item.id}`, {
        showGlobalLoader: false,
      });
      const raw = res?.data?.request || res?.data;
      const detail = isApiSuccess(res) || raw ? normalizeRequest(raw) : null;
      if (detail) {
        setRequests((prev) =>
          prev.map((r) => (r.id === item.id ? { ...r, ...detail, id: r.id } : r))
        );
      }
    } catch (e) {
      console.log("Error fetching revisit request detail:", e);
    } finally {
      setDetailLoadingId(null);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setServerBlockMsg("");
    await fetchRequests(1);
    setRefreshing(false);
  };

  const handleLoadMore = async () => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    await fetchRequests(listPage + 1);
    setLoadingMore(false);
  };

  const handleStatusScroll = ({ nativeEvent }) => {
    const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
    if (layoutMeasurement.height + contentOffset.y >= contentSize.height - 60) {
      handleLoadMore();
    }
  };

  const handleMakeAnotherRequest = () => {
    setSelectedIssues([]);
    setOtherText("");
    setExpandedId(null);
    setPage(0);
  };

  const textColor = isDark ? appColors?.white : appColors?.black;
  const bgColor = isDark ? appColors?.black : appColors?.white;
  const effectiveHeaderColor = headerColor || getTimeBasedHeaderColor() || "#7C5B3E";

  const renderRequestCard = (item) => {
    const isExpanded = expandedId === item.id;
    const issuesSummary = item.issues.length
      ? item.issues.map(translateIssue).join(" - ")
      : tr("generalIssue", "General issue");
    const created = formatDate(item.createdAt);

    return (
      <TouchableOpacity
        key={item.id}
        activeOpacity={0.8}
        onPress={() => handleToggleDetail(item)}
        style={styles.statusCard}
      >
        <View style={styles.cardTitleRow}>
          <Text style={styles.cardTitle}>{tr("requested", "Requested")}</Text>
          {!!created && <Text style={styles.cardDate}>{created}</Text>}
        </View>
        <Text style={styles.cardStatusText}>
          {tr("status", "Status")} : {item.status}
        </Text>

        <View style={styles.cardDivider} />

        <Text style={styles.cardIssuesSummary}>{issuesSummary}</Text>

        {isExpanded && (
          <View style={styles.detailBox}>
            {detailLoadingId === item.id ? (
              <ActivityIndicator size="small" color="#2563EB" />
            ) : (
              <>
                {!!item.clinicName && (
                  <Text style={styles.detailText}>Clinic : {item.clinicName}</Text>
                )}
                <Text style={styles.detailText}>
                  Agent : {item.agentName || "Not assigned yet"}
                </Text>
                {!!item.agentPhone && (
                  <Text style={styles.detailText}>Agent phone : {item.agentPhone}</Text>
                )}
                {!!item.remarks && (
                  <Text style={styles.detailText}>Remarks : {item.remarks}</Text>
                )}
              </>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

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
              <Text style={styles.statusHeaderTitle}>{tr("requestAgent", "Request Agent")}</Text>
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
              <Text style={styles.contactUsText}>{tr("contactUs", "Contact us")}</Text>
              <Text style={styles.versionText}>{appVersion}</Text>
            </View>
            <View style={styles.mailIconContainer}>
              <Image source={imagePath.mail} style={styles.mailIcon} />
            </View>
          </TouchableOpacity>
        </View>

        {initialLoading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={appColors?.green || "#10B981"} />
          </View>
        ) : page === 0 ? (
          // PAGE 0: FORM SCREEN
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.formScrollContent}
          >
            {!!openRequestMsg && (
              <View style={styles.openBanner}>
                <Text style={styles.openBannerText}>{openRequestMsg}</Text>
              </View>
            )}

            <Text style={[styles.subLabel, { color: isDark ? "#A0A0A0" : "#666666" }]}>
              {tr("selectIssue", "Select issue")}
            </Text>

            {/* List of Issues */}
            <View style={styles.optionsList}>
              {issueOptions.map((issue) => {
                const isSelected = selectedIssues.includes(issue);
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
                          color: isSelected ? (appColors?.green || "#10B981") : textColor,
                          fontWeight: isSelected ? "600" : "400",
                        },
                      ]}
                    >
                      {translateIssue(issue)}
                    </Text>

                    <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                      {isSelected && <Image source={imagePath.tick} style={styles.tickIcon} />}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Other Input Box */}
            <View style={styles.otherContainer}>
              <Text style={[styles.otherLabel, { color: isDark ? "#CCCCCC" : "#333333" }]}>
                {tr("other", "Other")}
              </Text>
              <TouchableOpacity
                activeOpacity={1}
                disabled={!openRequestMsg}
                onPress={showOpenRequestError}
              >
              <TextInput
                pointerEvents={openRequestMsg ? "none" : "auto"}
                editable={!openRequestMsg}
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
                maxLength={500}
                value={otherText}
                onChangeText={setOtherText}
                placeholder=""
                placeholderTextColor="#9CA3AF"
              />
              </TouchableOpacity>
            </View>

            {/* Request Agent Submit Button */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleSubmitRequest}
              disabled={!canSubmit || isSubmitting}
              style={[styles.submitBtn, !canSubmit && styles.submitBtnDisabled]}
            >
              <View style={styles.circleIconWrapper}>
                <Image source={imagePath.chevron} style={styles.chevronIcon} />
              </View>
              <Text style={styles.submitBtnText}>{tr("requestAgent", "Request Agent")}</Text>
            </TouchableOpacity>

            {requests.length > 0 && (
              <TouchableOpacity onPress={() => setPage(1)} style={styles.viewRequestsBtn}>
                <Text style={styles.viewRequestsText}>
                  {tr("viewMyRequests", "View my requests")} ({requests.length}
                  {hasMore ? "+" : ""})
                </Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        ) : (
          // PAGE 1: REQUESTS / STATUS SCREEN
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.statusScrollContent}
            onScroll={handleStatusScroll}
            scrollEventThrottle={200}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
          >
            {/* Make Another Request Button */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleMakeAnotherRequest}
              style={styles.makeAnotherBtn}
            >
              <Image source={imagePath.add} style={styles.addIcon} />
              <Text style={styles.makeAnotherBtnText}>
                {tr("makeAnotherRequest", "Make another request")}
              </Text>
            </TouchableOpacity>

            {requests.map(renderRequestCard)}

            {loadingMore && (
              <ActivityIndicator style={{ marginVertical: 16 }} size="small" color="#2563EB" />
            )}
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
    paddingBottom: 40,
  },
  statusCard: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#93C5FD",
    borderRadius: 8,
    padding: 18,
    marginBottom: 16,
  },
  cardTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardDate: {
    fontSize: textScale(11),
    color: "#64748B",
    marginBottom: 6,
  },
  detailBox: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#CBD5E1",
  },
  detailText: {
    fontSize: textScale(13),
    color: "#334155",
    marginBottom: 4,
  },
  openBanner: {
    backgroundColor: "#FEF3C7",
    borderColor: "#F59E0B",
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
  },
  openBannerText: {
    color: "#92400E",
    fontSize: textScale(13),
    fontWeight: "500",
  },
  centerBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  viewRequestsBtn: {
    alignSelf: "center",
    marginTop: 18,
    padding: 8,
  },
  viewRequestsText: {
    color: "#2563EB",
    fontSize: textScale(14),
    fontWeight: "600",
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
    marginBottom: 20,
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
