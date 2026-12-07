import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";
import React, { useState, useEffect } from "react";
import { Modal, TouchableWithoutFeedback } from "react-native";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { textScale } from "../../../utils/responsiveStyle";
import { imagePath } from "../../../utils/imagePath";
import { AppStorage } from "../../../utils/mmkvStorage";
import { getApiMethod } from "../../../utils/commonFunction";
import { resolveClinicId } from "../../../utils/clinicHelper";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { getTimeBasedHeaderColor } from "../../../utils/timeColorHelper";
import { appColors } from "../../../utils/appColors";
import { useLocalization } from "../../../providers/LocalizationProvider";
import {
  localizeDateString,
  localizeStatusTag,
} from "../../../utils/dateHelpers";

const formatJoiningDate = (dateVal) => {
  if (!dateVal) return "-";
  if (
    typeof dateVal === "string" &&
    (dateVal.includes("Wed") ||
      dateVal.includes("Fri") ||
      dateVal.includes("Sat") ||
      dateVal.includes("Mon") ||
      dateVal.includes("Tue") ||
      dateVal.includes("Thu") ||
      dateVal.includes("Sun"))
  ) {
    return dateVal;
  }
  try {
    const dateObj = new Date(dateVal);
    if (isNaN(dateObj.getTime())) return String(dateVal);

    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const dayOfMonth = dateObj.getDate();
    const dayOfWeek = days[dateObj.getDay()];
    const month = months[dateObj.getMonth()];
    const year = String(dateObj.getFullYear()).slice(-2);

    return `${dayOfMonth} ${dayOfWeek}, ${month} ${year}`;
  } catch (error) {
    return String(dateVal);
  }
};

const formatDetailsByWeek = (rawDetails, monthItem) => {
  let list = [];
  if (Array.isArray(rawDetails) && rawDetails.length > 0) {
    list = rawDetails.map((d, i) => {
      if (!d || typeof d !== "object") {
        return {
          week: `Week ${Math.max(1, 4 - Math.floor(i / 7))}`,
          day: String(d),
          value: "",
          hasDropdown: false,
        };
      }

      let dayLabel = d.day || d.dayText || d.dateText || d.date || "";
      if (!dayLabel && d.date) {
        const dateObj = new Date(d.date);
        if (!isNaN(dateObj.getTime())) {
          const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
          dayLabel = `${dateObj.getDate()} ${days[dateObj.getDay()]}`;
        } else {
          dayLabel = d.date;
        }
      }

      let valueLabel = d.value !== undefined ? String(d.value) : "";
      if (!valueLabel) {
        if (d.apts !== undefined && d.apts !== null) {
          valueLabel = `${d.apts} Apts`;
        } else if (d.points !== undefined && d.points !== null) {
          valueLabel = `${d.points} Pts`;
        }
      }

      let note = d.note || d.reason || d.type || "";
      let rightNote = d.rightNote || d.holidayText || "";
      let isEmergency =
        d.isEmergency || (note && note.toLowerCase().includes("emergency"));
      let isHoliday =
        d.isHoliday ||
        (rightNote && rightNote.toLowerCase().includes("holiday")) ||
        (dayLabel && (dayLabel.includes("Sun") || dayLabel.includes("Sat")));

      let weekName = d.week
        ? d.week.startsWith("Week")
          ? d.week
          : `Week ${d.week}`
        : `Week ${Math.max(1, 4 - Math.floor(i / 7))}`;

      return {
        day: dayLabel,
        value: valueLabel,
        note,
        rightNote,
        isEmergency,
        isHoliday,
        week: weekName,
        hasDropdown: !rightNote && !!valueLabel,
      };
    });
  }
  // No per-day data from the API → show nothing rather than made-up days/points.

  const grouped = {};
  list.forEach((item) => {
    const w = item.week || "Week 1";
    if (!grouped[w]) grouped[w] = [];
    grouped[w].push(item);
  });

  return Object.keys(grouped).map((weekName) => ({
    weekName,
    items: grouped[weekName],
  }));
};

