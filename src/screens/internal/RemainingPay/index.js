import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";
import React, { useState } from "react";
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
    blueText: isDark ? "#4A90E2" : "#007AFF",
  };

  const monthlyData = [
    {
      month: "December - Mon 17",
      total: "- ₹334",
      color: "#F44336",
      status: "negative",
      details: [
        { day: "30 Wed", amount: "₹ 720", color: "#4CAF50", type: "Cash" },
        { day: "29 Tue", amount: "₹ 320", color: "#4CAF50", type: "Cash" },
        { day: "28 Mon", amount: "₹ 420", color: "#4CAF50", type: "Cash" },
        {
          day: "27 Sun - D. Emergency",
          amount: "- ₹ 26.23",
          color: "#F44336",
          type: "Penalty",
        },
        { day: "26 Sat", amount: "₹ 1,320", color: "#4CAF50", type: "Cash" },
        { day: "25 Sat", amount: "₹ 1,320", color: "#4CAF50", type: "Cash" },
        { day: "24 Sat", amount: "₹ 1,320", color: "#4CAF50", type: "Cash" },
        { day: "23 Sat", amount: "₹ 1,320", color: "#4CAF50", type: "Cash" },
        { day: "22 Sat", amount: "₹ 1,320", color: "#4CAF50", type: "Cash" },
        { day: "21 Sat", amount: "₹ 1,320", color: "#4CAF50", type: "Cash" },
      ],
    },
    {
      month: "November - Mon 16",
      total: "- ₹1,234",
      color: "#F44336",
      status: "negative",
    },
    {
      month: "October - Mon 15",
      total: "₹ 2,456",
      color: "#4CAF50",
      status: "positive",
    },
  ];

  const toggleMonthExpansion = (month) => {
    setExpandedMonths((prev) => ({
      ...prev,
      [month]: !prev[month],
    }));
  };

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
        <View style={styles.headerRight}>
          <Text style={styles.dateText}>{localizeDateString("23 Wed, Jan 25", t)}</Text>
        </View>
      </View>
      <ScrollView style={[styles.container, { backgroundColor: theme.background }]} showsVerticalScrollIndicator={false}>


        {/* Date of Joining */}
        <View style={styles.dateOfJoiningContainer}>
          <Text style={styles.dateOfJoiningText}>{t("translation.dateOfJoining") || "Date of joining"}</Text>
        </View>

        {/* Summary Card */}
        <View style={[styles.summaryCard, { backgroundColor: theme.cardBackground, borderColor: theme.cardBorder }]}>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>{t("translation.cashBalance") || "Cash Balance"}</Text>
            <Text style={[styles.summaryValue, { color: theme.text }]}>₹ 8,456</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>{t("translation.penaltyBalance") || "Penalty Balance"}</Text>
            <Text style={[styles.summaryValue, { color: "#F44336" }]}>
              - ₹ 8,790
            </Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow, { borderTopColor: theme.border }]}>
            <Text style={[styles.totalLabel, { color: theme.text }]}>{t("translation.totalRemaining") || "Total Remaining"}</Text>
            <Text style={[styles.totalValue, { color: "#F44336" }]}>
              - ₹ 334
            </Text>
          </View>
        </View>

        {/* Monthly Data List */}
        <View style={styles.monthlyDataContainer}>
          {monthlyData.map((item, index) => (
            <View key={index} style={styles.monthItem}>
              <TouchableOpacity
                style={[styles.monthHeader, { borderBottomColor: theme.divider }]}
                onPress={() => toggleMonthExpansion(item.month)}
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
                      expandedMonths[item.month]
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
              {expandedMonths[item.month] && item.details && (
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
    tintColor: "#FFFFFF",
  },
  headerTitle: {
    fontSize: textScale(24),
    fontWeight: "bold",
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
    paddingHorizontal: 20,
    paddingVertical: 16,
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
