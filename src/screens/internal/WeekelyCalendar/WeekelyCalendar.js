import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { imagePath } from "../../../utils/imagePath";
import { useNavigation } from "@react-navigation/native";
import { format, addDays, startOfWeek } from "date-fns";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { appColors } from "../../../utils/appColors";
import { textScale } from "../../../utils/responsiveStyle";
import { useDispatch, useSelector } from "react-redux";
import { getWeeklyCalConfirmedHit, getWeeklyCalActivityHit } from "../../../features/calendar/calendarSlice";
import CustomLoader from "../../../components/customLoader";
import { useLocalization } from "../../../providers/LocalizationProvider";

import { getTimeBasedHeaderColor } from "../../../utils/timeColorHelper";

const WeekelyCalendar = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { colorScheme, headerColor } = useAppCommonDataProvider();
  const effectiveHeaderColor = headerColor || getTimeBasedHeaderColor();
  const { t } = useLocalization();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const backgroundColor = effectiveHeaderColor; // Dynamic header background color
  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const pageBg = colorScheme === "justDark" ? "#000000" : isDark ? "#1A1A1A" : "#FFFFFF";

  const daysAbbreviation = ["S", "M", "T", "W", "T", "F", "S"];
  const excludeDays = [3, 5]; // Exclude Monday and Wednesday

  const daysInWeek = daysAbbreviation.map((day, index) => {
    const currentDate = addDays(startOfWeek(selectedDate), index);
    const isDayOff = excludeDays.includes(index);

    // Indicator mapping matching screenshot:
    // S: '=', M: '-', T: '=', W: '-', T: '=', F: '', S: ''
    let lineIndicator = "";
    if (index === 0 || index === 2 || index === 4) {
      lineIndicator = "=";
    } else if (index === 1 || index === 3) {
      lineIndicator = "-";
    }

    // Color mapping matching screenshot:
    // M (index 1): Red
    // T (index 4): Green
    // F (index 5): Orange
    // S (index 6): Grey
    let dateColor = null;
    if (index === 1) {
      dateColor = "#FF5A5F";
    } else if (index === 4) {
      dateColor = "#8BC34A";
    } else if (index === 5) {
      dateColor = "#FFA726";
    } else if (index === 6) {
      dateColor = "#A0A0A0";
    }

    return { day, date: currentDate, isDayOff, lineIndicator, dateColor };
  });

  const selectedClinicObj = useSelector((state) => state?.clinic?.selectedClinic || state?.Clinic?.clinicData || state?.Clinic || {});
  const clinicData = selectedClinicObj?.clinicData || selectedClinicObj;

  const clinicId = clinicData?.id;
  const clinicName = clinicData?.clinicName || "Timeless astetics Clinic";

  // Fetch data whenever selectedDate or clinicId changes
  useEffect(() => {
    if (clinicId && selectedDate) {
      const dateFormatted = format(selectedDate, "yyyy-MM-dd");
      dispatch(
        getWeeklyCalConfirmedHit({ id: clinicId, date: dateFormatted })
      );
      dispatch(
        getWeeklyCalActivityHit({ id: clinicId, date: dateFormatted })
      );
    }
  }, [selectedDate, clinicId, dispatch]);

  const {
    data: weekData,
    isLoading: weekIsLoading,
    isError: weekIsError,
  } = useSelector((state) => state?.calendar?.weeklyActivity || state?.getWeeklyCalActivity || {});



  return (
    <ScreenWrapper statusBarColor={backgroundColor}>
      <View style={{ flex: 1, backgroundColor: pageBg }}>
        {/* Header + week strip stay fixed under the status bar; only the slots scroll */}
        {/* Header */}
        <View
          style={[styles.headerContainer, { backgroundColor: backgroundColor }]}
        >
          <TouchableOpacity 
            style={styles.headerLeft}
            onPress={() => navigation.goBack()}
          >
            <Image source={imagePath.back} style={styles.backButtonIcon} />
            <Text style={styles.headerTitle}>
              {format(selectedDate, "MMMM")}
            </Text>
          </TouchableOpacity>

          <View style={styles.headerRight}>
            <TouchableOpacity
              onPress={() => {
                navigation?.navigate("WeekelyCalendar");
              }}
            >
              <Image source={imagePath.circle} style={{ width: 24, height: 24, tintColor: "#FFFFFF" }} resizeMode="contain" />
            </TouchableOpacity>
            <Image
              source={imagePath.calendar}
              style={{ width: 24, height: 24, tintColor: "#FFFFFF" }}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* Days of Week Calendar */}
        <View style={styles.calendarContainer}>
          <View
            style={[styles.daysContainer, { backgroundColor: backgroundColor }]}
          >
            {daysInWeek.map((dayInfo, index) => {
              const isSelected = format(dayInfo.date, "yyyy-MM-dd") === format(selectedDate, "yyyy-MM-dd");
              return (
                <TouchableOpacity
                  key={index}
                  style={styles.dayContainer}
                  onPress={() => setSelectedDate(dayInfo.date)}
                >
                  <Text
                    style={[
                      styles.dayText,
                      dayInfo.isDayOff && styles.dayOffText,
                    ]}
                  >
                    {dayInfo.day}
                  </Text>
                  <View style={styles.dateContainer}>
                    <View style={[
                      styles.dateCircle,
                      isSelected && styles.dateCircleSelected
                    ]}>
                      <Text
                        style={[
                          styles.dateText,
                          dayInfo.isDayOff
                            ? styles.dateTextOff
                            : styles.dateTextActive,
                          dayInfo.dateColor ? { color: dayInfo.dateColor } : null,
                        ]}
                      >
                        {format(dayInfo.date, "d")}
                      </Text>
                    </View>
                    {/* Line Indicator */}
                    {dayInfo.lineIndicator ? (
                      <Text style={styles.lineIndicatorText}>
                        {dayInfo.lineIndicator}
                      </Text>
                    ) : null}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <ScrollView
          style={[styles.scrollView, { backgroundColor: pageBg }]}
          contentContainerStyle={{ width: '100%', alignItems: 'stretch', paddingBottom: 24 }}
        >
        {/* Clinic Name Dropdown Selector */}
        <View style={styles.clinicSelectorContainer}>
          <Text style={styles.clinicSelectorText}>{clinicName}</Text>
          <Image source={imagePath.chevron} style={styles.clinicDropdownIcon} />
        </View>

        {/* Dynamic Slots */}
        <SlotCard
          title={"Morning"}
          data={weekData?.morningSlot}
          isLoading={weekIsLoading}
          isError={weekIsError}
          colorScheme={colorScheme}
        />

        <SlotCard
          title={"Afternoon"}
          data={weekData?.afternoonSlot}
          isLoading={weekIsLoading}
          isError={weekIsError}
          colorScheme={colorScheme}
        />
        <SlotCard
          title={"Evening"}
          data={weekData?.eveningSlot}
          isLoading={weekIsLoading}
          isError={weekIsError}
          colorScheme={colorScheme}
        />
        </ScrollView>
      </View>
    </ScreenWrapper>
  );
};

const SlotCard = (props) => {
  const { data, title, isLoading, isError, colorScheme } = props;
  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const isJustDark = colorScheme === "justDark";
  const theme = {
    title: isDark ? "#FFFFFF" : "#000000",
    emptyBg: isJustDark ? "#121212" : isDark ? "#2C2C2C" : "#F5F5F5",
    emptyText: isDark ? "#A0A0A0" : "#999999",
    errorBg: isDark ? "rgba(211, 47, 47, 0.18)" : "#FFEBEE",
    errorText: isDark ? "#FF8A80" : "#D32F2F",
  };

  const displayData = data && data.length > 0 ? data : [];

  const getStatusColor = (status) => {
    return "#B000C8"; // Purple status color matching screenshot
  };

  const getCardColor = (index) => {
    // Colors matching screenshot (soft pink, soft green, soft orange/peach, soft cyan)
    const colors = ["#FFF0F5", "#E8F5E9", "#FFF3E0", "#E0F7FA"];
    return colors[index % colors.length];
  };

  const getPatientName = (patientName) => {
    if (!patientName) return "Patient Name";
    if (typeof patientName === "object") {
      return `${patientName.firstName || ""} ${patientName.lastName || ""}`.trim();
    }
    return String(patientName);
  };

  const renderTypeIcon = (item) => {
    const type = String(item?.appointmentType || item?.type || "").toUpperCase();
    let source = null;

    if (type === "VIDEO" || type === "VIDEOCALL") {
      source = imagePath.iconsvideocall;
    } else if (type === "AUDIO" || type === "AUDIOWAVE") {
      source = imagePath.iconsaudiowave;
    } else if (type === "CLINIC" || type === "PHYSICAL") {
      source = imagePath.iconsclinic;
    } else if (type === "CALL") {
      source = imagePath.iconscall;
    }

    if (source) {
      return <Image source={source} style={styles.metaIcon} resizeMode="contain" />;
    }

    return <Text style={styles.metaTextIcon}>{item?.icon || "📹"}</Text>;
  };

  return (
    <View style={styles.slotCardContainer}>
      <Text style={[styles.slotCardTitle, { color: theme.title }]}>{title}</Text>

      {/* Show loading state */}
      {isLoading ? (
        <CustomLoader visible={true} />
      ) : isError ? (
        <View style={[styles.errorContainer, { backgroundColor: theme.errorBg }]}>
          <Text style={[styles.errorText, { color: theme.errorText }]}>Error loading appointments</Text>
        </View>
      ) : displayData?.length ? (
        displayData?.map((item, index) => {
          const isAcceptState = String(item?.status || "").toLowerCase() === "accept";
          
          return (
            <TouchableOpacity
              key={item.id || index}
              style={[
                styles.appointmentCard,
                { backgroundColor: getCardColor(index) },
              ]}
            >
              <View style={styles.cardContentRow}>
                {/* Left Column */}
                <View style={styles.leftColumn}>
                  <Text style={styles.patientName} numberOfLines={1}>
                    {getPatientName(item?.patientName)}
                  </Text>
                  <Text style={styles.patientMobile} numberOfLines={1}>
                    {item?.patientMobile || item?.mobile || item?.phoneNumber || "No Mobile"}
                  </Text>
                  <Text style={styles.clinicName} numberOfLines={1}>
                    {item?.clinic || item?.clinicName || "Timeless Astetics"}
                  </Text>
                </View>

                {/* Right Column */}
                <View style={styles.rightColumn}>
                  {/* Meta Row: Icon and Age */}
                  <View style={styles.metaRow}>
                    {renderTypeIcon(item)}
                    <Text style={styles.patientAge}>
                      {item?.gender || "M"}/{item?.age || "27"}
                    </Text>
                  </View>

                  {/* Time Box */}
                  <View style={styles.timeBox}>
                    <Text style={styles.appointmentTime}>
                      {item?.appointmentTime || item?.time || "07:30"}
                    </Text>
                  </View>

                  {/* Status/Action */}
                  {isAcceptState ? (
                    <View style={styles.acceptActionContainer}>
                      {item?.acceptTimeRemaining && (
                        <Text style={styles.timeLeftText}>
                          {item.acceptTimeRemaining}
                        </Text>
                      )}
                      <TouchableOpacity style={styles.acceptButton}>
                        <Text style={styles.acceptButtonText}>Accept</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(item?.status) },
                      ]}
                    >
                      {item?.status || "Confirmed"}
                    </Text>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          );
        })
      ) : (
        <View style={[styles.emptyContainer, { backgroundColor: theme.emptyBg }]}>
          <Text style={[styles.emptyText, { color: theme.emptyText }]}>No appointments scheduled</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  headerContainer: {
    height: 60,
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    paddingLeft: 10,
  },
  backButtonIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
    marginRight: 6,
    tintColor: "#FFFFFF",
  },
  headerTitle: {
    fontSize: textScale(26),
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    width: "20%",
    paddingRight: 10,
    justifyContent: "space-between",
  },
  calendarContainer: {
    height: 189,
    width: "100%",
  },
  daysContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    height: 149,
    borderBottomRightRadius: 30,
    borderBottomLeftRadius: 30,
    paddingHorizontal: 10,
    width: "100%",
  },
  dayContainer: {
    alignItems: "center",
    flex: 1,
  },
  dayText: {
    fontSize: textScale(18),
    color: "#FFFFFF",
    paddingTop: 16,
    paddingBottom: 8,
  },
  dayOffText: {
    color: "#C0C0C0",
    fontWeight: "bold",
  },
  dateContainer: {
    alignItems: "center",
    position: "relative",
  },
  dateText: {
    fontSize: textScale(17),
    fontWeight: "600",
  },
  dateTextActive: {
    color: "white",
  },
  dateTextOff: {
    color: "#C0C0C0",
  },
  appointmentDot: {
    position: "absolute",
    bottom: -8,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FF3B30",
  },
  slotCardContainer: {
    marginHorizontal: 20,
    marginVertical: 10,
  },
  slotCardTitle: {
    fontSize: textScale(24),
    fontWeight: "600",
    color: "#000000",
    marginBottom: 15,
  },
  loadingContainer: {
    height: 80,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    borderRadius: 8,
  },
  loadingText: {
    fontSize: textScale(14),
    color: "#666666",
  },
  errorContainer: {
    height: 80,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFEBEE",
    borderRadius: 8,
  },
  errorText: {
    fontSize: textScale(14),
    color: "#D32F2F",
  },
  emptyContainer: {
    height: 80,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    borderRadius: 8,
  },
  emptyText: {
    fontSize: textScale(14),
    color: "#999999",
  },
  appointmentCard: {
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: textScale(16),
    fontWeight: "700",
    color: "#333333",
    marginBottom: 4,
  },
  patientMobile: {
    fontSize: textScale(14),
    color: "#666666",
    marginBottom: 4,
  },
  clinicName: {
    fontSize: textScale(12),
    color: "#B000C8",
    fontWeight: "600",
  },
  patientMeta: {
    alignItems: "flex-end",
  },
  patientAge: {
    fontSize: textScale(13),
    fontWeight: "600",
    color: "#666666",
  },
  appointmentIcon: {
    fontSize: textScale(16),
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  appointmentTime: {
    fontSize: textScale(13),
    fontWeight: "700",
    color: "#333333",
  },
  statusText: {
    fontSize: textScale(14),
    fontWeight: "700",
  },
  clinicSelectorContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginVertical: 15,
  },
  clinicSelectorText: {
    fontSize: textScale(19),
    fontWeight: "600",
    color: "#FF5A5F",
    marginRight: 6,
  },
  clinicDropdownIcon: {
    width: 14,
    height: 14,
    tintColor: "#FF5A5F",
  },
  dateCircle: {
    height: 36,
    width: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  dateCircleSelected: {
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  lineIndicatorText: {
    fontSize: textScale(18),
    color: "#FFFFFF",
    marginTop: -4,
    lineHeight: 18,
  },
  cardContentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  leftColumn: {
    flex: 0.65,
  },
  rightColumn: {
    flex: 0.35,
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginBottom: 8,
  },
  metaIcon: {
    width: 16,
    height: 16,
    marginRight: 6,
  },
  metaTextIcon: {
    fontSize: textScale(14),
    marginRight: 6,
  },
  timeBox: {
    borderWidth: 1.2,
    borderColor: "#A0A0A0",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginBottom: 8,
  },
  acceptActionContainer: {
    alignItems: "flex-end",
  },
  timeLeftText: {
    fontSize: textScale(12),
    color: "#FF007F",
    fontWeight: "700",
    marginBottom: 2,
  },
  acceptButton: {
    backgroundColor: "#4CAF50",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  acceptButtonText: {
    color: "#FFFFFF",
    fontSize: textScale(14),
    fontWeight: "bold",
  },
});

export default WeekelyCalendar;

