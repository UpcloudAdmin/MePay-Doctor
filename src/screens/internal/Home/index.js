import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import React from "react";
import DatePicker from "react-native-date-picker";
import { format, isToday } from "date-fns";
import Modal from "react-native-modal";
import { useNavigation, useIsFocused } from "@react-navigation/native";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { textScale } from "../../../utils/responsiveStyle";
import { imagePath } from "../../../utils/imagePath";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { appColors } from "../../../utils/appColors";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { useState, useEffect } from "react";
import { AppStorage } from "../../../utils/mmkvStorage";
import { getApiMethod } from "../../../utils/commonFunction";
import { resolveClinicId } from "../../../utils/clinicHelper";

// API: GET /dashboard/today?clinicId=&date=&filter=CASH|ONLINE&sort=date|amount
const TODAY_FILTERS = [
  { label: "All", value: null },
  { label: "Cash", value: "CASH" },
  { label: "Online", value: "ONLINE" },
];
const TODAY_SORTS = [
  { label: "Date", value: "date" },
  { label: "Amount", value: "amount" },
];
import { SvgUri } from "react-native-svg";

const Home = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const { colorScheme, headerColor } = useAppCommonDataProvider();
  const { t } = useLocalization();

  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const isJustDark = colorScheme === "justDark";

  const theme = {
    background: isJustDark ? "#09090B" : (isDark ? "#0F172A" : "#F8FAFC"),
    cardBackground: isJustDark ? "#121215" : (isDark ? "#1E293B" : "#FFFFFF"),
    cardBorder: isJustDark ? "#27272A" : (isDark ? "#334155" : "#E2E8F0"),
    text: isDark ? "#F8FAFC" : "#0F172A",
    textSecondary: isDark ? "#CBD5E1" : "#334155",
    textMuted: isDark ? "#94A3B8" : "#64748B",
    border: isDark ? "#334155" : "#E2E8F0",
    headerBg: headerColor || appColors.brown,
    divider: isDark ? "#1E293B" : "#F1F5F9",
    dropdownIcon: isDark ? "#94A3B8" : "#64748B",
    qrBorder: isDark ? "#334155" : "#CBD5E1",
    chevronColor: isDark ? "#64748B" : "#94A3B8",
  };

  const [dashboardData, setDashboardData] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [todaysAppointments, setTodaysAppointments] = useState([]);
  const [todaysSummary, setTodaysSummary] = useState({ count: 0, total: "0" });
  const [isAppointmentsModalVisible, setIsAppointmentsModalVisible] = useState(false);

  const [todayFilter, setTodayFilter] = useState(null);
  const [todaySort, setTodaySort] = useState(null);

  const fetchAppointments = async (date, filter = todayFilter, sort = todaySort) => {
    try {
      const clinicId = await resolveClinicId();
      const params = [];
      if (clinicId) params.push(`clinicId=${encodeURIComponent(clinicId)}`);
      params.push(`date=${format(date, "yyyy-MM-dd")}`);
      if (filter) params.push(`filter=${encodeURIComponent(filter)}`);
      if (sort) params.push(`sort=${encodeURIComponent(sort)}`);

      const res = await getApiMethod(`/dashboard/today?${params.join("&")}`, { showGlobalLoader: false });
      console.log("Today's Appointments API:", res);

      let appointments = [];
      if (Array.isArray(res?.data)) {
        appointments = res.data;
      } else if (Array.isArray(res?.data?.appointments)) {
        appointments = res.data.appointments;
      } else if (Array.isArray(res?.data?.list)) {
        appointments = res.data.list;
      } else if (Array.isArray(res)) {
        appointments = res;
      }

      setTodaysAppointments(appointments);

      const summary = res?.data?.summary || res?.data || {};
      const count =
        summary?.totalAppointments ?? summary?.totalAppts ?? summary?.count ?? appointments.length;
      const total = summary?.totalAmount ?? summary?.amount ?? summary?.total ?? 0;
      setTodaysSummary({
        count: Number.isFinite(Number(count)) ? Number(count) : appointments.length,
        total: formatNumberWithCommas(total),
      });
    } catch (error) {
      console.log("Error fetching appointments:", error);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const clinicId = await resolveClinicId();
      const endpoint = clinicId
        ? `/dashboard/overview?clinicId=${encodeURIComponent(clinicId)}`
        : `/dashboard/overview`;
      const res = await getApiMethod(endpoint);
      console.log("Dashboard Overview:", res);
      const data = res?.data ?? (res?.target || res?.totalAppointments ? res : null);
      // Don't overwrite the cards with an error payload ({statusCode, message}).
      if (data && typeof data === "object") {
        setDashboardData(data);
      }
    } catch (error) {
      console.log("Error fetching dashboard:", error);
    }
  };

  // Overview only needs refreshing when the screen gains focus.
  useEffect(() => {
    if (isFocused) {
      fetchDashboardData();
    }
  }, [isFocused]);

  // Appointments refresh on focus and whenever date / filter / sort changes (single call).
  useEffect(() => {
    if (isFocused) {
      fetchAppointments(selectedDate, todayFilter, todaySort);
    }
  }, [isFocused, selectedDate, todayFilter, todaySort]);

  const openFilterPicker = () => {
    Alert.alert(t("translation.filter") || "Filter", undefined, [
      ...TODAY_FILTERS.map((f) => ({ text: f.label, onPress: () => setTodayFilter(f.value) })),
    ]);
  };

  const openSortPicker = () => {
    Alert.alert(t("translation.sort") || "Sort", undefined, [
      ...TODAY_SORTS.map((o) => ({ text: o.label, onPress: () => setTodaySort(o.value) })),
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const filterLabel = TODAY_FILTERS.find((f) => f.value === todayFilter && f.value)?.label;
  const sortLabel = TODAY_SORTS.find((o) => o.value === todaySort)?.label;

  const getMetricIcon = (metricData, defaultIcon) => {
    const apiIcon = metricData?.icon || metricData?.iconUrl || metricData?.icon_url;
    if (!apiIcon) return defaultIcon;
    if (typeof apiIcon === "string") {
      const trimmedIcon = apiIcon.trim();
      const lowerIcon = trimmedIcon.toLowerCase();
      if (trimmedIcon.startsWith("http://") || trimmedIcon.startsWith("https://")) {
        return { uri: trimmedIcon, isNetwork: true };
      }
      if (imagePath[trimmedIcon]) {
        return imagePath[trimmedIcon];
      }
      const foundKey = Object.keys(imagePath).find(
        (key) => key.toLowerCase() === lowerIcon
      );
      if (foundKey) {
        return imagePath[foundKey];
      }
      return trimmedIcon;
    }
    return apiIcon || defaultIcon;
  };

  const getBgColor = (color) => {
    if (typeof color !== "string") return "#FFFFFF20";
    const trimmedColor = color.trim();
    if (trimmedColor.startsWith("#")) {
      if (trimmedColor.length === 4) {
        return trimmedColor + "2";
      }
      if (trimmedColor.length === 7) {
        return trimmedColor + "20";
      }
      return trimmedColor;
    }
    return trimmedColor;
  };

  const formatNumberWithCommas = (num) => {
    if (num === null || num === undefined) return "0";
    const val = Number(num);
    if (isNaN(val)) return String(num);
    return val.toLocaleString("en-IN");
  };

  const formatValue = (data) => {
    if (data === null || data === undefined) return "0";
    if (typeof data === "object") {
      if (data.achieved !== undefined && data.total !== undefined) {
        return `${data.achieved}/ ${data.total}`;
      }
      if (data.remaining !== undefined && data.total !== undefined) {
        return `${data.remaining}/ ${data.total}`;
      }
      if (data.value !== undefined) {
        return formatNumberWithCommas(data.value);
      }
      return "0";
    }
    return formatNumberWithCommas(data);
  };

  const formatSubtitle = (data) => {
    if (data === null || data === undefined) return "";
    if (typeof data === "object") {
      if (data.commissionRate !== undefined && data.monthsOnPlatform !== undefined) {
        return `${data.commissionRate}% → Month ${data.monthsOnPlatform}`;
      }
      if (data.subtitle !== undefined) return String(data.subtitle);
      return "";
    }
    return String(data);
  };

  const getUnsettledValue = (data) => {
    const val = data?.remainingPay?.amount;
    if (val === null || val === undefined) return "- ₹ 0";
    const num = Number(val);
    if (isNaN(num)) return String(val);
    if (num < 0) {
      return `- ₹ ${formatNumberWithCommas(Math.abs(num))}`;
    }
    return `₹ ${formatNumberWithCommas(num)}`;
  };

  const dashboardMetrics = [
    {
      id: 1,
      title: dashboardData?.target?.title || t("translation.target") || "Target",
      value: dashboardData?.target?.valueDisplay || formatValue(dashboardData?.target),
      subtitle: dashboardData?.target?.subtitle || "N/A",
      icon: getMetricIcon(dashboardData?.target, imagePath.plusicon),
      color: "#EC4899",
      badgeBg: isDark ? "rgba(236, 72, 153, 0.16)" : "rgba(236, 72, 153, 0.1)",
      badgeBorder: "rgba(236, 72, 153, 0.35)",
      screenName: dashboardData?.target?.screenName || dashboardData?.target?.screen || "Target",
    },
    {
      id: 2,
      title: dashboardData?.allowancePoints?.title || t("translation.allowancePoints") || "Allowance Points",
      value: dashboardData?.allowancePoints?.valueDisplay || formatValue(dashboardData?.allowancePoints),
      subtitle: dashboardData?.allowancePoints?.subtitle || "N/A",
      icon: getMetricIcon(dashboardData?.allowancePoints, "₹"),
      color: "#F59E0B",
      badgeBg: isDark ? "rgba(245, 158, 11, 0.16)" : "rgba(245, 158, 11, 0.1)",
      badgeBorder: "rgba(245, 158, 11, 0.35)",
      screenName: dashboardData?.allowancePoints?.screenName || dashboardData?.allowancePoints?.screen || "AllowancePoints",
    },
    {
      id: 3,
      title: dashboardData?.totalAppointments?.title || t("translation.totalAppointments") || "Total Appointments",
      value: dashboardData?.totalAppointments?.valueDisplay || formatValue(dashboardData?.totalAppointments?.count),
      subtitle: dashboardData?.totalAppointments?.subtitle || "N/A",
      icon: getMetricIcon(dashboardData?.totalAppointments, "+"),
      color: "#8B5CF6",
      badgeBg: isDark ? "rgba(139, 92, 246, 0.16)" : "rgba(139, 92, 246, 0.1)",
      badgeBorder: "rgba(139, 92, 246, 0.35)",
      screenName: dashboardData?.totalAppointments?.screenName || dashboardData?.totalAppointments?.screen || "TotalAppointments",
    },
    {
      id: 4,
      title: dashboardData?.totalEarnings?.title || t("translation.totalEarnings") || "Total Earnings",
      value: dashboardData?.totalEarnings?.valueDisplay || formatValue(dashboardData?.totalEarnings?.amount),
      subtitle: dashboardData?.totalEarnings?.subtitle || "N/A",
      icon: getMetricIcon(dashboardData?.totalEarnings, imagePath.handCard),
      color: "#10B981",
      badgeBg: isDark ? "rgba(16, 185, 129, 0.16)" : "rgba(16, 185, 129, 0.1)",
      badgeBorder: "rgba(16, 185, 129, 0.35)",
      screenName: dashboardData?.totalEarnings?.screenName || dashboardData?.totalEarnings?.screen || "TotalEarnings",
    },
    {
      id: 5,
      title: dashboardData?.loyaltyCredits?.title || t("translation.loyaltyCredits") || "Loyalty Credits",
      value: dashboardData?.loyaltyCredits?.valueDisplay || formatValue(dashboardData?.loyaltyCredits?.total),
      subtitle: dashboardData?.loyaltyCredits?.subtitle || "N/A",
      icon: getMetricIcon(dashboardData?.loyaltyCredits, imagePath.tick),
      color: "#06B6D4",
      badgeBg: isDark ? "rgba(6, 182, 212, 0.16)" : "rgba(6, 182, 212, 0.1)",
      badgeBorder: "rgba(6, 182, 212, 0.35)",
      screenName: dashboardData?.loyaltyCredits?.screenName || dashboardData?.loyaltyCredits?.screen || null,
    },
    {
      id: 6,
      title: dashboardData?.remainingPay?.title || t("translation.remainingPay") || "Remaining Pay",
      value: dashboardData?.remainingPay?.valueDisplay || getUnsettledValue(dashboardData),
      subtitle: dashboardData?.remainingPay?.subtitle || "N/A",
      icon: getMetricIcon(dashboardData?.remainingPay, imagePath.handCard),
      color: "#F43F5E",
      badgeBg: isDark ? "rgba(244, 63, 94, 0.16)" : "rgba(244, 63, 94, 0.1)",
      badgeBorder: "rgba(244, 63, 94, 0.35)",
      screenName: dashboardData?.remainingPay?.screenName || dashboardData?.remainingPay?.screen || "RemainingPay",
    },
  ];

  const getPaymentTypeColor = (type) => {
    switch (type) {
      case "CASH":
        return "#4CAF50";
      case "UPI":
        return "#2196F3";
      case "CREDIT":
        return "#00BCD4";
      default:
        return "#757575";
    }
  };

  const handleMetricPress = (metric) => {
    if (metric.screenName) {
      navigation.navigate(metric.screenName);
    }
  };

  const renderAppointmentsSection = () => (
    <View>
      <View style={styles.dateFilterContainer}>
        <TouchableOpacity
          style={[styles.dateSelector, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}
          onPress={() => setIsDatePickerOpen(true)}
        >
          <Text style={[styles.dateText, { color: theme.textSecondary }]}>{format(selectedDate, "dd EEE, MMM yy")}</Text>
          <Image source={imagePath.chevron} style={[styles.dropdownIcon, { tintColor: theme.dropdownIcon }]} />
        </TouchableOpacity>
        <View style={styles.filterButtons}>
          <TouchableOpacity
            onPress={openFilterPicker}
            style={[styles.filterButton, { backgroundColor: theme.cardBackground, borderColor: todayFilter ? "#2563EB" : theme.border }]}
          >
            <Text numberOfLines={1} style={[styles.filterButtonText, { color: todayFilter ? "#2563EB" : theme.textSecondary }]}>{filterLabel || t("translation.filter") || "Filter"}</Text>
            <Image
              source={imagePath.chevron}
              style={[styles.dropdownIcon, { tintColor: theme.dropdownIcon }]}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={openSortPicker}
            style={[styles.filterButton, { backgroundColor: theme.cardBackground, borderColor: todaySort ? "#2563EB" : theme.border }]}
          >
            <Text numberOfLines={1} style={[styles.filterButtonText, { color: todaySort ? "#2563EB" : theme.textSecondary }]}>{sortLabel || t("translation.sort") || "Sort"}</Text>
            <Image
              source={imagePath.chevron}
              style={[styles.dropdownIcon, { tintColor: theme.dropdownIcon }]}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Appointments List */}
      {todaysAppointments.length === 0 ? (
        <View style={styles.noAppointmentsContainer}>
          <Image
            source={imagePath.calendar}
            style={[styles.noAppointmentsIcon, { tintColor: theme.textSecondary }]}
          />
          <Text style={[styles.noAppointmentsText, { color: theme.textSecondary }]}>
            {t("translation.noAppointments") || "No Appointments"}
          </Text>
        </View>
      ) : (
        <View style={[styles.appointmentsList, { borderColor: theme.divider }]}>
          {todaysAppointments.map((appointment, index) => {
            const name = appointment.name || appointment.patientName || `Patient ${index + 1}`;
            const paymentType = appointment.paymentType || appointment.paymentMode || "CASH";
            const day = appointment.day || appointment.status || "Day 1";

            let amountStr = String(appointment.amount !== undefined ? appointment.amount : "₹0");
            if (!amountStr.includes("₹")) {
              amountStr = Number(amountStr) < 0
                ? `- ₹${Math.abs(Number(amountStr))}`
                : `₹${amountStr}`;
            }
            const amountColor = amountStr.includes("-") || appointment.amountColor === "#F44336" ? "#F44336" : "#4CAF50";
            const hasProfile = appointment.hasProfile || !!appointment.profileImage;

            return (
              <View
                key={appointment.id || index.toString()}
                style={[styles.appointmentItem, { borderBottomColor: theme.border }]}
              >
                <View style={styles.appointmentTopRow}>
                  {hasProfile && (
                    <Image
                      source={appointment.profileImage ? { uri: appointment.profileImage } : imagePath.profile1}
                      style={styles.profileImage}
                    />
                  )}
                  <View style={styles.nameAndAmountRow}>
                    <View style={styles.nameAndBadgeColumn}>
                      <Text style={[styles.patientName, { color: theme.text }]}>{name}</Text>
                      <View style={styles.paymentRow}>
                        <View
                          style={[
                            styles.paymentBadge,
                            {
                              backgroundColor: getPaymentTypeColor(paymentType),
                            },
                          ]}
                        >
                          <Text style={styles.paymentBadgeText}>
                            {paymentType}
                          </Text>
                        </View>
                        <Text style={[styles.dayText, { color: theme.textSecondary }]}>{day}</Text>
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.amountText,
                        { color: amountColor },
                      ]}
                    >
                      {amountStr}
                    </Text>
                  </View>
                </View>

                {(appointment.additionalInfo || appointment.note || hasProfile) && (
                  <View style={styles.appointmentBottomRow}>
                    <View style={styles.bottomRowLeft}>
                      {appointment.additionalInfo && (
                        <Text style={[styles.additionalInfoText, { color: theme.text }]}>
                          {appointment.additionalInfo}
                        </Text>
                      )}
                      {hasProfile && (
                        <View style={[styles.qrBadge, { backgroundColor: theme.cardBackground, borderColor: theme.qrBorder }]}>
                          <Image
                            source={imagePath.accountQR}
                            style={[styles.qrSmallIcon, { tintColor: theme.text }]}
                          />
                          <Text style={[styles.qrBadgeText, { color: theme.text }]}>QR</Text>
                        </View>
                      )}
                    </View>
                    <View style={styles.bottomRowRight}>
                      {appointment.note && (
                        <Text style={styles.noteText}>{appointment.note}</Text>
                      )}
                    </View>
                  </View>
                )}
              </View>
            )
          })}
        </View>
      )}
    </View>
  );

  return (
    <ScreenWrapper
      statusBarColor={theme.headerBg}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
        <Text style={styles.headerTitle}>{t("translation.doctorsDashboard") || "Dr's Dashboard"}</Text>
      </View>
      <ScrollView style={[styles.container, { backgroundColor: theme.background }]} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>


        {/* Dashboard Metrics */}
        <View style={styles.metricsContainer}>
          {dashboardMetrics.map((metric) => (
            <TouchableOpacity
              key={metric.id}
              activeOpacity={0.78}
              style={[styles.metricCard, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}
              onPress={() => handleMetricPress(metric)}
            >
              <View style={styles.metricCardContent}>
                <View style={styles.topRow}>
                  <View
                    style={[
                      styles.iconCircle,
                      {
                        backgroundColor: metric.badgeBg,
                        borderColor: metric.badgeBorder,
                      },
                    ]}
                  >
                    {typeof metric.icon === "string" ? (
                      <Text style={[styles.metricTextIcon, { color: metric.color }]}>{metric.icon}</Text>
                    ) : metric.icon?.isNetwork && metric.icon.uri?.toLowerCase().includes(".svg") ? (
                      <SvgUri
                        uri={metric.icon.uri}
                        width={24}
                        height={24}
                        color={metric.color}
                      />
                    ) : (
                      <Image
                        source={metric.icon}
                        style={[
                          styles.metricIcon,
                          (!metric.icon?.isNetwork) && { tintColor: metric.color }
                        ]}
                      />
                    )}
                  </View>
                  {String(metric.value).includes("/") ? (
                    <View style={styles.valueRow}>
                      <Text style={[styles.numeratorText, { color: theme.textSecondary }]}>
                        {String(metric.value).split("/")[0]}/
                      </Text>
                      <Text style={[styles.denominatorText, { color: theme.text }]}>
                        {String(metric.value).split("/")[1]}
                      </Text>
                    </View>
                  ) : (
                    <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[styles.metricValue, { color: theme.text, flexShrink: 1, marginLeft: 8 }]}>{metric.value}</Text>
                  )}
                </View>
                <View style={styles.bottomRow}>
                  <Text numberOfLines={2} style={[styles.metricTitle, { color: theme.text }]}>{metric.title}</Text>
                  <View style={styles.subtitleRow}>
                    <Text numberOfLines={1} style={[styles.metricSubtitle, { color: theme.textMuted }]}>{metric.subtitle}</Text>
                    <Image
                      source={imagePath.chevron}
                      style={[styles.arrowIcon, { tintColor: theme.chevronColor }]}
                    />
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Today's Dash Section */}
        <View style={styles.todaysDashContainer}>
          <View style={styles.todaysDashHeader}>
            <TouchableOpacity onPress={() => setIsAppointmentsModalVisible(true)}>
              <Text style={[styles.todaysDashTitle, { color: theme.text }]}>
                {isToday(selectedDate) ? (t("translation.todaysDash") || "Today's Dash") : (t("translation.appointments") || "Appointments")}
              </Text>
            </TouchableOpacity>
            <View style={[styles.summaryPill, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
              <Text numberOfLines={1} style={[styles.summaryText, { color: theme.textSecondary }]}>{todaysSummary.count} Appts | ₹ {todaysSummary.total}</Text>
            </View>
          </View>

          {renderAppointmentsSection()}
        </View>
      </ScrollView>

      {/* Appointments Bottom Sheet Modal */}
      <View>
        <Modal
          isVisible={isAppointmentsModalVisible}
          onBackdropPress={() => setIsAppointmentsModalVisible(false)}
          onSwipeComplete={() => setIsAppointmentsModalVisible(false)}
          swipeDirection={["down"]}
          style={styles.bottomModal}
          useNativeDriver
          hideModalContentWhileAnimating
        >
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <View style={[styles.modalHandle, { backgroundColor: theme.border }]} />
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
              {renderAppointmentsSection()}
            </ScrollView>
          </View>
        </Modal>
      </View>

      <DatePicker
        modal
        open={isDatePickerOpen}
        date={selectedDate}
        mode="date"
        onConfirm={(date) => {
          setIsDatePickerOpen(false);
          setSelectedDate(date);
        }}
        onCancel={() => {
          setIsDatePickerOpen(false);
        }}
      />
    </ScreenWrapper>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    backgroundColor: appColors.brown,
  },
  backButton: {
    marginRight: 16,
    padding: 4,
  },
  backArrowIcon: {
    width: 24,
    height: 24,
    tintColor: "#0047AB",
  },
  headerTitle: {
    fontSize: textScale(24),
    fontWeight: "bold",
    color: "#FFFFFF",
    flex: 1,
  },
  metricsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  metricCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
    borderWidth: 1.2,
    borderColor: "#F0F0F0",
    width: "48.5%",
    minHeight: 150,
  },
  metricCardContent: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "space-between",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  bottomRow: {
    flexDirection: "column",
  },
  subtitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  metricIcon: {
    width: 22,
    height: 22,
    resizeMode: "contain",
  },
  metricTextIcon: {
    fontSize: textScale(22),
    fontWeight: "800",
  },
  metricValue: {
    fontSize: textScale(22),
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  numeratorText: {
    fontSize: textScale(16),
    fontWeight: "600",
  },
  denominatorText: {
    fontSize: textScale(24),
    fontWeight: "800",
  },
  metricTitle: {
    fontSize: textScale(14),
    fontWeight: "700",
    marginBottom: 2,
    letterSpacing: 0.2,
  },
  metricSubtitle: {
    flex: 1,
    marginRight: 6,
    fontSize: textScale(11),
    fontWeight: "500",
  },
  arrowIcon: {
    width: 12,
    height: 12,
    tintColor: "#CCCCCC",
    resizeMode: "contain",
  },
  todaysDashContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  todaysDashHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  todaysDashTitle: {
    fontSize: textScale(20),
    fontWeight: "bold",
    color: "#000000",
  },
  summaryPill: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  summaryText: {
    fontSize: textScale(14),
    color: "#666666",
    fontWeight: "500",
  },
  dateFilterContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  dateSelector: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    width: "45%",
    justifyContent: "space-between",
  },
  dateText: {
    fontSize: textScale(14),
    color: "#333333",
    fontWeight: "500",
  },
  filterButtons: {
    flexDirection: "row",
    gap: 8,
    width: "50%",
    justifyContent: "flex-end",
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    minWidth: 80,
    justifyContent: "space-between",
  },
  filterButtonText: {
    fontSize: textScale(14),
    color: "#333333",
    fontWeight: "500",
  },
  dropdownIcon: {
    width: 12,
    height: 12,
    tintColor: "#666666",
    transform: [{ rotate: "90deg" }],
  },
  appointmentsList: {
    marginBottom: 20,
    borderTopWidth: 1,
    borderColor: "#F0F0F0",
  },
  appointmentItem: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: "#E0E0E0",
  },
  appointmentTopRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  profileImage: {
    width: 44,
    height: 44,
    borderRadius: 6,
    marginRight: 12,
  },
  nameAndAmountRow: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  nameAndBadgeColumn: {
    flex: 1,
  },
  patientName: {
    fontSize: textScale(18),
    fontWeight: "bold",
    color: "#000000",
    marginBottom: 4,
  },
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  paymentBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  paymentBadgeText: {
    fontSize: textScale(12),
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  dayText: {
    fontSize: textScale(14),
    color: "#333333",
    fontWeight: "500",
  },
  amountText: {
    fontSize: textScale(18),
    fontWeight: "500",
  },
  appointmentBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingLeft: 0, // Align with profile image
  },
  bottomRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  additionalInfoText: {
    fontSize: textScale(20),
    color: "#000000",
    fontWeight: "500",
  },
  qrBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: "#999999",
    gap: 6,
  },
  qrSmallIcon: {
    width: 18,
    height: 18,
    tintColor: "#333333",
  },
  qrBadgeText: {
    fontSize: textScale(18),
    color: "#333333",
    fontWeight: "500",
  },
  bottomRowRight: {
    flex: 1,
    alignItems: "flex-end",
  },
  noteText: {
    fontSize: textScale(16),
    color: "#FF4D4D",
    fontWeight: "500",
  },
  bottomModal: {
    justifyContent: "flex-end",
    margin: 0,
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "80%",
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#CCCCCC",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  noAppointmentsContainer: {
    paddingVertical: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  noAppointmentsIcon: {
    width: 80,
    height: 80,
    resizeMode: "contain",
    marginBottom: 12,
  },
  noAppointmentsText: {
    fontSize: textScale(16),
    fontWeight: "600",
  },
});
