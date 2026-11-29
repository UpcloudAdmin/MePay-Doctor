import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";
import React, { useState, useEffect } from "react";
import moment from "moment";
import { getApiMethod } from "../../../utils/commonFunction";
import { resolveClinicId, pickJoiningDate } from "../../../utils/clinicHelper";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { textScale } from "../../../utils/responsiveStyle";
import { imagePath } from "../../../utils/imagePath";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { appColors } from "../../../utils/appColors";
import { localizeDateString } from "../../../utils/dateHelpers";

const RemainingPay = ({ navigation }) => {
  const [expandedMonths, setExpandedMonths] = useState({});
  const { colorScheme, headerColor } = useAppCommonDataProvider();
  const effectiveHeaderColor = headerColor || appColors.brown;
  const { t } = useLocalization();

  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const isJustDark = colorScheme === "justDark";

  const theme = {
    background: isJustDark ? "#000000" : (isDark ? appColors.black : "#FFFFFF"),
    cardBackground: isJustDark ? "#121212" : (isDark ? appColors.darkGray : "#FFFFFF"),
    cardBorder: isJustDark ? "#262626" : (isDark ? "#333333" : "#E9ECEF"),
    text: isDark ? "#FFFFFF" : "#000000",
    textSecondary: isDark ? "#CCCCCC" : "#333333",
    textMuted: isDark ? "#999999" : "#666666",
    border: isDark ? "#333333" : "#E0E0E0",
    divider: isDark ? "#222222" : "#F0F0F0",
    headerBg: isDark ? appColors.darkGray : effectiveHeaderColor,
    blueText: isDark ? "#4A90E2" : "#0B4398",
  };

  const [summary, setSummary] = useState(null); // overview.remainingPay
  const [joiningDate, setJoiningDate] = useState("-");
  const [monthlyData, setMonthlyData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [clinicId, setClinicId] = useState(null);

  const MONTH_NAMES = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];

  const toNumber = (v) => {
    if (v === null || v === undefined || v === "") return null;
    const n = Number(String(v).replace(/[₹,\s]/g, ""));
    return Number.isFinite(n) ? n : null;
  };

  const formatAmount = (v) => {
    const n = toNumber(v);
    if (n === null) return typeof v === "string" ? v : "₹ 0";
    return `${n < 0 ? "- " : ""}₹ ${Math.abs(n).toLocaleString("en-IN")}`;
  };

  const statusFor = (v) => {
    const n = toNumber(v);
    if (n === null) return "default";
    return n < 0 ? "negative" : "positive";
  };

  const getMonthNumYear = (item) => {
    let monthNum = Number(item?.monthNum ?? item?.monthNumber ?? item?.month);
    if (!Number.isFinite(monthNum) || monthNum < 1 || monthNum > 12) {
      const name = String(item?.monthName || item?.label || item?.month || "").toLowerCase();
      const idx = MONTH_NAMES.findIndex((m) => name.includes(m));
      monthNum = idx >= 0 ? idx + 1 : new Date().getMonth() + 1;
    }
    let year = Number(item?.year);
    if (!Number.isFinite(year)) {
      const m = String(item?.monthName || item?.month || "").match(/\b(20\d{2})\b/);
      year = m ? Number(m[1]) : new Date().getFullYear();
    }
    return { monthNum, year };
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const cid = await resolveClinicId();
      setClinicId(cid);
      if (!cid) return;
      const q = `clinicId=${encodeURIComponent(cid)}`;
      const [overviewRes, historyRes] = await Promise.all([
        getApiMethod(`/dashboard/overview?${q}`, { showGlobalLoader: false }),
        getApiMethod(`/dashboard/appointments-history?${q}`, { showGlobalLoader: false }),
      ]);

      // Summary card ← overview.remainingPay
      const rp = overviewRes?.data?.remainingPay;
      if (rp && typeof rp === "object") setSummary(rp);

      // Joining date
      const doj = pickJoiningDate(historyRes) || pickJoiningDate(overviewRes);
      if (doj) {
        const m = moment(doj, moment.ISO_8601, true);
        setJoiningDate(m.isValid() ? m.format("DD ddd, MMM YY") : String(doj));
      }

      // Month list ← appointments-history
      const d = historyRes?.data;
      let rows = Array.isArray(d) ? d : d?.months || d?.appointmentsHistory || d?.history || d?.data || [];
      if (!Array.isArray(rows)) rows = [];
      setMonthlyData(
        rows
          .filter((r) => r && typeof r === "object")
          .map((r, i) => {
            const { monthNum, year } = getMonthNumYear(r);
            const label =
              r.rowLabel ||
              (r.monthName && r.dayName && r.dayOfMonth
                ? `${r.monthName} - ${r.dayName} ${r.dayOfMonth}`
                : r.monthName || r.label || moment({ year, month: monthNum - 1 }).format("MMMM"));
            const totalRaw =
              r.remainingAmount ?? r.remaining ?? r.balance ?? r.settlementBalance ?? null;
            return {
              key: `${monthNum}_${year}_${i}`,
              month: label,
              monthNum,
              year,
              total: totalRaw !== null ? formatAmount(totalRaw) : "",
              status: statusFor(totalRaw),
              details: null,
              loaded: false,
            };
          })
      );
    } catch (e) {
      console.log("Error loading remaining pay:", e);
    } finally {
      setIsLoading(false);
    }
  };

  // Expanding a month loads earnings-summary (month total) + appointments-detail (day rows).
  const loadMonth = async (item) => {
    if (!clinicId || item.loaded) return;
    try {
      const q = `clinicId=${encodeURIComponent(clinicId)}`;
      const [sumRes, detRes] = await Promise.all([
        getApiMethod(
          `/dashboard/earnings-summary?${q}&month=${item.monthNum}&year=${item.year}`,
          { showGlobalLoader: false }
        ),
        getApiMethod(`/dashboard/appointments-detail/${item.monthNum}/${item.year}?${q}`, {
          showGlobalLoader: false,
        }),
      ]);

      const sum = sumRes?.data?.summary || sumRes?.data || {};
      const monthTotal =
        sum?.remainingPay ?? sum?.remaining ?? sum?.balance ?? sum?.settlementBalance ??
        sum?.netEarnings ?? sum?.totalEarnings ?? sum?.total ?? null;

      const dd = detRes?.data || {};
      let raw = Array.isArray(dd) ? dd : dd.details || dd.days || dd.weeks || dd.events || [];
      if (Array.isArray(raw) && raw[0] && Array.isArray(raw[0].days)) {
        raw = raw.flatMap((w) => w.days || []);
      }
      const details = (Array.isArray(raw) ? raw : [])
        .map((day) => {
          const amt = day?.amount ?? day?.earnings ?? day?.netAmount ?? day?.total ?? null;
          if (amt === null) return null;
          const dayLabel =
            day?.dayLabel ||
            (day?.day !== undefined && day?.dayName ? `${day.day} ${day.dayName}` : null) ||
            (day?.date && moment(day.date).isValid() ? moment(day.date).format("DD ddd") : String(day?.day ?? ""));
          const event = day?.dismissalTypeDisplay || day?.event || "";
          const n = toNumber(amt);
          return {
            day: event && event !== "D. Working" ? `${dayLabel} - ${event}` : dayLabel,
            amount: formatAmount(amt),
            color: n !== null && n < 0 ? "#F44336" : "#4CAF50",
            type: day?.paymentType || day?.paymentMode || day?.type || (n !== null && n < 0 ? "Penalty" : "Cash"),
          };
        })
        .filter(Boolean);

      setMonthlyData((prev) =>
        prev.map((m) =>
          m.key === item.key
            ? {
                ...m,
                loaded: true,
                details,
                total: monthTotal !== null ? formatAmount(monthTotal) : m.total,
                status: monthTotal !== null ? statusFor(monthTotal) : m.status,
              }
            : m
        )
      );
    } catch (e) {
      console.log("Error loading remaining pay month:", e);
    }
  };

  const toggleMonthExpansion = (item) => {
    const willExpand = !expandedMonths[item.key];
    setExpandedMonths((prev) => ({ ...prev, [item.key]: willExpand }));
    if (willExpand) loadMonth(item);
  };

  const cashBalance = summary?.cashBalance ?? summary?.cash;
  const penaltyBalance = summary?.penaltyBalance ?? summary?.penalty;
  const totalRemaining = summary?.amount ?? summary?.total ?? summary?.remaining;

  const getStatusColor = (status) => {
    switch (status) {
      case "positive":
        return "#4CAF50";
      case "negative":
        return "#F44336";
      case "moderate":
        return "#FF8C42";
      default:
        return "#333333";
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case "Cash":
        return "#4CAF50";
      case "Penalty":
        return "#F44336";
      case "Credit":
        return "#2196F3";
      default:
        return "#757575";
    }
  };

  return (
    <ScreenWrapper
      statusBarColor={effectiveHeaderColor}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: effectiveHeaderColor }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack()}
        >
          <Image
            source={imagePath.back}
            style={styles.backArrowIcon}
            resizeMode="contain"
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t("translation.remainingPay") || "Remaining Pay"}</Text>
      </View>
      <ScrollView style={[styles.container, { backgroundColor: theme.background }]} showsVerticalScrollIndicator={false}>


        {/* Date of Joining */}
        <View style={[styles.dateOfJoiningContainer, { borderBottomColor: theme.border }]}>
          <Text style={[styles.dateOfJoiningText, { color: theme.blueText }]}>{t("translation.dateOfJoining") || "Date of joining"}</Text>
          <Text style={[styles.dateOfJoiningValue, { color: theme.textSecondary }]}>
            {joiningDate === "-" ? "-" : localizeDateString(joiningDate, t)}
          </Text>
        </View>

        {/* Summary Card */}
        <View style={[styles.summaryCard, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}>
          {cashBalance !== undefined && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>{t("translation.cashBalance") || "Cash Balance"}</Text>
              <Text style={[styles.summaryValue, { color: theme.text }]}>{formatAmount(cashBalance)}</Text>
            </View>
          )}
          {penaltyBalance !== undefined && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>{t("translation.penaltyBalance") || "Penalty Balance"}</Text>
              <Text style={[styles.summaryValue, { color: "#F44336" }]}>{formatAmount(penaltyBalance)}</Text>
            </View>
          )}
          <View style={[styles.summaryRow, styles.totalRow, { borderTopColor: theme.border }]}>
            <Text style={[styles.totalLabel, { color: theme.text }]}>{t("translation.totalRemaining") || "Total Remaining"}</Text>
            <Text style={[styles.totalValue, { color: getStatusColor(statusFor(totalRemaining)) }]}>
              {formatAmount(totalRemaining ?? 0)}
            </Text>
          </View>
        </View>

        {/* Monthly Data List */}
        <View style={styles.monthlyDataContainer}>
          {isLoading && (
            <Text style={[styles.footerText, { color: theme.textMuted, textAlign: "center", marginVertical: 20 }]}>Loading...</Text>
          )}
          {!isLoading && monthlyData.length === 0 && (
            <Text style={[styles.footerText, { color: theme.textMuted, textAlign: "center", marginVertical: 20 }]}>
              {t("translation.noData") || "No data available"}
            </Text>
          )}
          {monthlyData.map((item) => (
            <View key={item.key} style={styles.monthItem}>
              <TouchableOpacity
                style={[styles.monthHeader, { borderBottomColor: theme.divider }]}
                onPress={() => toggleMonthExpansion(item)}
              >
                <Text
                  style={[
                    styles.monthText,
                    { color: getStatusColor(item.status) },
                  ]}
                >
                  {localizeDateString(item.month, t)}
                </Text>
                <View style={styles.monthRight}>
                  <Text
                    style={[
                      styles.totalText,
                      { color: getStatusColor(item.status) },
                    ]}
                  >
                    {item.total}
                  </Text>
                  <Image
                    source={
                      expandedMonths[item.key]
                        ? imagePath.chevronUp
                        : imagePath.chevron
                    }
                    style={[
                      styles.chevronIcon,
                      { tintColor: getStatusColor(item.status) },
                    ]}
                  />
                </View>
              </TouchableOpacity>

              {/* Expanded Details */}
              {expandedMonths[item.key] && item.loaded && item.details?.length === 0 && (
                <Text style={[styles.footerText, { color: theme.textMuted, marginVertical: 10 }]}>
                  {t("translation.noData") || "No data available"}
                </Text>
              )}
              {expandedMonths[item.key] && item.details && item.details.length > 0 && (
                <View style={styles.expandedContent}>
                  {/* Daily Details */}
                  <View style={styles.dailyDetails}>
                    {item.details.map((detail, detailIndex) => (
                      <View key={detailIndex} style={styles.dailyItem}>
                        <View style={styles.dailyLeft}>
                          <Text style={[styles.dayText, { color: theme.textSecondary }]}>{localizeDateString(detail.day, t)}</Text>
                          <View
                            style={[
                              styles.typeBadge,
                              { backgroundColor: getTypeColor(detail.type) },
                            ]}
                          >
                            <Text style={styles.typeText}>
                              {detail.type?.toLowerCase() === "cash"
                                ? (t("translation.cash") || "Cash")
                                : detail.type?.toLowerCase() === "penalty"
                                ? (t("translation.penalty") || "Penalty")
                                : detail.type}
                            </Text>
                          </View>
                        </View>
                        <Text
                          style={[styles.amountText, { color: detail.color }]}
                        >
                          {detail.amount}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Footer */}
        <View style={styles.footerContainer}>
          <Text style={[styles.footerText, { color: theme.textMuted }]}>{t("translation.cashPenaltyBalance") || "Cash, Penalty Balance"}</Text>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
};

export default RemainingPay;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: appColors.brown,
  },
  backButton: {
    marginRight: 16,
    padding: 4,
  },
  backArrowIcon: {
    width: 24,
    height: 24,
    tintColor: "#FFFFFF",
  },
  headerTitle: {
    fontSize: textScale(20),
    fontWeight: "600",
    color: "#FFFFFF",
    flex: 1,
  },
  headerRight: {
    alignItems: "flex-end",
  },
  dateText: {
    fontSize: textScale(14),
    color: "#FFFFFF",
    fontWeight: "500",
  },
  dateOfJoiningContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  dateOfJoiningValue: {
    fontSize: textScale(15),
    fontWeight: "500",
  },
  dateOfJoiningText: {
    fontSize: textScale(16),
    color: "#4A90E2",
    fontWeight: "500",
  },
  summaryCard: {
    backgroundColor: "#F8F9FA",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E9ECEF",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  summaryLabel: {
    fontSize: textScale(14),
    color: "#6C757D",
    fontWeight: "500",
  },
  summaryValue: {
    fontSize: textScale(14),
    color: "#333333",
    fontWeight: "600",
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: "#DEE2E6",
    marginTop: 8,
    paddingTop: 12,
  },
  totalLabel: {
    fontSize: textScale(16),
    color: "#333333",
    fontWeight: "bold",
  },
  totalValue: {
    fontSize: textScale(16),
    fontWeight: "bold",
  },
  monthlyDataContainer: {
    paddingHorizontal: 20,
  },
  monthItem: {
    marginBottom: 8,
  },
  monthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  monthText: {
    fontSize: textScale(16),
    fontWeight: "600",
  },
  monthRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  totalText: {
    fontSize: textScale(16),
    fontWeight: "bold",
  },
  chevronIcon: {
    width: 16,
    height: 16,
  },
  expandedContent: {
    paddingVertical: 16,
  },
  dailyDetails: {
    gap: 12,
  },
  dailyItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  dailyLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  dayText: {
    fontSize: textScale(14),
    color: "#333333",
    fontWeight: "500",
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  typeText: {
    fontSize: textScale(10),
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  amountText: {
    fontSize: textScale(14),
    fontWeight: "600",
  },
  footerContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    alignItems: "center",
  },
  footerText: {
    fontSize: textScale(14),
    color: "#666666",
    textAlign: "center",
    fontStyle: "italic",
  },
});
