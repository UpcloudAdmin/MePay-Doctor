import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import React, { useState, useEffect } from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { AppStorage } from "../../../utils/mmkvStorage";
import { getApiMethod } from "../../../utils/commonFunction";
import { resolveClinicId, pickJoiningDate } from "../../../utils/clinicHelper";
import moment from "moment";
import { textScale } from "../../../utils/responsiveStyle";
import { imagePath } from "../../../utils/imagePath";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { appColors } from "../../../utils/appColors";
import { localizeDateString } from "../../../utils/dateHelpers";

const AllowancePoints = ({ navigation }) => {
  const [expandedMonths, setExpandedMonths] = useState({});
  const [joiningDate, setJoiningDate] = useState(null);
  const [isInfoVisible, setIsInfoVisible] = useState(false);
  const { colorScheme, headerColor } = useAppCommonDataProvider();
  const { t } = useLocalization();

  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const isJustDark = colorScheme === "justDark";

  const theme = {
    background: isJustDark ? "#000000" : isDark ? appColors.black : "#FFFFFF",
    cardBackground: isJustDark ? "#121212" : isDark ? appColors.darkGray : "#FFFFFF",
    cardBorder: isJustDark ? "#262626" : isDark ? "#333333" : "#F0F0F0",
    text: isDark ? "#FFFFFF" : "#000000",
    textSecondary: isDark ? "#CCCCCC" : "#333333",
    textMuted: isDark ? "#999999" : "#666666",
    border: isDark ? "#333333" : "#E0E0E0",
    divider: isDark ? "#222222" : "#F0F0F0",
    headerBg: isDark ? appColors.darkGray : (headerColor || appColors.brown),
    blueText: isDark ? "#4A90E2" : "#0B4398",
  };

  const mockFallbackData = [
    {
      month: "December - Mon 17",
      total: "21 /28",
      status: "good",
      details: [
        {
          week: "Week 4",
          days: [
            {
              day: "25 Fri",
              apts: "5 Apts",
              aptsColor: "#333333",
              event: "D. Emergency",
              eventColor: "#F44336",
              points: "-3",
              pointsColor: "#F44336",
            },
            {
              day: "23 Wed",
              apts: "2, -1 Apts",
              aptsColor: "#FF8C42",
              event: "D. Holiday",
              eventColor: "#FF8C42",
              points: "-5",
              pointsColor: "#FF8C42",
            },
          ],
        },
        {
          week: "Week 3",
          days: [
            {
              day: "21 Mon",
              apts: "2 Apts",
              aptsColor: "#333333",
              event: "D. 1/2 Day",
              eventColor: "#FF8C42",
              points: "-5",
              pointsColor: "#FF8C42",
            },
          ],
        },
        {
          week: "Week 2",
          days: [
            {
              day: "19 Sat",
              apts: "-3 Apts",
              aptsColor: "#FF8C42",
              event: "D. 1/2 Day",
              eventColor: "#FF8C42",
              points: "-5",
              pointsColor: "#FF8C42",
            },
          ],
        },
        {
          week: "Week 1",
          days: [
            {
              day: "10 Sun",
              apts: "+4 Apts",
              aptsColor: "#4CAF50",
              event: "D. Working",
              eventColor: "#4CAF50",
            },
          ],
        },
      ],
    },
    {
      month: "November - Mon 16",
      total: "-3 /28",
      status: "poor",
    },
    {
      month: "October - Mon 15",
      total: "25 /28",
      status: "good",
    },
    {
      month: "September - Mon 14",
      total: "7 /28",
      status: "moderate",
    },
    {
      month: "August - Mon 13",
      total: "12 /28",
      status: "moderate",
    },
    {
      month: "July - Mon 12",
      total: "1 /28",
      status: "moderate",
    },
    {
      month: "June - Mon 11",
      total: "-2 /28",
      status: "poor",
    },
    {
      month: "May - Mon 10",
      total: "3 /28",
      status: "moderate",
    },
    {
      month: "April - Mon 9",
      total: "28 /28",
      status: "excellent",
    },
    {
      month: "March - Mon 8",
      total: "10 /28",
      status: "moderate",
    },
    {
      month: "Feb - Mon 7",
      total: "8 /28",
      status: "moderate",
    },
    {
      month: "Jan, 26 - Mon 0",
      total: "17 /28",
      status: "moderate",
    },
  ];

  // Start empty: never show mock rows as if they were the doctor's real data.
  const [monthlyData, setMonthlyData] = useState([]);
  const [monthFilters, setMonthFilters] = useState({});
  const filters = ["All", "1/2 Day", "Full Day Holiday", "Emergency"];

  useEffect(() => {
    fetchAllowanceHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchAllowanceHistory = async () => {
    try {
      const clinicId = await resolveClinicId();
      if (clinicId) {
        const res = await getApiMethod(
          `/dashboard/allowance-history?clinicId=${clinicId}`
        );
        console.log("Allowance History API Response:", res);

        const doj = pickJoiningDate(res);
        if (doj) {
          const m = moment(doj, moment.ISO_8601, true);
          setJoiningDate(m.isValid() ? m.format("DD ddd, MMM YY") : String(doj));
        }

        let data = res?.data || res;
        if (typeof data === "string") {
          try {
            data = JSON.parse(data);
          } catch (e) {}
        }

        let rawHistory = [];
        if (Array.isArray(data)) {
          rawHistory = data;
        } else if (data && typeof data === "object") {
          if (Array.isArray(data.allowanceHistory)) {
            rawHistory = data.allowanceHistory;
          } else if (Array.isArray(data.history)) {
            rawHistory = data.history;
          } else if (Array.isArray(data.data)) {
            rawHistory = data.data;
          } else {
            for (const key in data) {
              if (Array.isArray(data[key])) {
                rawHistory = data[key];
                break;
              }
            }
          }
        }

        if (rawHistory.length > 0) {
          const mappedHistory = rawHistory.map((item) => {
            if (!item || typeof item !== "object") return { month: String(item) };

            const monthText =
              item.monthName && item.dayName && item.dayOfMonth
                ? `${item.monthName} - ${item.dayName} ${item.dayOfMonth}`
                : item.monthName ||
                  item.month ||
                  item.period ||
                  item.date ||
                  item.title ||
                  item.name ||
                  JSON.stringify(item);

            const { monthNum, year } = getMonthAndYear(item);

            let totalText = "0/3";
            if (item.achieved !== undefined && item.total !== undefined) {
              totalText = `${item.achieved} /${item.total}`;
            } else if (
              item.points !== undefined &&
              item.totalPoints !== undefined
            ) {
              totalText = `${item.points} /${item.totalPoints}`;
            } else if (item.total !== undefined) {
              totalText = String(item.total);
            }

            let status = item.status || "moderate";
            if (
              !item.status &&
              item.achieved !== undefined &&
              item.total !== undefined
            ) {
              const ratio = item.achieved / (item.total || 1);
              if (ratio >= 0.8) status = "good";
              else if (ratio <= 0.3) status = "poor";
              else status = "moderate";
            }
            if (totalText.includes("-")) {
              status = "poor";
            }

            let rawDetails = item.details || item.days || item.events || [];
            let formattedDetails = [];

            if (Array.isArray(rawDetails)) {
              const isGroupedByWeek =
                rawDetails.length > 0 &&
                rawDetails[0] &&
                Array.isArray(rawDetails[0].days);

              if (isGroupedByWeek) {
                formattedDetails = rawDetails.map((weekGroup) => {
                  const mappedDays = (weekGroup.days || []).map((dayItem) => {
                    return formatDayItem(dayItem);
                  });
                  return {
                    week: weekGroup.week || "Week",
                    days: mappedDays,
                  };
                });
              } else {
                const mappedDays = rawDetails.map((dayItem) => formatDayItem(dayItem));
                const groups = {};
                mappedDays.forEach((dayItem) => {
                  const weekKey =
                    dayItem.week ||
                    dayItem.weekName ||
                    getWeekNameFromDay(dayItem.day);
                  if (!groups[weekKey]) groups[weekKey] = [];
                  groups[weekKey].push(dayItem);
                });

                const sortedWeekKeys = Object.keys(groups).sort((a, b) =>
                  b.localeCompare(a)
                );

                formattedDetails = sortedWeekKeys.map((key) => ({
                  week: key,
                  days: groups[key],
                }));
              }
            }

            return {
              ...item,
              month: monthText,
              monthNum,
              year,
              total: totalText,
              status,
              details: formattedDetails.length > 0 ? formattedDetails : null,
            };
          });

          setMonthlyData(mappedHistory);
        }
      }
    } catch (error) {
      console.log("Error fetching allowance history:", error);
    }
  };

  const formatDayItem = (dayItem) => {
    const eventName =
      dayItem.event || dayItem.type || dayItem.reason || "D. Working";
    const pointsStr =
      dayItem.points !== undefined ? String(dayItem.points) : undefined;

    let eventColor = dayItem.eventColor;
    if (!eventColor) {
      if (eventName.toLowerCase().includes("emergency")) eventColor = "#F44336";
      else if (
        eventName.toLowerCase().includes("holiday") ||
        eventName.toLowerCase().includes("1/2 day")
      )
        eventColor = "#FF8C42";
      else eventColor = "#4CAF50";
    }

    let pointsColor = dayItem.pointsColor;
    if (!pointsColor) {
      if (pointsStr && pointsStr.startsWith("-")) {
        pointsColor = eventName.toLowerCase().includes("emergency")
          ? "#F44336"
          : "#FF8C42";
      } else {
        pointsColor = "#4CAF50";
      }
    }

    let aptsColor = dayItem.aptsColor;
    const aptsLabel = getAptsLabel(dayItem) || "0 Apts";
    if (!aptsColor) {
      if (aptsLabel.includes("-") || aptsLabel.includes(",")) {
        aptsColor = "#FF8C42";
      } else if (aptsLabel.includes("+")) {
        aptsColor = "#4CAF50";
      } else {
        aptsColor = "#333333";
      }
    }

    return {
      day: getDayLabel(dayItem),
      apts: aptsLabel,
      aptsColor,
      event: eventName,
      eventColor,
      points: pointsStr,
      pointsColor,
    };
  };

  const getFilteredDays = (days, selectedFilter) => {
    const filter = selectedFilter || "All";
    if (filter === "All") return days;
    return days.filter((day) => {
      const eventLower = String(day.event).toLowerCase();
      if (filter === "1/2 Day") {
        return eventLower.includes("1/2 day") || eventLower.includes("half day");
      }
      if (filter === "Full Day Holiday") {
        return eventLower.includes("holiday");
      }
      if (filter === "Emergency") {
        return eventLower.includes("emergency");
      }
      return true;
    });
  };

  const getDayLabel = (dayItem) => {
    if (!dayItem || typeof dayItem !== "object")
      return String(dayItem || "Day");

    if (dayItem.dayOfMonth !== undefined) {
      const dayName = dayItem.dayName || dayItem.day || dayItem.dayText || "";
      return `${dayItem.dayOfMonth} ${dayName}`.trim();
    }

    if (dayItem.date) {
      if (typeof dayItem.date === "string" && dayItem.date.includes(" ")) {
        return dayItem.date;
      }
      const dateObj = new Date(dayItem.date);
      if (!isNaN(dateObj.getTime())) {
        const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        return `${dateObj.getDate()} ${days[dateObj.getDay()]}`;
      }
      return dayItem.date;
    }

    return dayItem.day || dayItem.dayText || dayItem.dateText || "Day";
  };

  const getAptsLabel = (dayItem) => {
    const val = dayItem.apts || dayItem.appointments || dayItem.appointmentCount;
    if (val === undefined || val === null) return undefined;
    let str = String(val).trim();
    if (str.toLowerCase().includes("pts") && !str.toLowerCase().includes("apts")) {
      str = str.replace(/pts/gi, "Apts");
    }
    if (!str.toLowerCase().includes("apts")) {
      str = `${str} Apts`;
    }
    return str;
  };

  const getWeekNameFromDay = (dayStr) => {
    const match = String(dayStr || "").match(/\d+/);
    if (match) {
      const dateNum = parseInt(match[0], 10);
      if (dateNum >= 23) return "Week 4";
      if (dateNum >= 16) return "Week 3";
      if (dateNum >= 9) return "Week 2";
      return "Week 1";
    }
    return "Week 1";
  };

  const getMonthAndYear = (item) => {
    let monthNum = item.monthNum !== undefined ? item.monthNum : item.month;
    let year = item.year;

    if (monthNum === undefined || isNaN(Number(monthNum))) {
      const monthStr = String(item.month || item.monthName || "").toLowerCase();
      const monthNames = [
        "jan",
        "feb",
        "mar",
        "apr",
        "may",
        "jun",
        "jul",
        "aug",
        "sep",
        "oct",
        "nov",
        "dec",
      ];
      for (let i = 0; i < 12; i++) {
        if (monthStr.includes(monthNames[i])) {
          monthNum = i + 1;
          break;
        }
      }
    }

    if (monthNum === undefined || isNaN(Number(monthNum))) {
      monthNum = new Date().getMonth() + 1;
    }

    if (year === undefined || isNaN(Number(year))) {
      const match = String(item.month || item.monthName || "").match(
        /\b(20\d{2})\b/
      );
      if (match) {
        year = parseInt(match[1], 10);
      } else {
        year = new Date().getFullYear();
      }
    }

    return { monthNum, year };
  };

  const toggleMonthExpansion = async (item) => {
    const monthKey = item.month;
    const isExpanding = !expandedMonths[monthKey];

    setExpandedMonths((prev) => ({
      ...prev,
      [monthKey]: isExpanding,
    }));

    if (isExpanding) {
      try {
        const clinicId = await resolveClinicId();
        if (clinicId) {
          const { monthNum, year } = getMonthAndYear(item);
          const apiUrl = `/dashboard/allowance-detail/${monthNum}/${year}?clinicId=${clinicId}`;
          console.log("Fetching Allowance Details API:", apiUrl);

          const res = await getApiMethod(apiUrl);
          console.log("Allowance Details Response:", res);

          let detailsData = res?.data || res;
          if (typeof detailsData === "string") {
            try {
              detailsData = JSON.parse(detailsData);
            } catch (e) {}
          }

          let rawDetails = [];
          if (Array.isArray(detailsData)) {
            rawDetails = detailsData;
          } else if (detailsData && typeof detailsData === "object") {
            if (Array.isArray(detailsData.details)) {
              rawDetails = detailsData.details;
            } else if (Array.isArray(detailsData.days)) {
              rawDetails = detailsData.days;
            } else if (Array.isArray(detailsData.events)) {
              rawDetails = detailsData.events;
            } else if (Array.isArray(detailsData.data)) {
              rawDetails = detailsData.data;
            } else {
              for (const key in detailsData) {
                if (Array.isArray(detailsData[key])) {
                  rawDetails = detailsData[key];
                  break;
                }
              }
            }
          }

          let formattedDetails = [];
          if (Array.isArray(rawDetails) && rawDetails.length > 0) {
            const isGroupedByWeek =
              rawDetails.length > 0 &&
              rawDetails[0] &&
              Array.isArray(rawDetails[0].days);

            if (isGroupedByWeek) {
              formattedDetails = rawDetails.map((weekGroup) => {
                const mappedDays = (weekGroup.days || []).map((dayItem) =>
                  formatDayItem(dayItem)
                );
                return {
                  week: weekGroup.week || "Week",
                  days: mappedDays,
                };
              });
            } else {
              const mappedDays = rawDetails.map((dayItem) =>
                formatDayItem(dayItem)
              );
              const groups = {};
              mappedDays.forEach((dayItem) => {
                const weekKey =
                  dayItem.week ||
                  dayItem.weekName ||
                  getWeekNameFromDay(dayItem.day);
                if (!groups[weekKey]) groups[weekKey] = [];
                groups[weekKey].push(dayItem);
              });

              const sortedWeekKeys = Object.keys(groups).sort((a, b) =>
                b.localeCompare(a)
              );

              formattedDetails = sortedWeekKeys.map((key) => ({
                week: key,
                days: groups[key],
              }));
            }

            setMonthlyData((prevData) =>
              prevData.map((m) =>
                m.month === monthKey ? { ...m, details: formattedDetails } : m
              )
            );
          }
        }
      } catch (error) {
        console.log("Error fetching allowance details:", error);
      }
    }
  };

  const renderMonthTitle = (monthStr, isPoor) => {
    const textColor = isPoor ? "#F44336" : theme.textSecondary;
    const localized = localizeDateString(monthStr, t);
    if (localized.includes(" - ")) {
      const parts = localized.split(" - ");
      return (
        <Text style={[styles.monthText, { color: textColor }]}>
          <Text style={{ fontWeight: "400" }}>{parts[0]} - </Text>
          <Text style={{ fontWeight: "bold" }}>{parts[1]}</Text>
        </Text>
      );
    }
    return (
      <Text style={[styles.monthText, { color: textColor, fontWeight: "500" }]}>
        {localized}
      </Text>
    );
  };

  const renderTotalText = (totalStr) => {
    if (!totalStr) return null;
    const str = String(totalStr).trim();
    if (str.includes("/")) {
      const parts = str.split("/");
      const val = parts[0].trim();
      const denom = parts[1].trim();
      const isNegative = val.includes("-");
      return (
        <Text style={styles.totalText}>
          <Text
            style={{
              color: isNegative ? "#F44336" : theme.textSecondary,
              fontWeight: "500",
            }}
          >
            {val}
          </Text>
          <Text style={{ color: theme.textSecondary, fontWeight: "400" }}>
            {" "}
            /{denom}
          </Text>
        </Text>
      );
    }
    return (
      <Text
        style={[
          styles.totalText,
          { color: str.includes("-") ? "#F44336" : theme.textSecondary },
        ]}
      >
        {str}
      </Text>
    );
  };

  return (
    <ScreenWrapper statusBarColor={theme.headerBg}>
      {/* Header Bar */}
      <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack()}
          activeOpacity={0.7}
        >
          <Image
            source={imagePath.back}
            style={styles.backArrowIcon}
            resizeMode="contain"
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {t("translation.allowancePoints") || "Allowance Points"}
        </Text>

        <TouchableOpacity
          style={styles.infoButton}
          onPress={() => setIsInfoVisible(true)}
          activeOpacity={0.7}
        >
          <View style={styles.infoCircleIcon}>
            <Text style={styles.infoCircleText}>i</Text>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={[styles.container, { backgroundColor: theme.background }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Info Modal */}
        <Modal
          visible={isInfoVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setIsInfoVisible(false)}
        >
          <TouchableWithoutFeedback onPress={() => setIsInfoVisible(false)}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback>
                <View
                  style={[
                    styles.modalContent,
                    { backgroundColor: theme.background },
                  ]}
                >
                  <View style={styles.modalHeader}>
                    <Text style={[styles.modalTitle, { color: theme.text }]}>
                      {t("translation.allowancePoints") || "Allowance Points"}
                    </Text>
                    <View style={styles.pointsBadge}>
                      <Text style={styles.pointsBadgeText}>10/28 {t("translation.points") || "Points"}</Text>
                    </View>
                  </View>

                  <ScrollView showsVerticalScrollIndicator={false}>
                    <Text
                      style={[
                        styles.modalDescription,
                        { color: theme.textSecondary },
                      ]}
                    >
                      {t("translation.allowancePointsSystemDefinition") || "Allowance Points System Definition"}
                    </Text>

                    <View style={styles.sectionHeader}>
                      <Text
                        style={[styles.sectionTitle, { color: theme.text }]}
                      >
                        {t("translation.targetObjectives") || "Target Objectives"}
                      </Text>
                      <Image
                        source={imagePath.healthcare}
                        style={[
                          styles.sectionInfoIcon,
                          { tintColor: theme.text },
                        ]}
                      />
                    </View>

                    <View style={styles.objectiveItem}>
                      <View
                        style={[styles.colorBox, { backgroundColor: "#FF0000" }]}
                      />
                      <View style={styles.objectiveLabelBox}>
                        <Text
                          style={[styles.objectiveLabel, { color: "#F44336" }]}
                        >
                          {t("translation.notUsing") || "Not Using"}
                        </Text>
                      </View>
                      <Text style={[styles.objectiveValue, { color: theme.text }]}>
                        <Text style={{ color: "#F44336" }}>13</Text>
                        <Text style={{ color: "#F44336", fontWeight: "bold" }}>
                          /28
                        </Text>
                      </Text>
                    </View>

                    <View style={styles.objectiveItem}>
                      <View
                        style={[styles.colorBox, { backgroundColor: "#FF8C42" }]}
                      />
                      <View
                        style={[
                          styles.objectiveLabelBox,
                          { borderColor: "#FF8C42" },
                        ]}
                      >
                        <Text
                          style={[styles.objectiveLabel, { color: "#FF8C42" }]}
                        >
                          {t("translation.notOnTarget") || "Not on Target"}
                        </Text>
                      </View>
                      <Text style={[styles.objectiveValue, { color: theme.text }]}>
                        <Text style={{ color: "#FF8C42" }}>20</Text>
                        <Text style={{ color: "#FF8C42", fontWeight: "bold" }}>
                          /28
                        </Text>
                      </Text>
                    </View>

                    <View style={styles.objectiveItem}>
                      <View
                        style={[styles.colorBox, { backgroundColor: "#0047AB" }]}
                      />
                      <View
                        style={[
                          styles.objectiveLabelBox,
                          { borderColor: "#0047AB" },
                        ]}
                      >
                        <Text
                          style={[styles.objectiveLabel, { color: "#0047AB" }]}
                        >
                          {t("translation.onTarget") || "On Target"}
                        </Text>
                      </View>
                      <Text style={[styles.objectiveValue, { color: theme.text }]}>
                        <Text style={{ color: "#0047AB", fontWeight: "bold" }}>
                          28/28
                        </Text>
                      </Text>
                    </View>

                    <View style={styles.objectiveItem}>
                      <View
                        style={[styles.colorBox, { backgroundColor: "#108A64" }]}
                      />
                      <View
                        style={[
                          styles.objectiveLabelBox,
                          { borderColor: "#108A64" },
                        ]}
                      >
                        <Text
                          style={[styles.objectiveLabel, { color: "#108A64" }]}
                        >
                          {t("translation.bestPerformer") || "Best Performer"}
                        </Text>
                      </View>
                      <Text style={[styles.objectiveValue, { color: theme.text }]}>
                        <Text style={{ color: "#108A64" }}>29</Text>
                        <Text style={{ color: "#108A64", fontWeight: "bold" }}>
                          /28
                        </Text>
                      </Text>
                    </View>

                    <View style={styles.sectionHeader}>
                      <Text
                        style={[styles.sectionTitle, { color: theme.text }]}
                      >
                        {t("translation.missFee") || "Miss Fee"}
                      </Text>
                      <Image
                        source={imagePath.healthcare}
                        style={[
                          styles.sectionInfoIcon,
                          { tintColor: theme.text },
                        ]}
                      />
                    </View>

                    <View style={styles.missFeeRow}>
                      <View style={styles.missFeeItem}>
                        <Text style={styles.missFeeLabel}>{t("translation.firstMiss") || "1st miss"}</Text>
                        <View style={styles.missFeeBox}>
                          <Text style={styles.missFeeValue}>6%</Text>
                        </View>
                      </View>
                      <View style={styles.missFeeItem}>
                        <Text style={styles.missFeeLabel}>{t("translation.secondMiss") || "2nd miss"}</Text>
                        <View style={styles.missFeeBox}>
                          <Text style={styles.missFeeValue}>7%</Text>
                        </View>
                      </View>
                      <View style={styles.missFeeItem}>
                        <Text style={styles.missFeeLabel}>{t("translation.thirdMiss") || "3rd miss"}</Text>
                        <View style={styles.missFeeBox}>
                          <Text style={styles.missFeeValue}>8%</Text>
                        </View>
                      </View>
                    </View>
                    <View style={[styles.missFeeRow, { marginTop: 15 }]}>
                      <View style={styles.missFeeItem}>
                        <Text style={styles.missFeeLabel}>{t("translation.fourthMiss") || "4th miss"}</Text>
                        <View style={styles.missFeeBox}>
                          <Text style={styles.missFeeValue}>9%</Text>
                        </View>
                      </View>
                      <View style={styles.missFeeItem}>
                        <Text style={styles.missFeeLabel}>{t("translation.fifthMiss") || "5th miss"}</Text>
                        <View style={styles.missFeeBox}>
                          <Text style={styles.missFeeValue}>10%</Text>
                        </View>
                      </View>
                    </View>

                    <View style={[styles.sectionHeader, { marginTop: 30 }]}>
                      <Text
                        style={[styles.sectionTitle, { color: theme.text }]}
                      >
                        {t("translation.allowanceSystem") || "Allowance System"}
                      </Text>
                      <View style={styles.allowanceBadge}>
                        <Text
                          style={[
                            styles.allowanceBadgeText,
                            { color: theme.text },
                          ]}
                        >
                          0/3
                        </Text>
                      </View>
                      <Image
                        source={imagePath.healthcare}
                        style={[
                          styles.sectionInfoIcon,
                          { tintColor: theme.text },
                        ]}
                      />
                    </View>

                    <Text
                      style={[
                        styles.modalDescription,
                        { color: theme.textSecondary },
                      ]}
                    >
                      {t("translation.allowanceDescription") || "An Allowance can erase your miss fee at any given point in time & can reset your miss fee comission"}
                    </Text>
                  </ScrollView>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        {/* Date Row */}
        <View style={[styles.dateRow, { borderBottomColor: theme.border }]}>
          <Text style={[styles.dateLabel, { color: theme.blueText }]}>
            {t("translation.dateOfJoining") || "Date of joining"}
          </Text>
          <Text style={[styles.dateValue, { color: theme.textSecondary }]}>
            {joiningDate ? localizeDateString(joiningDate, t) : "-"}
          </Text>
        </View>

        {/* Monthly Data Accordion List */}
        <View style={styles.monthlyDataContainer}>
          {monthlyData.map((item, index) => {
            const isPoor =
              item.status === "poor" ||
              (item.total && String(item.total).includes("-"));
            const isExpanded = expandedMonths[item.month];

            const currentFilter = monthFilters[item.month] || "All";

            return (
              <View key={index} style={styles.monthItem}>
                <TouchableOpacity
                  style={[
                    styles.monthHeader,
                    { borderBottomColor: theme.divider },
                  ]}
                  onPress={() => {
                    navigation?.navigate("AllowancePointsDetail", {
                      monthItem: item,
                      joiningDate,
                    });
                  }}
                  activeOpacity={0.7}
                >
                  {renderMonthTitle(item.month, isPoor)}
                  <View style={styles.monthRight}>
                    {renderTotalText(item.total)}
                  </View>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>

        {/* Footer */}
        <View style={styles.footerContainer}>
          <Text style={[styles.footerText, { color: theme.textMuted }]}>
            {t("translation.dismissedAppointmentsNote") || "In this section we have all kinds of Dismissed Appointments"}
          </Text>
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
};

export default AllowancePoints;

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
    marginRight: 12,
    padding: 4,
  },
  backArrowIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
    tintColor: "#FFFFFF",
  },
  headerTitle: {
    fontSize: textScale(20),
    fontWeight: "600",
    color: "#FFFFFF",
    flex: 1,
  },
  infoButton: {
    padding: 4,
  },
  infoCircleIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  infoCircleText: {
    color: "#FFFFFF",
    fontSize: textScale(13),
    fontWeight: "bold",
    textAlign: "center",
    marginTop: -1,
  },
  dateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  dateLabel: {
    fontSize: textScale(14),
    color: "#0B4398",
    fontWeight: "600",
  },
  dateValue: {
    fontSize: textScale(14),
    color: "#333333",
    fontWeight: "500",
  },
  monthlyDataContainer: {
    paddingHorizontal: 20,
  },
  monthItem: {
    marginBottom: 0,
  },
  monthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  monthText: {
    fontSize: textScale(16),
    color: "#333333",
  },
  monthRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  totalText: {
    fontSize: textScale(16),
  },
  expandedContent: {
    paddingVertical: 15,
  },
  filterContainer: {
    alignItems: "center",
    marginBottom: 16,
  },
  filterBar: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    padding: 3,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    alignItems: "center",
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "transparent",
  },
  activeFilterPill: {
    backgroundColor: "#7B61FF",
  },
  filterText: {
    fontSize: textScale(13),
    color: "#8E8E93",
  },
  activeFilterText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  weekSection: {
    marginBottom: 12,
  },
  weekHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    marginBottom: 12,
  },
  weekHeaderText: {
    fontSize: textScale(16),
    fontWeight: "bold",
    color: "#1A1A1A",
    marginRight: 10,
  },
  weekDottedLine: {
    flex: 1,
    height: 0,
    borderBottomWidth: 1.5,
    borderColor: "#D1D1D6",
    borderStyle: "dashed",
  },
  dailyItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F9F9F9",
  },
  dayText: {
    fontSize: textScale(14),
    color: "#333333",
    fontWeight: "400",
    width: 60,
  },
  aptStatusBox: {
    borderWidth: 1,
    borderColor: "#D1D1D6",
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginRight: "auto",
  },
  aptStatusText: {
    fontSize: textScale(13),
    fontWeight: "500",
  },
  itemRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  eventText: {
    fontSize: textScale(14),
    fontWeight: "400",
  },
  pointsBox: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
    minWidth: 28,
    alignItems: "center",
  },
  pointsText: {
    fontSize: textScale(14),
    fontWeight: "bold",
  },
  smallChevron: {
    width: 12,
    height: 12,
    tintColor: "#8E8E93",
    transform: [{ rotate: "90deg" }],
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    maxHeight: "85%",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: textScale(20),
    fontWeight: "bold",
    color: "#333333",
  },
  pointsBadge: {
    backgroundColor: "#7D6EF4",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  pointsBadgeText: {
    color: "#FFFFFF",
    fontSize: textScale(14),
    fontWeight: "600",
  },
  modalDescription: {
    fontSize: textScale(14),
    color: "#333333",
    lineHeight: 20,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: textScale(16),
    fontWeight: "bold",
    color: "#333333",
    marginRight: 8,
  },
  sectionInfoIcon: {
    width: 16,
    height: 16,
    tintColor: "#333333",
  },
  objectiveItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  colorBox: {
    width: 24,
    height: 24,
    borderRadius: 2,
    marginRight: 12,
  },
  objectiveLabelBox: {
    borderWidth: 1,
    borderColor: "#F44336",
    borderRadius: 2,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginRight: "auto",
  },
  objectiveLabel: {
    fontSize: textScale(14),
    fontWeight: "400",
  },
  objectiveValue: {
    fontSize: textScale(16),
  },
  missFeeRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
    gap: 20,
  },
  missFeeItem: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  missFeeLabel: {
    fontSize: textScale(12),
    color: "#999999",
  },
  missFeeBox: {
    borderWidth: 1,
    borderColor: "#D63384",
    borderRadius: 2,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  missFeeValue: {
    fontSize: textScale(12),
    color: "#D63384",
    fontWeight: "500",
  },
  allowanceBadge: {
    borderWidth: 1,
    borderColor: "#999999",
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginRight: 8,
  },
  allowanceBadgeText: {
    fontSize: textScale(14),
    color: "#333333",
    fontWeight: "bold",
  },
});