const getItemColors = (item, theme) => {
  const isTargetExceeded =
    item.achieved !== undefined &&
    item.target !== undefined &&
    item.achieved > item.target;
  const isTargetAchieved =
    item.achieved !== undefined &&
    item.target !== undefined &&
    item.achieved >= item.target;

  // 1. Title Color
  let titleColor = theme.text;
  if (isTargetExceeded) {
    titleColor = "#27AE60";
  } else if (item.titleColor) {
    titleColor = item.titleColor;
  }

  // 2. Status Label & Border/Color
  let statusLabel = item.statusLabel;
  if (statusLabel === undefined || statusLabel === null) {
    if (item.notUsing) statusLabel = "Not Using";
    else if (item.onTarget === false) statusLabel = "Not on Target";
    else if (item.onTarget === true) statusLabel = "On Target";
    else statusLabel = null;
  }

  let statusColor = item.statusColor;
  if (!statusColor) {
    if (statusLabel === "Not Using") statusColor = "#E74C3C";
    else if (statusLabel === "Not on Target") statusColor = "#E67E22";
    else if (statusLabel === "On Target" || isTargetExceeded)
      statusColor = "#27AE60";
    else statusColor = "#333333";
  }

  let statusBorder = item.statusBorder || statusColor;

  // 3. Value Color & Badge Color
  let valueColor = theme.text;
  let badgeColor = theme.text;

  if (statusLabel === "Not Using") {
    titleColor = "#E74C3C";
    valueColor = "#E74C3C";
    badgeColor = "#E74C3C";
    statusColor = "#E74C3C";
    statusBorder = "#E74C3C";
  } else if (statusLabel === "Not on Target") {
    titleColor = "#E67E22";
    valueColor = item.isCurrentMonth ? theme.text : "#E67E22";
    badgeColor = item.isCurrentMonth ? theme.text : "#E67E22";
    statusColor = "#E67E22";
    statusBorder = "#E67E22";
  } else if (isTargetExceeded) {
    titleColor = "#27AE60";
    valueColor = "#27AE60";
    badgeColor = "#27AE60";
  } else if (isTargetAchieved && (item.missFeeApplied || item.missFeeStatus)) {
    titleColor = theme.text;
    valueColor = "#0047AB";
    badgeColor = "#0047AB";
  }

  if (item.valueColor) valueColor = item.valueColor;
  if (item.commissionBadgeColor) badgeColor = item.commissionBadgeColor;

  // 4. Miss Fee Status Note & Color
  let missFeeNote = item.missFeeStatus;
  if (!missFeeNote && item.missFeeApplied) {
    missFeeNote = "miss fee applied";
  }

  let missFeeNoteColor = item.missFeeStatusColor;
  if (!missFeeNoteColor && missFeeNote) {
    if (missFeeNote.toLowerCase().includes("reset")) {
      missFeeNoteColor = "#666666";
    } else if (statusLabel === "Not Using") {
      missFeeNoteColor = "#E74C3C";
    } else if (statusLabel === "Not on Target") {
      missFeeNoteColor = "#E67E22";
    } else if (item.missFeeApplied) {
      missFeeNoteColor = "#E74C3C";
    } else {
      missFeeNoteColor = "#666666";
    }
  }

  return {
    titleColor,
    statusLabel,
    statusColor,
    statusBorder,
    valueColor,
    badgeColor,
    missFeeNote,
    missFeeNoteColor,
  };
};

