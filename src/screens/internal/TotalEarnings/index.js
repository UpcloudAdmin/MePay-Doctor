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
import { textScale } from "../../../utils/responsiveStyle";
import { imagePath } from "../../../utils/imagePath";
import { AppStorage } from "../../../utils/mmkvStorage";
import { getApiMethod } from "../../../utils/commonFunction";
import { resolveClinicId } from "../../../utils/clinicHelper";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { appColors } from "../../../utils/appColors";
import CustomLoader from "../../../components/customLoader";
import moment from "moment";
import { getTimeBasedHeaderColor } from "../../../utils/timeColorHelper";
import { useLocalization } from "../../../providers/LocalizationProvider";
import {
  localizeDateString,
  localizeStatusTag,
  localizeFilter,
} from "../../../utils/dateHelpers";

const TotalEarnings = ({ navigation }) => {
  const { t } = useLocalization();
  const { colorScheme, headerColor } = useAppCommonDataProvider();
  const effectiveHeaderColor = headerColor || getTimeBasedHeaderColor();
  const [expandedMonths, setExpandedMonths] = useState({});
  const [isInfoVisible, setIsInfoVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState("desc");
  const [showPillFilters, setShowPillFilters] = useState(true);
  const [dateOfJoining, setDateOfJoining] = useState("Loading...");

  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const isJustDark = colorScheme === "justDark";

  const theme = {
    background: isJustDark ? "#000000" : (isDark ? appColors.black : "#FFFFFF"),
    cardBackground: isJustDark ? "#121212" : (isDark ? appColors.darkGray : "#FFFFFF"),
    cardBorder: isJustDark ? "#262626" : (isDark ? "#333333" : "#F0F0F0"),
    text: isDark ? "#FFFFFF" : "#000000",
    textSecondary: isDark ? "#CCCCCC" : "#333333",
    textMuted: isDark ? "#999999" : "#666666",
    border: isDark ? "#333333" : "#E0E0E0",
    divider: isDark ? "#222222" : "#F0F0F0",
  };


  const [monthlyData, setMonthlyData] = useState([]);
  const [earningsSummary, setEarningsSummary] = useState({}); // { [monthKey]: summaryObject }

  // API: GET /dashboard/earnings-summary?clinicId=&month=&year=
  const fetchEarningsSummary = async (item, clinicId) => {
    try {
      const { monthNum, year } = getMonthAndYear(item);
      const res = await getApiMethod(
        `/dashboard/earnings-summary?clinicId=${encodeURIComponent(clinicId)}&month=${monthNum}&year=${year}`,
        { showGlobalLoader: false }
      );
      console.log("Earnings Summary API Response:", res);
      const data = res?.data?.summary || res?.data;
      if (data && typeof data === "object" && !Array.isArray(data)) {
        setEarningsSummary((prev) => ({ ...prev, [item.month]: data }));
      }
    } catch (e) {
      console.log("Error fetching earnings summary:", e);
    }
  };

  const humanizeKey = (key) =>
    String(key)
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/_/g, " ")
      .replace(/^./, (c) => c.toUpperCase());

  const SUMMARY_SKIP_KEYS = /^(_id|id|clinicId|doctorId|month|year|createdAt|updatedAt|__v)$/i;
  const AMOUNT_KEY = /amount|earning|pay|fee|commission|total|cash|online|settle|balance|revenue|income/i;

  const getSummaryRows = (summary) =>
    Object.entries(summary || {})
      .filter(([k, v]) => !SUMMARY_SKIP_KEYS.test(k) && (typeof v === "number" || typeof v === "string"))
      .slice(0, 8)
      .map(([k, v]) => {
        const num = Number(v);
        const isAmount = typeof v === "number" && AMOUNT_KEY.test(k) && !/count|appt|appointment/i.test(k);
        const value = isAmount && Number.isFinite(num)
          ? `${num < 0 ? "- " : ""}₹ ${Math.abs(num).toLocaleString("en-IN")}`
          : String(v);
        return { label: humanizeKey(k), value, negative: Number.isFinite(num) && num < 0 };
      });

  const filters = ["All", "1/2 Day", "Full Day Holiday", "Emergency"];
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    fetchAppointmentsHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const getDayLabel = (dayItem) => {
    if (!dayItem || typeof dayItem !== 'object') return String(dayItem || "Day");
    
    if (dayItem.dayOfMonth !== undefined) {
      const dayName = dayItem.dayName || dayItem.day || dayItem.dayText || "";
      return `${dayItem.dayOfMonth} ${dayName}`.trim();
    }
    
    if (dayItem.date) {
      if (typeof dayItem.date === 'string' && dayItem.date.includes(' ')) {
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
    if (str.toLowerCase().includes("apts")) {
      str = str.replace(/apts/gi, "Pts");
    }
    if (!str.toLowerCase().includes("pts")) {
      str = `${str} Pts`;
    }
    return str;
  };

  const getMonthAndYear = (item) => {
    let monthNum = item.monthNum !== undefined ? item.monthNum : item.month;
    let year = item.year;

    if (monthNum === undefined || isNaN(Number(monthNum))) {
      const monthStr = String(item.month || item.monthName || "").toLowerCase();
      const monthNames = [
        "jan", "feb", "mar", "apr", "may", "jun",
        "jul", "aug", "sep", "oct", "nov", "dec"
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
      const match = String(item.month || item.monthName || "").match(/\b(20\d{2})\b/);
      if (match) {
        year = parseInt(match[1], 10);
      } else {
        year = new Date().getFullYear();
      }
    }

    return { monthNum, year };
  };

  const fetchAppointmentsHistory = async () => {
    try {
      setIsLoading(true);
      const clinicId = await resolveClinicId();
      if (!clinicId) setDateOfJoining("-");
      if (clinicId) {
        const res = await getApiMethod(`/dashboard/appointments-history?clinicId=${encodeURIComponent(clinicId)}`);
        console.log("Appointments History API Response:", res);

        let data = res?.data || res;
        if (typeof data === "string") {
          try { data = JSON.parse(data); } catch (e) {}
        }
        
        let doj = res?.joiningDate || res?.dateOfJoining || res?.doj || 
                    data?.joiningDate || data?.dateOfJoining || data?.doj;
        if (doj) {
          const m = moment(doj);
          if (m.isValid()) {
            setDateOfJoining(m.format("DD ddd, MMM YY"));
          } else {
            setDateOfJoining(doj); // fallback to raw if not valid
          }
        } else {
          setDateOfJoining("-");
        }

        let rawHistory = [];
        if (Array.isArray(data)) {
          rawHistory = data;
        } else if (data && typeof data === 'object') {
          if (Array.isArray(data.appointmentsHistory)) {
            rawHistory = data.appointmentsHistory;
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
            if (!item || typeof item !== 'object') return { month: String(item) };

            const monthText = item.monthName && item.dayName && item.dayOfMonth 
              ? `${item.monthName} - ${item.dayName} ${item.dayOfMonth}`
              : item.monthName || item.month || item.period || item.date || item.title || item.name || JSON.stringify(item);

            const { monthNum, year } = getMonthAndYear(item);

            let ratioText = "0/28";
            if (item.achieved !== undefined && item.total !== undefined) {
              ratioText = `${item.achieved}/${item.total}`;
            } else if (item.ratio !== undefined) {
              ratioText = String(item.ratio);
            }

            let percentageText = "5%";
            if (item.commissionRate !== undefined) {
              percentageText = `${item.commissionRate}%`;
            } else if (item.percentage !== undefined) {
              percentageText = String(item.percentage);
            }

            let status = item.status || "moderate";
            if (!item.status && item.achieved !== undefined && item.total !== undefined) {
              const ratio = item.achieved / (item.total || 1);
              if (ratio >= 0.8) status = "good";
              else if (ratio <= 0.3) status = "poor";
              else status = "moderate";
            }

            let tagText = "";
            let tagColorValue = "";
            if (item.onTarget === false) {
              tagText = "Not on Target";
              tagColorValue = "#FF8C42";
            } else if (item.onTarget === true) {
              tagText = "On Target";
              tagColorValue = "#4CAF50";
            } else if (item.tag) {
              tagText = item.tag;
              tagColorValue = item.tagColor || "#FF8C42";
            }

            let noteText = "";
            let noteColorValue = "";
            if (item.missFeeApplied === true) {
              noteText = "miss fee applied";
              noteColorValue = "#F44336";
            } else if (item.missFeeReset === true) {
              noteText = "miss fee has been reset";
              noteColorValue = "#999999";
            } else if (item.note) {
              noteText = item.note;
              noteColorValue = item.noteColor || "#999999";
            }

            let rawDetails = item.details || item.days || item.events || [];
            let formattedDetails = [];

            if (Array.isArray(rawDetails)) {
              const isGroupedByWeek = rawDetails.length > 0 && rawDetails[0] && Array.isArray(rawDetails[0].days);
              
              if (isGroupedByWeek) {
                formattedDetails = rawDetails.map(weekGroup => {
                  const mappedDays = (weekGroup.days || []).map(dayItem => {
                    return {
                      day: getDayLabel(dayItem),
                      apts: getAptsLabel(dayItem),
                      aptsColor: dayItem.aptsColor || (dayItem.points && String(dayItem.points).includes("-") ? "#F44336" : "#333333"),
                      event: dayItem.event || dayItem.type || dayItem.reason || "",
                      eventColor: dayItem.eventColor || (dayItem.type === "Emergency" || dayItem.event === "d. emergency" ? "#F44336" : "#FF8C42"),
                      points: dayItem.points !== undefined ? String(dayItem.points) : undefined,
                      pointsColor: dayItem.pointsColor || (dayItem.points && String(dayItem.points).includes("-") ? "#F44336" : "#4CAF50")
                    };
                  });
                  return {
                    week: weekGroup.week || "Week",
                    days: mappedDays
                  };
                });
              } else {
                const mappedDays = rawDetails.map(dayItem => {
                  return {
                    day: getDayLabel(dayItem),
                    apts: getAptsLabel(dayItem),
                    aptsColor: dayItem.aptsColor || (dayItem.points && String(dayItem.points).includes("-") ? "#F44336" : "#333333"),
                    event: dayItem.event || dayItem.type || dayItem.reason || "",
                    eventColor: dayItem.eventColor || (dayItem.type === "Emergency" || dayItem.event === "d. emergency" ? "#F44336" : "#FF8C42"),
                    points: dayItem.points !== undefined ? String(dayItem.points) : undefined,
                    pointsColor: dayItem.pointsColor || (dayItem.points && String(dayItem.points).includes("-") ? "#F44336" : "#4CAF50")
                  };
                });

                const groups = {};
                mappedDays.forEach(dayItem => {
                  const weekKey = dayItem.week || dayItem.weekName || getWeekNameFromDay(dayItem.day);
                  if (!groups[weekKey]) groups[weekKey] = [];
                  groups[weekKey].push(dayItem);
                });

                const sortedWeekKeys = Object.keys(groups).sort((a, b) => b.localeCompare(a));

                formattedDetails = sortedWeekKeys.map(key => ({
                  week: key,
                  days: groups[key]
                }));
              }
            }

            return {
              ...item,
              month: monthText,
              monthNum,
              year,
              ratio: ratioText,
              percentage: percentageText,
              amount: item.amount !== undefined ? item.amount : (item.earnings !== undefined ? item.earnings : item.totalEarnings),
              status,
              tag: tagText,
              tagColor: tagColorValue,
              note: noteText,
              noteColor: noteColorValue,
              details: formattedDetails.length > 0 ? formattedDetails : null
            };
          });

          setMonthlyData(mappedHistory);
        }
      }
    } catch (error) {
      console.log("Error fetching appointments history:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMonthExpansion = async (item) => {
    const monthKey = item.month;
    const isExpanding = !expandedMonths[monthKey];

    if (isExpanding) {
      setExpandedMonths({ [monthKey]: true });
      setActiveFilter("All");
    } else {
      setExpandedMonths({});
    }

    if (isExpanding) {
      try {
        const clinicId = await resolveClinicId();
        if (clinicId) {
          fetchEarningsSummary(item, clinicId);
          const { monthNum, year } = getMonthAndYear(item);
          const apiUrl = `/dashboard/appointments-detail/${monthNum}/${year}?clinicId=${encodeURIComponent(clinicId)}`;
          console.log("Fetching Appointments Details API:", apiUrl);

          const res = await getApiMethod(apiUrl);
          console.log("Allowance Details Response:", res);

          let detailsData = res?.data || res;
          if (typeof detailsData === "string") {
            try { detailsData = JSON.parse(detailsData); } catch (e) {}
          }

          let rawDetails = [];
          if (Array.isArray(detailsData)) {
            rawDetails = detailsData;
          } else if (detailsData && typeof detailsData === 'object') {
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
            const isGroupedByWeek = rawDetails.length > 0 && rawDetails[0] && Array.isArray(rawDetails[0].days);

            if (isGroupedByWeek) {
              formattedDetails = rawDetails.map(weekGroup => {
                const mappedDays = (weekGroup.days || []).map(dayItem => {
                  return {
                    day: getDayLabel(dayItem),
                    apts: getAptsLabel(dayItem),
                    aptsColor: dayItem.aptsColor || (dayItem.points && String(dayItem.points).includes("-") ? "#F44336" : "#333333"),
                    event: dayItem.event || dayItem.type || dayItem.reason || "",
                    eventColor: dayItem.eventColor || (dayItem.type === "Emergency" || dayItem.event === "d. emergency" ? "#F44336" : "#FF8C42"),
                    points: dayItem.points !== undefined ? String(dayItem.points) : undefined,
                    pointsColor: dayItem.pointsColor || (dayItem.points && String(dayItem.points).includes("-") ? "#F44336" : "#4CAF50")
                  };
                });
                return {
                  week: weekGroup.week || "Week",
                  days: mappedDays
                };
              });
            } else {
              const mappedDays = rawDetails.map(dayItem => {
                return {
                  day: getDayLabel(dayItem),
                  apts: getAptsLabel(dayItem),
                  aptsColor: dayItem.aptsColor || (dayItem.points && String(dayItem.points).includes("-") ? "#F44336" : "#333333"),
                  event: dayItem.event || dayItem.type || dayItem.reason || "",
                  eventColor: dayItem.eventColor || (dayItem.type === "Emergency" || dayItem.event === "d. emergency" ? "#F44336" : "#FF8C42"),
                  points: dayItem.points !== undefined ? String(dayItem.points) : undefined,
                  pointsColor: dayItem.pointsColor || (dayItem.points && String(dayItem.points).includes("-") ? "#F44336" : "#4CAF50")
                };
              });

              const groups = {};
              mappedDays.forEach(dayItem => {
                const weekKey = dayItem.week || dayItem.weekName || getWeekNameFromDay(dayItem.day);
                if (!groups[weekKey]) groups[weekKey] = [];
                groups[weekKey].push(dayItem);
              });

              const sortedWeekKeys = Object.keys(groups).sort((a, b) => b.localeCompare(a));

              formattedDetails = sortedWeekKeys.map(key => ({
                week: key,
                days: groups[key]
              }));
            }

            setMonthlyData(prevData =>
              prevData.map(m => m.month === monthKey ? { ...m, details: formattedDetails } : m)
            );
          }
        }
      } catch (error) {
        console.log("Error fetching appointments details:", error);
      }
    }
  };

  const getFilteredDays = (days) => {
    if (activeFilter === "All") return days;
    return days.filter(day => {
      const eventLower = String(day.event).toLowerCase();
      if (activeFilter === "1/2 Day") {
        return eventLower.includes("1/2 day") || eventLower.includes("half day");
      }
      if (activeFilter === "Full Day Holiday") {
        return eventLower.includes("holiday");
      }
      if (activeFilter === "Emergency") {
        return eventLower.includes("emergency");
      }
      return true;
    });
  };

  const getMonthTextColor = (status) => {
    switch (status) {
      case "excellent":
        return "#4CAF50";
      case "moderate":
        return "#FF8C42";
      case "poor":
        return "#F44336";
      default:
        return "#333333";
    }
  };

  const getRatioColor = (status) => {
    switch (status) {
      case "excellent":
        return "#4CAF50";
      case "moderate":
        return "#FF8C42";
      case "poor":
        return "#F44336";
      default:
        return "#0047AB";
    }
  };

  const isAnyMonthExpanded = Object.values(expandedMonths).some(val => val === true);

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
        <Text style={styles.headerTitle}>
          {t("translation.totalEarnings") || "Total Earnings"}
        </Text>
        <TouchableOpacity
          style={styles.infoButton}
          onPress={() => setIsInfoVisible(true)}
        >
          <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: 'bold', fontStyle: 'italic' }}>i</Text>
          </View>
        </TouchableOpacity>
      </View>
      <ScrollView style={[styles.container, { backgroundColor: theme.background }]} showsVerticalScrollIndicator={false}>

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
                <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
                  <View style={styles.modalHeader}>
                    <Text style={[styles.modalTitle, { color: theme.text }]}>
                      {t("translation.totalEarnings") || "Total Earnings"}
                    </Text>
                    <View style={styles.pointsBadge}>
                      <Text style={styles.pointsBadgeText}>10/28 {t("translation.points") || "Points"}</Text>
                    </View>
                  </View>

                  <ScrollView showsVerticalScrollIndicator={false}>
                    <Text style={[styles.modalDescription, { color: theme.textSecondary }]}>
                      {t("translation.totalAppointmentsModalDesc") || "Overview of your calculated and achieved appointments targets and limits."}
                    </Text>

                    <View style={styles.sectionHeader}>
                      <Text style={[styles.sectionTitle, { color: theme.text }]}>
                        {t("translation.targetObjectives") || "Target Objectives"}
                      </Text>
                      <Image
                        source={imagePath.healthcare}
                        style={[styles.sectionInfoIcon, { tintColor: theme.text }]}
                      />
                    </View>

                    <View style={styles.objectiveItem}>
                      <View
                        style={[styles.colorBox, { backgroundColor: "#FF0000" }]}
                      />
                      <View style={styles.objectiveLabelBox}>
                        <Text style={[styles.objectiveLabel, { color: "#F44336" }]}>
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
                        <Text style={[styles.objectiveLabel, { color: "#FF8C42" }]}>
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
                        <Text style={[styles.objectiveLabel, { color: "#0047AB" }]}>
                          On Target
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
                        <Text style={[styles.objectiveLabel, { color: "#108A64" }]}>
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
                  </ScrollView>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        {/* Conditional Subheader Row */}
        {isAnyMonthExpanded ? (
          <View style={[styles.dateFilterContainer, { borderBottomColor: theme.border }]}>
            <TouchableOpacity style={[styles.dateSelector, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
              <Text style={[styles.dateText, { color: theme.textSecondary }]}>{localizeDateString(Object.keys(expandedMonths).find(k => expandedMonths[k] === true) || "", t)}</Text>
              <Image source={imagePath.chevron} style={[styles.dropdownIcon, { tintColor: theme.textMuted }]} />
            </TouchableOpacity>
            <View style={styles.filterButtons}>
              <TouchableOpacity 
                style={[styles.filterButton, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}
                onPress={() => setShowPillFilters(!showPillFilters)}
              >
                <Text style={[styles.filterButtonText, { color: theme.textSecondary }]}>{t("translation.filter") || "Filter"}</Text>
                <Image source={imagePath.chevron} style={[styles.dropdownIcon, { tintColor: theme.textMuted }]} />
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.filterButton, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}
                onPress={() => setSortOrder(prev => prev === "asc" ? "desc" : "asc")}
              >
                <Text style={[styles.filterButtonText, { color: theme.textSecondary }]}>{t("translation.sort") || "Sort"}</Text>
                <Image source={imagePath.chevron} style={[styles.dropdownIcon, { tintColor: theme.textMuted, transform: [{ rotate: sortOrder === "asc" ? "-90deg" : "90deg" }] }]} />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={[styles.dateRow, { borderBottomColor: theme.border }]}>
            <Text style={styles.dateLabel}>{t("translation.dateOfJoining") || "Date of joining"}</Text>
            <Text style={[styles.dateValue, { color: theme.textSecondary }]}>{localizeDateString(dateOfJoining, t)}</Text>
          </View>
        )}

        {/* Monthly Data List */}
        <View style={styles.monthlyDataContainer}>
          {monthlyData.map((item, index) => (
            <View key={index} style={styles.monthItem}>
              <TouchableOpacity
                style={[styles.monthHeader, { borderBottomColor: theme.divider }]}
                onPress={() => toggleMonthExpansion(item)}
              >
                <View style={styles.monthHeaderLeft}>
                  <Text
                    style={[
                      styles.monthText,
                      { color: getMonthTextColor(item.status) },
                    ]}
                  >
                    {localizeDateString(item.month, t)}
                  </Text>
                  
                  {item.tag ? (
                    <View style={[styles.tagBox, { borderColor: getMonthTextColor(item.status), marginTop: 8 }]}>
                      <Text style={[styles.tagText, { color: getMonthTextColor(item.status) }]}>{localizeStatusTag(item.tag, t)}</Text>
                    </View>
                  ) : null}
                </View>
                
                <View style={[styles.monthRight, { flexDirection: "column", alignItems: "flex-end", gap: 8 }]}>
                  {item.amount !== undefined ? (
                    <Text style={{ fontSize: textScale(16), fontWeight: '600', color: '#108A64' }}>
                      ₹ {String(item.amount).replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1,")}
                    </Text>
                  ) : (
                    <>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                        <View style={styles.ratioRow}>
                          <Text style={[styles.numeratorText, { color: getRatioColor(item.status) }]}>
                            {item.ratio ? String(item.ratio).split("/")[0] : 0}/
                          </Text>
                          <Text style={[styles.denominatorText, { color: getRatioColor(item.status) }]}>
                            {item.ratio ? String(item.ratio).split("/")[1] : 0}
                          </Text>
                        </View>

                        <View style={[styles.percentageBox, { borderColor: getRatioColor(item.status) }]}>
                          <Text style={[styles.percentageText, { color: getRatioColor(item.status) }]}>
                            {item.percentage || "5%"}
                          </Text>
                        </View>
                      </View>

                      {item.note ? (
                        <Text style={[styles.noteText, { color: item.noteColor || theme.textMuted, textAlign: 'right' }]}>
                          {localizeStatusTag(item.note, t)}
                        </Text>
                      ) : null}
                    </>
                  )}
                </View>
              </TouchableOpacity>

              {/* Expanded Details */}
              {expandedMonths[item.month] && item.details && (
                <View style={styles.expandedContent}>
                  {/* Earnings Summary (from /dashboard/earnings-summary) */}
                  {getSummaryRows(earningsSummary[item.month]).length > 0 && (
                    <View style={[styles.summaryBox, { borderColor: theme.border, backgroundColor: theme.cardBackground }]}>
                      {getSummaryRows(earningsSummary[item.month]).map((row) => (
                        <View key={row.label} style={styles.summaryRow}>
                          <Text style={[styles.summaryLabel, { color: theme.textMuted }]}>{row.label}</Text>
                          <Text style={[styles.summaryValue, { color: row.negative ? "#F44336" : theme.text }]}>{row.value}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                  {/* Filters */}
                  {showPillFilters && (
                    <View style={styles.filterContainer}>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScrollContent}>
                      <View style={[styles.filterBar, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
                        {filters.map((filter) => (
                          <TouchableOpacity
                          key={filter}
                          onPress={() => setActiveFilter(filter)}
                          style={[
                            styles.filterPill,
                            activeFilter === filter && styles.activeFilterPill,
                          ]}
                        >
                          <Text
                            style={[
                              styles.filterText,
                              activeFilter === filter && styles.activeFilterText,
                              activeFilter !== filter && { color: theme.textMuted }
                            ]}
                          >
                            {localizeFilter(filter, t)}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                      </ScrollView>
                  </View>
                  )}

                  {/* Daily Details Grouped by Week */}
                  {(sortOrder === "asc" ? [...item.details].reverse() : item.details).map((weekData, weekIndex) => {
                    const filteredDays = getFilteredDays(weekData.days || []);
                    if (filteredDays.length === 0) return null;
                    return (
                      <View key={weekIndex} style={styles.weekSection}>
                        <View style={styles.weekHeader}>
                          <Text style={[styles.weekHeaderText, { color: theme.text }]}>{localizeDateString(weekData.week, t)}</Text>
                          <View style={[styles.weekLine, { backgroundColor: theme.border }]} />
                        </View>
                        {filteredDays.map((day, dayIndex) => (
                            <View key={dayIndex} style={[styles.dailyItem, { borderBottomColor: theme.divider }]}>
                              <View style={styles.dailyItemLeft}>
                                <Text style={[styles.dayText, { color: day.eventColor || theme.textSecondary }]}>
                                  {localizeDateString(day.day, t)}
                                </Text>
                                
                                {day.apts ? (
                                  <View style={[styles.aptStatusBox, { borderColor: (day.aptsColor === "#333333" && isDark) ? theme.border : (day.aptsColor || theme.border) }]}>
                                    <Text style={[styles.aptStatusText, { color: (day.aptsColor === "#333333" && isDark) ? theme.text : (day.aptsColor || theme.textSecondary) }]}>
                                      {day.apts}
                                    </Text>
                                  </View>
                                ) : null}
                              </View>
                              
                              <View style={styles.itemRight}>
                                {day.event ? (
                                  <Text style={[styles.eventText, { color: day.eventColor, marginRight: 8, flex: 1, textAlign: 'right' }]}>
                                    {day.event}
                                  </Text>
                                ) : null}

                                {day.points !== undefined ? (
                                  <Text style={[styles.pointsText, { color: day.pointsColor || (isDark ? theme.text : '#333333') }]}>
                                    ₹ {String(day.points).replace("-", "- ")}
                                  </Text>
                                ) : null}

                                <Image
                                  source={imagePath.chevron}
                                  style={[styles.smallChevron, { tintColor: theme.textMuted, marginLeft: 4 }]}
                                />
                              </View>
                            </View>
                        ))}
                      </View>
                    );
                  })}
                  </View>
                )}
              </View>
            ))}
        </View>
      </ScrollView>
      <CustomLoader visible={isLoading} />
    </ScreenWrapper>
  );
};

export default TotalEarnings;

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
  infoIcon: {
    width: 24,
    height: 24,
    tintColor: "#FFFFFF",
  },
  dateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  dateLabel: {
    fontSize: textScale(14),
    color: "#0047AB",
    fontWeight: "bold",
  },
  dateValue: {
    fontSize: textScale(14),
    color: "#333333",
    fontWeight: "500",
  },
  dateFilterContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  dateSelector: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 8,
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
  dropdownIcon: {
    width: 12,
    height: 12,
    tintColor: "#666666",
    transform: [{ rotate: "90deg" }],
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
    paddingVertical: 8,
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
  monthHeaderLeft: {
    flex: 1,
    flexDirection: "column",
    alignItems: "flex-start",
  },
  monthText: {
    fontSize: textScale(16),
    fontWeight: "600",
  },
  tagNoteRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 4,
  },
  tagBox: {
    borderWidth: 1,
    borderRadius: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  tagText: {
    fontSize: textScale(11),
    fontWeight: "600",
  },
  noteText: {
    fontSize: textScale(13),
    fontWeight: "400",
  },
  monthRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  ratioRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  numeratorText: {
    fontSize: textScale(14),
    fontWeight: "400",
  },
  denominatorText: {
    fontSize: textScale(16),
    fontWeight: "bold",
  },
  percentageBox: {
    borderWidth: 1,
    borderRadius: 2,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  percentageText: {
    fontSize: textScale(14),
    fontWeight: "500",
  },
  summaryBox: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 14,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 5,
  },
  summaryLabel: {
    fontSize: textScale(13),
  },
  summaryValue: {
    fontSize: textScale(14),
    fontWeight: "600",
  },
  expandedContent: {
    paddingVertical: 15,
  },
  filterContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  filterScrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  filterBar: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    padding: 3,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    alignItems: "center",
  },
  filterPill: {
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "transparent",
  },
  activeFilterPill: {
    backgroundColor: "#9B86ED",
  },
  filterText: {
    fontSize: textScale(13),
    color: "#999999",
  },
  activeFilterText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  weekSection: {
    marginBottom: 10,
  },
  weekHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    marginTop: 5,
  },
  weekHeaderText: {
    fontSize: textScale(18),
    fontWeight: "bold",
    color: "#333333",
  },
  weekLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E0E0E0",
  },
  dailyItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  dailyItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dayText: {
    fontSize: textScale(15),
    fontWeight: "400",
    width: 60,
  },
  aptStatusBox: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  aptStatusText: {
    fontSize: textScale(13),
    fontWeight: "500",
  },
  itemRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    justifyContent: "flex-end",
  },
  eventText: {
    fontSize: textScale(14),
    fontWeight: "400",
  },
  pointsText: {
    fontSize: textScale(14),
    fontWeight: "500",
  },
  smallChevron: {
    width: 12,
    height: 12,
    tintColor: "#CCCCCC",
    transform: [{ rotate: "90deg" }],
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
});
