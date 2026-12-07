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
import { format, isToday, subMonths } from "date-fns";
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
import { fonts } from "../../../utils/fonts";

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
    background: isJustDark ? "#000000" : (isDark ? "#212121" : "#F7F7FE"),
    sheetBackground: isJustDark ? "#121212" : (isDark ? "#2C2C2C" : "#FFFFFF"),
    headerTitle: isDark ? "#FFFFFF" : "#1E3A8A",
    cardBackground: isJustDark ? "#121212" : (isDark ? "#2C2C2C" : "#FFFFFF"),
    cardBorder: isJustDark ? "#262626" : (isDark ? "#3A3A3A" : "#ECECF2"),
    text: isDark ? "#FFFFFF" : "#1F1F1F",
    textSecondary: isDark ? "#D4D4D4" : "#3A3A3A",
    textMuted: isDark ? "#A0A0A0" : "#9E9E9E",
    border: isDark ? "#3A3A3A" : "#D4D4D4",
    headerBg: headerColor || appColors.brown,
    divider: isDark ? "#2C2C2C" : "#F1F5F9",
    dropdownIcon: isDark ? "#A0A0A0" : "#64748B",
    qrBorder: isDark ? "#3A3A3A" : "#CBD5E1",
    chevronColor: isDark ? "#8A8A8A" : "#8A8A8A",
    pillBorder: isDark ? "#8A8A8A" : "#4A4A4A",
    listDivider: isDark ? "#3A3A3A" : "#9E9E9E",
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
      title: `${format(new Date(), "MMM")} Target`,
      value: dashboardData?.target?.valueDisplay || formatValue(dashboardData?.target),
      subtitle: dashboardData?.target?.subtitle || formatSubtitle(dashboardData?.target) || "5% → Month 3",
      icon: getMetricIcon(dashboardData?.target, imagePath.plusicon),
      color: "#C0268F",
      badgeBg: isDark ? "rgba(236, 72, 153, 0.16)" : "#F5DDEF",
      screenName: dashboardData?.target?.screenName || dashboardData?.target?.screen || "Target",
    },
    {
      id: 2,
      title: "Allowance Points",
      value: dashboardData?.allowancePoints?.valueDisplay || formatValue(dashboardData?.allowancePoints),
      subtitle: dashboardData?.allowancePoints?.subtitle || `${format(subMonths(new Date(), 1), "MMMM")} month’s`,
      icon: getMetricIcon(dashboardData?.allowancePoints, "₹"),
      color: "#D9A21B",
      badgeBg: isDark ? "rgba(245, 158, 11, 0.16)" : "#FDF1C7",
      screenName: dashboardData?.allowancePoints?.screenName || dashboardData?.allowancePoints?.screen || "AllowancePoints",
    },
    {
      id: 3,
      title: "Total Appointments",
      value: dashboardData?.totalAppointments?.valueDisplay || formatValue(dashboardData?.totalAppointments?.count),
      subtitle: dashboardData?.totalAppointments?.subtitle || "New + Repeat Pt’s",
      icon: getMetricIcon(dashboardData?.totalAppointments, "+"),
      color: "#2323E0",
      badgeBg: isDark ? "rgba(139, 92, 246, 0.16)" : "#DFE0FA",
      screenName: dashboardData?.totalAppointments?.screenName || dashboardData?.totalAppointments?.screen || "TotalAppointments",
    },
    {
      id: 4,
      title: "Total Earnings",
      value: dashboardData?.totalEarnings?.valueDisplay || formatValue(dashboardData?.totalEarnings?.amount),
      subtitle: dashboardData?.totalEarnings?.subtitle || "Variable pay",
      icon: getMetricIcon(dashboardData?.totalEarnings, imagePath.handCard),
      color: "#4B47C4",
      badgeBg: isDark ? "rgba(16, 185, 129, 0.16)" : "#DEDDF6",
      screenName: dashboardData?.totalEarnings?.screenName || dashboardData?.totalEarnings?.screen || "TotalEarnings",
    },
    {
      id: 5,
      title: "Settled",
      value: dashboardData?.loyaltyCredits?.valueDisplay || formatValue(dashboardData?.loyaltyCredits?.total),
      subtitle: dashboardData?.loyaltyCredits?.subtitle || "% share as partners",
      icon: getMetricIcon(dashboardData?.loyaltyCredits, imagePath.tick),
      color: "#D2884A",
      badgeBg: isDark ? "rgba(6, 182, 212, 0.16)" : "#FCE5D3",
      screenName: dashboardData?.loyaltyCredits?.screenName || dashboardData?.loyaltyCredits?.screen || null,
    },
    {
      id: 6,
      title: "Un-Settled",
      value: dashboardData?.remainingPay?.valueDisplay || getUnsettledValue(dashboardData),
      subtitle: dashboardData?.remainingPay?.subtitle || "Not-declared Apts",
      icon: getMetricIcon(dashboardData?.remainingPay, imagePath.handCard),
      color: "#F07A22",
      badgeBg: isDark ? "rgba(244, 63, 94, 0.16)" : "#FFF1E6",
      screenName: dashboardData?.remainingPay?.screenName || dashboardData?.remainingPay?.screen || "RemainingPay",
    },
  ];

  const getPaymentTypeColor = (type) => {
    switch (type) {
      case "CASH":
        return "#3F8F6B";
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
          <Text style={[styles.dateText, { color: theme.textSecondary }]}>{format(selectedDate, "dd EEE, MMM yy.")}</Text>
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
        <View style={styles.appointmentsList}>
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
            const amountColor = amountStr.includes("-") || appointment.amountColor === "#F44336" ? "#EF4444" : "#3F8F6B";
            const hasProfile = appointment.hasProfile || !!appointment.profileImage;

            return (
              <View
                key={appointment.id || index.toString()}
                style={[styles.appointmentItem, { borderBottomColor: theme.listDivider }]}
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
      statusBarColor={isDark ? theme.headerBg : theme.background}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: isDark ? theme.headerBg : theme.background }]}>
        {navigation.canGoBack() && (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton} hitSlop={10}>
            <Image source={imagePath.back} style={[styles.backArrowIcon, { tintColor: theme.headerTitle }]} />
          </TouchableOpacity>
        )}
        <Text style={[styles.headerTitle, { color: theme.headerTitle }]}>Dr’s Dashboard</Text>
      </View>
      <ScrollView style={[styles.container, { backgroundColor: theme.background }]} showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>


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
                      { backgroundColor: metric.badgeBg },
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
                    <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[styles.metricValue, { color: theme.text }]}>{metric.value}</Text>
                  )}
                </View>
                <View style={styles.bottomRow}>
                  <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.metricTitle, { color: theme.text }]}>{metric.title}</Text>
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
                {isToday(selectedDate) ? "Today’s Dash" : (t("translation.appointments") || "Appointments")}
              </Text>
            </TouchableOpacity>
            <View style={[styles.summaryPill, { borderColor: theme.pillBorder }]}>
              <Text numberOfLines={1} style={[styles.summaryText, { color: theme.textSecondary }]}>{todaysSummary.count} Appts</Text>
              <View style={[styles.summaryDivider, { backgroundColor: theme.textMuted }]} />
              <Text numberOfLines={1} style={[styles.summaryText, { color: theme.textSecondary }]}>Rs {todaysSummary.total}</Text>
            </View>
          </View>
        </View>

        <View style={[styles.sheet, { backgroundColor: theme.sheetBackground }]}>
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
    paddingTop: 16,
    paddingBottom: 8,
  },
  backButton: {
    marginRight: 10,
    padding: 2,
  },
  backArrowIcon: {
    width: 20,
    height: 20,
    resizeMode: "contain",
  },
  headerTitle: {
    fontSize: textScale(24),
    fontFamily: fonts.Inter_Bold,
    flex: 1,
  },
  metricsContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  metricCard: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 12,
    marginBottom: 16,
    shadowColor: "#1E1E5A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    width: "47%",
  },
  metricCardContent: {
    flexDirection: "column",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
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
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  metricIcon: {
    width: 20,
    height: 20,
    resizeMode: "contain",
  },
  metricTextIcon: {
    fontSize: textScale(20),
    fontFamily: fonts.Inter_SemiBold,
  },
  metricValue: {
    flexShrink: 1,
    marginLeft: 8,
    fontSize: textScale(18),
    fontFamily: fonts.Inter_Bold,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  numeratorText: {
    fontSize: textScale(18),
    fontFamily: fonts.Inter_Regular,
  },
  denominatorText: {
    fontSize: textScale(18),
    fontFamily: fonts.Inter_Bold,
  },
  metricTitle: {
    fontSize: textScale(16),
    fontFamily: fonts.Inter_SemiBold,
  },
  metricSubtitle: {
    flex: 1,
    marginRight: 6,
    fontSize: textScale(13),
    fontFamily: fonts.Inter_Regular,
  },
  arrowIcon: {
    width: 10,
    height: 10,
    resizeMode: "contain",
  },
  todaysDashContainer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
  },
  todaysDashHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  todaysDashTitle: {
    fontSize: textScale(18),
    fontFamily: fonts.Inter_Bold,
  },
  summaryPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
  },
  summaryDivider: {
    width: 1,
    height: 16,
    marginHorizontal: 8,
  },
  summaryText: {
    fontSize: textScale(14),
    fontFamily: fonts.Inter_Regular,
  },
  sheet: {
    flex: 1,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 140,
  },
  dateFilterContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  dateSelector: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 2,
    borderWidth: 1,
    justifyContent: "space-between",
    gap: 8,
  },
  dateText: {
    fontSize: textScale(14),
    fontFamily: fonts.Inter_Regular,
  },
  filterButtons: {
    flexDirection: "row",
    gap: 24,
    justifyContent: "flex-end",
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 2,
    borderWidth: 1,
    gap: 8,
    justifyContent: "space-between",
  },
  filterButtonText: {
    fontSize: textScale(14),
    fontFamily: fonts.Inter_Regular,
  },
  dropdownIcon: {
    width: 10,
    height: 10,
    resizeMode: "contain",
    transform: [{ rotate: "90deg" }],
  },
  appointmentsList: {
    marginBottom: 20,
  },
  appointmentItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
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
    alignItems: "center",
  },
  nameAndBadgeColumn: {
    flex: 1,
  },
  patientName: {
    fontSize: textScale(16),
    fontFamily: fonts.Inter_SemiBold,
    marginBottom: 4,
  },
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  paymentBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 1,
  },
  paymentBadgeText: {
    fontSize: textScale(12),
    fontFamily: fonts.Inter_Bold,
    color: "#FFFFFF",
  },
  dayText: {
    fontSize: textScale(14),
    fontFamily: fonts.Inter_Regular,
  },
  amountText: {
    fontSize: textScale(16),
    fontFamily: fonts.Inter_Regular,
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
    fontFamily: fonts.Inter_Medium,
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
    fontFamily: fonts.Inter_Medium,
  },
  bottomRowRight: {
    flex: 1,
    alignItems: "flex-end",
  },
  noteText: {
    fontSize: textScale(16),
    color: "#FF4D4D",
    fontFamily: fonts.Inter_Medium,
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
    fontFamily: fonts.Inter_SemiBold,
  },
});