const Target = ({ navigation }) => {
  const [selectedTab, setSelectedTab] = useState("Target");
  const [selectedMonthDetail, setSelectedMonthDetail] = useState(null);
  const [isInfoVisible, setIsInfoVisible] = useState(false);
  const { colorScheme, headerColor } = useAppCommonDataProvider();
  const effectiveHeaderColor = headerColor || getTimeBasedHeaderColor();
  const { t } = useLocalization();

  const [monthlyData, setMonthlyData] = useState([]);
  const [missFeeData, setMissFeeData] = useState([]);
  const [rawData, setRawData] = useState("");
  const [joiningDate, setJoiningDate] = useState("-");
  const [missFeeLoaded, setMissFeeLoaded] = useState(false);
  const [missFeeMeta, setMissFeeMeta] = useState(null);

  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const isJustDark = colorScheme === "justDark";

  const theme = {
    background: isJustDark ? "#000000" : isDark ? appColors.black : "#FFFFFF",
    cardBackground: isJustDark
      ? "#121212"
      : isDark
      ? appColors.darkGray
      : "#FFFFFF",
    cardBorder: isJustDark ? "#262626" : isDark ? "#3A3A3A" : "#F0F0F0",
    text: isDark ? "#FFFFFF" : "#333333",
    textSecondary: isDark ? "#CCCCCC" : "#333333",
    textMuted: isDark ? "#999999" : "#666666",
    border: isDark ? "#333333" : "#E0E0E0",
    divider: isDark ? "#222222" : "#F0F0F0",
  };

  useEffect(() => {
    fetchTargetData("target");
  }, []);

  // Miss fee tab uses the same endpoint with view=missFee; load it the first time the tab opens.
  useEffect(() => {
    if (selectedTab === "Miss Fee" && !missFeeLoaded) {
      fetchTargetData("missFee");
    }
  }, [selectedTab, missFeeLoaded]);

  // API: GET /dashboard/target-history?clinicId=&view=target|missFee
  const fetchTargetData = async (view = "target") => {
    try {
      const clinicId = await resolveClinicId();
      if (clinicId) {
        const res = await getApiMethod(
          `/dashboard/target-history?clinicId=${encodeURIComponent(clinicId)}&view=${view}`
        );
        console.log(`Target History API (${view}):`, res);

        let data = res?.data || res;
        setRawData(JSON.stringify(data, null, 2));
        if (typeof data === "string") {
          try {
            data = JSON.parse(data);
          } catch (e) {}
        }

        const joiningDateVal =
          data?.dateOfJoiningDisplay ||
          res?.dateOfJoiningDisplay ||
          data?.dateOfJoining ||
          res?.dateOfJoining ||
          data?.joiningDate ||
          res?.joiningDate ||
          data?.doj ||
          res?.doj ||
          res?.joining_date ||
          data?.joining_date ||
          res?.date_of_joining ||
          data?.date_of_joining ||
          res?.createdAt ||
          data?.createdAt ||
          res?.created_at ||
          data?.created_at;

        if (joiningDateVal) {
          setJoiningDate(formatJoiningDate(joiningDateVal));
        } else {
          try {
            const info = await AppStorage.getInfo();
            const profile = info
              ? typeof info === "string"
                ? JSON.parse(info)
                : info
              : null;
            const profileJoiningDate =
              profile?.joiningDate ||
              profile?.dateOfJoining ||
              profile?.doj ||
              profile?.joining_date ||
              profile?.date_of_joining ||
              profile?.createdAt ||
              profile?.created_at;
            if (profileJoiningDate) {
              setJoiningDate(formatJoiningDate(profileJoiningDate));
            }
          } catch (e) {
            console.log("Error reading profile for DOJ:", e);
          }
        }

        let rawMonths = [];
        if (Array.isArray(data?.months)) {
          rawMonths = data.months;
        } else if (Array.isArray(res?.months)) {
          rawMonths = res.months;
        } else if (Array.isArray(data)) {
          rawMonths = data;
        } else if (data && typeof data === "object") {
          if (Array.isArray(data.data)) {
            rawMonths = data.data;
          } else if (Array.isArray(data.targetHistory)) {
            rawMonths = data.targetHistory;
          } else {
            for (const key in data) {
              if (Array.isArray(data[key])) {
                rawMonths = data[key];
                break;
              }
            }
          }
        }

        const mapItem = (item) => {
          if (!item || typeof item !== "object")
            return { monthKey: String(item), rowLabel: String(item) };

          const monthKey =
            item.monthName && item.year
              ? `${item.monthName}_${item.year}`
              : item.rowLabel || item.monthName || String(item);

          const monthTitle =
            item.rowLabel ||
            (item.monthName
              ? `${item.monthName}${
                  item.joiningDayName
                    ? " - " +
                      item.joiningDayName +
                      " " +
                      (item.joiningDay !== undefined ? item.joiningDay : "")
                    : ""
                }`
              : item.period ||
                item.date ||
                item.title ||
                item.name ||
                JSON.stringify(item));

          const valueDisplay =
            item.valueDisplay ||
            (item.achieved !== undefined && item.target !== undefined
              ? `${item.achieved}/${item.target}`
              : item.achieved !== undefined && item.total !== undefined
              ? `${item.achieved}/${item.total}`
              : "0/0");

          const commissionDisplay =
            item.commissionRateDisplay ||
            (item.commissionRate !== undefined
              ? `${item.commissionRate}%`
              : item.percentage || item.percent || "0%");

          const statusLabelText =
            item.statusLabel !== undefined
              ? item.statusLabel
              : item.notUsing
              ? "Not Using"
              : item.onTarget === false
              ? "Not on Target"
              : item.onTarget === true
              ? "On Target"
              : null;

          const missFeeStatusText =
            item.missFeeStatus ||
            (item.missFeeApplied ? "miss fee applied" : null);

          let rawDetails = item.details || item.days || item.events || [];
          let weeksData = formatDetailsByWeek(rawDetails, item);

          return {
            ...item,
            monthKey,
            rowLabel: monthTitle,
            valueDisplay,
            commissionRateDisplay: commissionDisplay,
            statusLabel: statusLabelText,
            statusColor:
              item.statusColor ||
              (statusLabelText === "Not Using"
                ? "#E74C3C"
                : statusLabelText === "Not on Target"
                ? "#E67E22"
                : "#27AE60"),
            statusBorder:
              item.statusBorder ||
              item.statusColor ||
              (statusLabelText === "Not Using"
                ? "#E74C3C"
                : statusLabelText === "Not on Target"
                ? "#E67E22"
                : "#27AE60"),
            missFeeStatus: missFeeStatusText,
            missFeeStatusColor:
              item.missFeeStatusColor ||
              (missFeeStatusText && missFeeStatusText.includes("reset")
                ? "#666666"
                : statusLabelText === "Not Using"
                ? "#E74C3C"
                : "#E67E22"),
            weeksData,
          };
        };

        const mappedAll = Array.isArray(rawMonths)
          ? rawMonths.map(mapItem)
          : [];
        if (view === "missFee") {
          setMissFeeData(mappedAll);
          setMissFeeLoaded(true);
          const src = data && typeof data === "object" && !Array.isArray(data) ? data : {};
          const used =
            src?.missFeeRemoval?.used ?? src?.removeRequestsUsed ?? src?.removalRequestsUsed;
          const limit =
            src?.missFeeRemoval?.limit ?? src?.removeRequestsLimit ?? src?.removalRequestsLimit;
          setMissFeeMeta(
            used !== undefined && limit !== undefined ? { used, limit } : null
          );
        } else {
          setMonthlyData(mappedAll);
        }
      }
    } catch (error) {
      console.log("Error fetching target data:", error);
    }
  };

  const currentData = selectedTab === "Target" ? monthlyData : missFeeData;

  const MONTH_NAMES = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
  const getMonthNumYear = (item) => {
    let monthNum = Number(item?.monthNum ?? item?.monthNumber ?? item?.month);
    if (!Number.isFinite(monthNum) || monthNum < 1 || monthNum > 12) {
      const name = String(item?.monthName || item?.rowLabel || "").toLowerCase();
      const idx = MONTH_NAMES.findIndex((m) => name.includes(m));
      monthNum = idx >= 0 ? idx + 1 : null;
    }
    let year = Number(item?.year);
    if (!Number.isFinite(year)) year = new Date().getFullYear();
    return { monthNum, year };
  };

  // Per-day breakdown comes from GET /dashboard/appointments-detail/{month}/{year}?clinicId=
  // when target-history doesn't include it.
  const handleMonthPress = async (item) => {
    setSelectedMonthDetail(item);
    if (Array.isArray(item?.weeksData) && item.weeksData.length > 0) return;

    try {
      const clinicId = await resolveClinicId();
      const { monthNum, year } = getMonthNumYear(item);
      if (!clinicId || !monthNum) return;
      const res = await getApiMethod(
        `/dashboard/appointments-detail/${monthNum}/${year}?clinicId=${encodeURIComponent(clinicId)}`
      );
      const d = res?.data || {};
      let raw = Array.isArray(d) ? d : d.details || d.days || d.weeks || d.events || [];
      // Flatten [{week, days: [...]}] into day rows carrying their week.
      if (Array.isArray(raw) && raw[0] && Array.isArray(raw[0].days)) {
        raw = raw.flatMap((w) => (w.days || []).map((day) => ({ week: w.week, ...day })));
      }
      const weeksData = formatDetailsByWeek(raw, item);
      setSelectedMonthDetail((prev) =>
        prev && prev.monthKey === item.monthKey ? { ...prev, weeksData } : prev
      );
    } catch (e) {
      console.log("Error fetching target month detail:", e);
    }
  };

  const handleBackPress = () => {
    if (selectedMonthDetail) {
      setSelectedMonthDetail(null);
    } else {
      navigation?.goBack();
    }
  };

  return (
    <ScreenWrapper statusBarColor={effectiveHeaderColor}>
      {/* App Theme Header */}
      <View style={[styles.header, { backgroundColor: effectiveHeaderColor }]}>
        <TouchableOpacity style={styles.headerLeft} onPress={handleBackPress}>
          <Image
            source={imagePath.back}
            style={styles.backArrowIcon}
            resizeMode="contain"
          />
          <Text style={styles.headerTitle}>
            {selectedMonthDetail
              ? localizeDateString(
                  selectedMonthDetail.monthName ||
                    selectedMonthDetail.rowLabel.split(" ")[0],
                  t
                ) || t("translation.target") || "Target"
              : selectedTab === "Miss Fee"
              ? t("translation.missFee") || "Miss fee"
              : t("translation.target") || "Target"}
          </Text>
        </TouchableOpacity>

        <View style={styles.headerRightRow}>
          {selectedMonthDetail && (
            <View style={styles.headerRightBadge}>
              <Text style={styles.headerBadgeText}>
                {selectedMonthDetail.valueDisplay ||
                  `${selectedMonthDetail.achieved || 0}/ ${
                    selectedMonthDetail.target || 28
                  }`}
              </Text>
            </View>
          )}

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
      </View>

      {/* Target Info Modal */}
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
                  { backgroundColor: theme.cardBackground },
                ]}
              >
                {/* Modal Top Bar */}
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>
                    {t("translation.target") || "Target"}
                  </Text>
                  <View style={styles.goalBadge}>
                    <Text style={styles.goalBadgeText}>✓ {t("translation.goal") || "Goal"} - 1</Text>
                  </View>
                </View>

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ paddingBottom: 20 }}
                >
                  <Text
                    style={[
                      styles.modalDescription,
                      { color: theme.textSecondary },
                    ]}
                  >
                    {t("translation.goalDescription1") || `Yes you are on Goal 1,\nand we are excited for you to keep climbing the ladder achieving your goals.`}
                  </Text>

                  <Text
                    style={[
                      styles.modalDescription,
                      { color: theme.textSecondary, marginBottom: 20 },
                    ]}
                  >
                    {t("translation.goalDescription2") || `Your Goals shall be represented in the form of targets with a discounted commission of 5% as Standard.`}
                  </Text>

                  {/* Section 1: Target Objectives */}
                  <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>
                      {t("translation.targetObjectives") || "Target Objectives"}
                    </Text>
                    <View style={styles.infoDot} />
                  </View>

                  <View style={styles.objectivesContainer}>
                    <View style={styles.objectiveItem}>
                      <View
                        style={[styles.colorBox, { backgroundColor: "#FF3B30" }]}
                      />
                      <View
                        style={[
                          styles.objectiveLabelBox,
                          { borderColor: "#FF3B30", backgroundColor: "#FFF0F0" },
                        ]}
                      >
                        <Text
                          style={[styles.objectiveLabel, { color: "#FF3B30" }]}
                        >
                          {t("translation.notUsing") || "Not Using"}
                        </Text>
                      </View>
                      <Text style={styles.objectiveValue}>
                        <Text style={{ color: "#FF3B30" }}>13</Text>
                        <Text style={{ color: "#FF3B30", fontWeight: "bold" }}>
                          /28
                        </Text>
                      </Text>
                    </View>

                    <View style={styles.objectiveItem}>
                      <View
                        style={[styles.colorBox, { backgroundColor: "#FF9500" }]}
                      />
                      <View
                        style={[
                          styles.objectiveLabelBox,
                          { borderColor: "#FF9500", backgroundColor: "#FFF8F0" },
                        ]}
                      >
                        <Text
                          style={[styles.objectiveLabel, { color: "#FF9500" }]}
                        >
                          {t("translation.notOnTarget") || "Not on Target"}
                        </Text>
                      </View>
                      <Text style={styles.objectiveValue}>
                        <Text style={{ color: "#FF9500" }}>20</Text>
                        <Text style={{ color: "#FF9500", fontWeight: "bold" }}>
                          /28
                        </Text>
                      </Text>
                    </View>

                    <View style={styles.objectiveItem}>
                      <View
                        style={[styles.colorBox, { backgroundColor: "#007AFF" }]}
                      />
                      <View
                        style={[
                          styles.objectiveLabelBox,
                          { borderColor: "#007AFF", backgroundColor: "#F0F6FF" },
                        ]}
                      >
                        <Text
                          style={[styles.objectiveLabel, { color: "#007AFF" }]}
                        >
                          {t("translation.onTarget") || "On Target"}
                        </Text>
                      </View>
                      <Text style={styles.objectiveValue}>
                        <Text style={{ color: "#007AFF", fontWeight: "bold" }}>
                          28/28
                        </Text>
                      </Text>
                    </View>

                    <View style={styles.objectiveItem}>
                      <View
                        style={[styles.colorBox, { backgroundColor: "#34C759" }]}
                      />
                      <View
                        style={[
                          styles.objectiveLabelBox,
                          { borderColor: "#34C759", backgroundColor: "#F0FFF4" },
                        ]}
                      >
                        <Text
                          style={[styles.objectiveLabel, { color: "#34C759" }]}
                        >
                          {t("translation.bestPerformer") || "Best Performer"}
                        </Text>
                      </View>
                      <Text style={styles.objectiveValue}>
                        <Text style={{ color: "#34C759" }}>29</Text>
                        <Text style={{ color: "#34C759", fontWeight: "bold" }}>
                          /28
                        </Text>
                      </Text>
                    </View>
                  </View>

                  {/* Section 2: Miss Fee */}
                  <View style={[styles.sectionHeader, { marginTop: 20 }]}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>
                      {t("translation.missFee") || "Miss Fee"}
                    </Text>
                    <View style={styles.infoDot} />
                  </View>

                  <View style={styles.missFeeGrid}>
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

                  {/* Section 3: Allowance System */}
                  <View style={[styles.sectionHeader, { marginTop: 20 }]}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>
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
                  </View>

                  <Text
                    style={[
                      styles.modalDescription,
                      { color: theme.textSecondary, marginBottom: 10 },
                    ]}
                  >
                    {t("translation.allowanceDescription") || "An Allowance can erase your miss fee at any given point in time & can reset your miss fee comission"}
                  </Text>
                </ScrollView>

                {/* Close Button */}
                <TouchableOpacity
                  style={styles.modalCloseBtn}
                  onPress={() => setIsInfoVisible(false)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.modalCloseBtnText}>{t("translation.gotIt") || "Got It"}</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* VIEW 1: TARGET DETAIL PAGE (when a month is selected) */}
      {selectedMonthDetail ? (
        <View style={{ flex: 1, backgroundColor: theme.background }}>
          {/* Top Filter Bar */}
          <View
            style={[
              styles.filterBar,
              {
                backgroundColor: theme.cardBackground,
                borderBottomColor: theme.border,
              },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.filterDropdown,
                styles.filterDropdownMonth,
                { borderColor: theme.border },
              ]}
            >
              <Text
                style={[styles.filterText, { color: theme.text }]}
                numberOfLines={1}
              >
                {selectedMonthDetail.monthName || ""}, {String(selectedMonthDetail.year || new Date().getFullYear()).slice(-2)}
              </Text>
              <Text style={styles.dropdownArrow}>∨</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterDropdown, { borderColor: theme.border }]}
            >
              <Text
                style={[styles.filterText, { color: theme.text }]}
                numberOfLines={1}
              >
                {t("translation.filter") || "Filter"}
              </Text>
              <Text style={styles.dropdownArrow}>∨</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.filterDropdown, { borderColor: theme.border }]}
            >
              <Text
                style={[styles.filterText, { color: theme.text }]}
                numberOfLines={1}
              >
                {t("translation.sort") || "Sort"}
              </Text>
              <Text style={styles.dropdownArrow}>∨</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingBottom: 90 }}
          >
            <View style={styles.monthlyDataContainer}>
              {/* Render Month Card matching reference UI design */}
              {(() => {
                const colors = getItemColors(selectedMonthDetail, theme);
                return (
                  <View style={styles.monthItem}>
                    <View style={styles.dashedDivider} />
                    <View style={[styles.monthHeader, styles.noBottomBorder]}>
                      <View style={styles.monthTitleRow}>
                        <Text
                          style={[styles.monthText, { color: colors.titleColor }]}
                        >
                          {localizeDateString(selectedMonthDetail.rowLabel, t)}
                        </Text>
                        <View style={styles.rightContent}>
                          <Text
                            style={[
                              styles.valueTextMain,
                              { color: colors.valueColor },
                            ]}
                          >
                            {selectedMonthDetail.valueDisplay}
                          </Text>
                          <View
                            style={[
                              styles.percentageBox,
                              { borderColor: colors.badgeColor },
                            ]}
                          >
                            <Text
                              style={[
                                styles.percentageText,
                                { color: colors.badgeColor },
                              ]}
                            >
                              {selectedMonthDetail.commissionRateDisplay}
                            </Text>
                          </View>
                        </View>
                      </View>

                      {(colors.statusLabel || colors.missFeeNote) && (
                        <View style={styles.statusRow}>
                          {colors.statusLabel ? (
                            <View
                              style={[
                                styles.statusTag,
                                { borderColor: colors.statusBorder },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.statusTagText,
                                  { color: colors.statusColor },
                                ]}
                              >
                                {colors.statusLabel}
                              </Text>
                            </View>
                          ) : (
                            <View />
                          )}

                          {colors.missFeeNote ? (
                            <Text
                              style={[
                                styles.noteText,
                                { color: colors.missFeeNoteColor },
                              ]}
                            >
                              {colors.missFeeNote}
                            </Text>
                          ) : null}
                        </View>
                      )}
                    </View>
                    <View style={styles.dashedDivider} />
                  </View>
                );
              })()}

              {/* Grouped Week Details matching specific month's dynamic calendar dates & values */}
              {selectedMonthDetail.weeksData &&
                selectedMonthDetail.weeksData.map((weekGroup, wIdx) => (
                  <View key={wIdx} style={styles.weekGroup}>
                    <View style={styles.weekHeaderRow}>
                      <Text
                        style={[
                          styles.weekHeaderText,
                          { color: theme.text },
                        ]}
                      >
                        {localizeDateString(weekGroup.weekName, t)}
                      </Text>
                      <View
                        style={[
                          styles.weekHeaderLine,
                          { backgroundColor: theme.border },
                        ]}
                      />
                    </View>

                    <View style={styles.dailyDetails}>
                      {weekGroup.items.map((detail, detailIndex) => (
                        <View key={detailIndex} style={styles.dailyItem}>
                          <View style={styles.dayLeftRow}>
                            <Text
                              style={[
                                styles.dayText,
                                {
                                  color: detail.isEmergency
                                    ? "#E74C3C"
                                    : theme.textSecondary,
                                },
                              ]}
                            >
                              {localizeDateString(detail.day, t)}
                            </Text>
                            {detail.note ? (
                              <Text style={styles.noteCenterText}>
                                {detail.note}
                              </Text>
                            ) : null}
                          </View>

                          {detail.hasDropdown ? (
                            <TouchableOpacity
                              style={[
                                styles.pointsBox,
                                { borderColor: theme.border },
                              ]}
                              activeOpacity={0.7}
                            >
                              <Text
                                style={[
                                  styles.pointsText,
                                  { color: theme.text },
                                ]}
                              >
                                {detail.value}
                              </Text>
                              <Text style={styles.pointsDropdownArrow}>∨</Text>
                            </TouchableOpacity>
                          ) : detail.rightNote ? (
                            <Text
                              style={[
                                styles.rightHolidayText,
                                {
                                  color: detail.isEmergency
                                    ? "#E74C3C"
                                    : detail.rightNote.includes("default")
                                    ? "#999999"
                                    : "#E67E22",
                                },
                              ]}
                            >
                              {detail.rightNote}
                            </Text>
                          ) : (
                            <Text
                              style={[
                                styles.valueText,
                                { color: theme.text },
                              ]}
                            >
                              {detail.value}
                            </Text>
                          )}
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
            </View>
          </ScrollView>
        </View>
      ) : (
        /* VIEW 2: MAIN TARGET OVERVIEW LIST */
        <ScrollView
          style={[styles.container, { backgroundColor: theme.background }]}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          {/* Date Row */}
          <View style={[styles.dateRow, { borderBottomColor: theme.border }]}>
            <Text style={styles.dateLabel}>{t("translation.dateOfJoining") || "Date of joining"}</Text>
            <Text style={[styles.dateValue, { color: theme.textSecondary }]}>
              {localizeDateString(joiningDate, t)}
            </Text>
          </View>

          {/* Tab Selector */}
          <View
            style={[
              styles.tabContainer,
              {
                backgroundColor: theme.cardBackground,
                borderColor: theme.border,
              },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.tabButton,
                selectedTab === "Target" && styles.activeTabButton,
              ]}
              onPress={() => setSelectedTab("Target")}
            >
              <Text
                style={[
                  styles.tabButtonText,
                  selectedTab === "Target" && styles.activeTabButtonText,
                ]}
              >
                {t("translation.target") || "Target"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.tabButton,
                selectedTab === "Miss Fee" && styles.activeTabButton,
              ]}
              onPress={() => setSelectedTab("Miss Fee")}
            >
              <Text
                style={[
                  styles.tabButtonText,
                  selectedTab === "Miss Fee" && styles.activeTabButtonText,
                ]}
              >
                {t("translation.missFee") || "Miss fee"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Monthly Data List */}
          <View style={styles.monthlyDataContainer}>
            {currentData.map((item, index) => {
              const colors = getItemColors(item, theme);
              const isDashedRow = (row) =>
                !!row && (row.isCurrentMonth || row.isDashed || selectedTab === "Miss Fee");
              const isDashed = isDashedRow(item);
              // The previous dashed row already drew a dashed line below itself; don't draw a second one on top.
              const showTopDashed = isDashed && !isDashedRow(currentData[index - 1]);

              return (
                <View key={item.monthKey || index} style={styles.monthItem}>
                  {showTopDashed && <View style={styles.dashedDivider} />}

                  <TouchableOpacity
                    style={[
                      styles.monthHeader,
                      isDashed
                        ? styles.noBottomBorder
                        : { borderBottomColor: theme.divider },
                    ]}
                    onPress={() => handleMonthPress(item)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.monthTitleRow}>
                      <Text
                        style={[styles.monthText, { color: colors.titleColor }]}
                      >
                        {localizeDateString(item.rowLabel, t)}
                      </Text>
                      <View style={styles.rightContent}>
                        <Text
                          style={[
                            styles.valueTextMain,
                            { color: colors.valueColor },
                          ]}
                        >
                          {item.valueDisplay}
                        </Text>
                        <View
                          style={[
                            styles.percentageBox,
                            { borderColor: colors.badgeColor },
                          ]}
                        >
                          <Text
                            style={[
                              styles.percentageText,
                              { color: colors.badgeColor },
                            ]}
                          >
                            {item.commissionRateDisplay}
                          </Text>
                        </View>
                      </View>
                    </View>

                    {(colors.statusLabel || colors.missFeeNote) && (
                      <View style={styles.statusRow}>
                        {colors.statusLabel ? (
                          <View
                            style={[
                              styles.statusTag,
                              { borderColor: colors.statusBorder },
                            ]}
                          >
                            <Text
                              style={[
                                styles.statusTagText,
                                { color: colors.statusColor },
                              ]}
                            >
                              {localizeStatusTag(colors.statusLabel, t)}
                            </Text>
                          </View>
                        ) : (
                          <View />
                        )}

                        {colors.missFeeNote ? (
                          <Text
                            style={[
                              styles.noteText,
                              { color: colors.missFeeNoteColor },
                            ]}
                          >
                            {localizeStatusTag(colors.missFeeNote, t)}
                          </Text>
                        ) : null}
                      </View>
                    )}
                  </TouchableOpacity>

                  {/* Special Remove Miss Fee Request Box for Miss Fee Tab */}
                  {selectedTab === "Miss Fee" && index === 0 && (
                    <View style={styles.removeRequestContainer}>
                      <TouchableOpacity
                        style={styles.removeRequestBtn}
                        activeOpacity={0.8}
                        onPress={() =>
                          navigation?.navigate("RequestAgent", {
                            preselectIssue: "Request to eliminate miss fee",
                          })
                        }
                      >
                        <Text style={styles.undoIcon}>⟲</Text>
                        <Text style={styles.removeRequestText}>
                          {t("translation.requestToRemoveMissFee") || "Request to remove Miss Fee"}
                          {missFeeMeta ? ` - ${missFeeMeta.used}/${missFeeMeta.limit}` : ""}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {isDashed && <View style={styles.dashedDivider} />}
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}
    </ScreenWrapper>
  );
};

export default Target;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: appColors.brown,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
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
  },
  headerRightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerRightBadge: {
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.6)",
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  headerBadgeText: {
    color: "#FFFFFF",
    fontSize: textScale(14),
    fontWeight: "bold",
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
    alignItems: "center",
    justifyContent: "center",
  },
  infoCircleText: {
    fontSize: textScale(13),
    color: "#FFFFFF",
    fontWeight: "bold",
    fontStyle: "italic",
    textAlign: "center",
    marginTop: -1,
  },
  filterBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    gap: 6,
  },
  filterDropdown: {
    borderWidth: 1,
    borderColor: "#CCCCCC",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flex: 1,
  },
  filterDropdownMonth: {
    flex: 1.4,
  },
  filterText: {
    fontSize: textScale(12),
    color: "#333333",
    fontWeight: "500",
    flexShrink: 1,
  },
  dropdownArrow: {
    fontSize: textScale(10),
    color: "#666666",
    marginLeft: 2,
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
    fontSize: textScale(15),
    color: "#0047AB",
    fontWeight: "700",
  },
  dateValue: {
    fontSize: textScale(14),
    color: "#333333",
    fontWeight: "600",
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    marginHorizontal: 70,
    marginVertical: 16,
    padding: 3,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 22,
    alignItems: "center",
  },
  activeTabButton: {
    backgroundColor: "#9B86ED",
  },
  tabButtonText: {
    fontSize: textScale(15),
    color: "#888888",
    fontWeight: "500",
  },
  activeTabButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  monthlyDataContainer: {
    paddingHorizontal: 20,
  },
  monthItem: {
    marginBottom: 0,
  },
  dashedDivider: {
    height: 1,
    borderWidth: 1,
    borderColor: "#CCCCCC",
    borderStyle: "dashed",
    marginVertical: 4,
  },
  monthHeader: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  noBottomBorder: {
    borderBottomWidth: 0,
  },
  monthTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  monthText: {
    fontSize: textScale(15),
    fontWeight: "600",
  },
  rightContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  valueTextMain: {
    fontSize: textScale(15),
    fontWeight: "bold",
  },
  percentageBox: {
    borderWidth: 1,
    borderRadius: 3,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  percentageText: {
    fontSize: textScale(13),
    fontWeight: "600",
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },
  statusTag: {
    borderWidth: 1,
    borderRadius: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  statusTagText: {
    fontSize: textScale(12),
    fontWeight: "500",
  },
  noteText: {
    fontSize: textScale(13),
    fontWeight: "400",
  },
  removeRequestContainer: {
    backgroundColor: "#F0F4F9",
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginVertical: 8,
    borderRadius: 6,
    alignItems: "center",
  },
  removeRequestBtn: {
    backgroundColor: "#0047AB",
    borderRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  undoIcon: {
    color: "#FFFFFF",
    fontSize: textScale(14),
    fontWeight: "bold",
  },
  removeRequestText: {
    color: "#FFFFFF",
    fontSize: textScale(13),
    fontWeight: "600",
    textDecorationLine: "underline",
    fontStyle: "italic",
  },
  weekGroup: {
    marginTop: 10,
    marginBottom: 10,
  },
  weekHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  weekHeaderText: {
    fontSize: textScale(14),
    fontWeight: "bold",
    color: "#333333",
    marginRight: 10,
  },
  weekHeaderLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E0E0E0",
  },
  dailyDetails: {
    gap: 6,
  },
  dailyItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },
  dayLeftRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  dayText: {
    fontSize: textScale(14),
    color: "#333333",
    fontWeight: "500",
  },
  noteCenterText: {
    fontSize: textScale(13),
    color: "#E74C3C",
    fontWeight: "400",
  },
  pointsBox: {
    borderWidth: 1,
    borderColor: "#CCCCCC",
    borderRadius: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  pointsText: {
    fontSize: textScale(13),
    color: "#333333",
    fontWeight: "500",
  },
  pointsDropdownArrow: {
    fontSize: textScale(10),
    color: "#666666",
  },
  rightHolidayText: {
    fontSize: textScale(13),
    color: "#888888",
    fontWeight: "400",
  },
  valueText: {
    fontSize: textScale(14),
    fontWeight: "500",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  modalContent: {
    width: "100%",
    maxHeight: "82%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: textScale(22),
    fontWeight: "bold",
    color: "#333333",
  },
  goalBadge: {
    backgroundColor: "#7D6EF4",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  goalBadgeText: {
    color: "#FFFFFF",
    fontSize: textScale(13),
    fontWeight: "700",
  },
  modalDescription: {
    fontSize: textScale(14),
    color: "#444444",
    lineHeight: 21,
    marginBottom: 16,
  },
  boldText: {
    fontWeight: "bold",
    color: "#222222",
  },
  underlinedText: {
    textDecorationLine: "underline",
    fontWeight: "600",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
    gap: 6,
  },
  sectionTitle: {
    fontSize: textScale(16),
    fontWeight: "bold",
    color: "#222222",
  },
  infoDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: appColors.brown,
  },
  objectivesContainer: {
    gap: 10,
    marginBottom: 8,
  },
  objectiveItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 2,
  },
  colorBox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    marginRight: 10,
  },
  objectiveLabelBox: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginRight: "auto",
  },
  objectiveLabel: {
    fontSize: textScale(13),
    fontWeight: "600",
  },
  objectiveValue: {
    fontSize: textScale(15),
  },
  missFeeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 8,
  },
  missFeeItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FAF9FE",
    borderWidth: 1,
    borderColor: "#EBE6F8",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  missFeeLabel: {
    fontSize: textScale(12),
    color: "#666666",
    fontWeight: "500",
  },
  missFeeBox: {
    backgroundColor: "#FFF0F6",
    borderWidth: 1,
    borderColor: "#FFD6E7",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  missFeeValue: {
    fontSize: textScale(12),
    color: "#D63384",
    fontWeight: "700",
  },
  allowanceBadge: {
    borderWidth: 1,
    borderColor: "#CCCCCC",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 2,
    backgroundColor: "#F8F8F8",
    marginLeft: 8,
  },
  allowanceBadgeText: {
    fontSize: textScale(13),
    color: "#333333",
    fontWeight: "bold",
  },
  modalCloseBtn: {
    backgroundColor: appColors.brown,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 16,
  },
  modalCloseBtnText: {
    color: "#FFFFFF",
    fontSize: textScale(16),
    fontWeight: "600",
  },
});
