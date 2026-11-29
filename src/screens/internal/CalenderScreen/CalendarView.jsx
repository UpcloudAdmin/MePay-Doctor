import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Switch,
  Image,
  Dimensions,
} from "react-native";
import React from "react";
import moment from "moment";
import {
  scale,
  textScale,
  verticalScale,
} from "../../../utils/responsiveStyle";
import { appColors } from "../../../utils/appColors";
import { imagePath } from "../../../utils/imagePath";

const CalendarView = ({
  months,
  getMonthlycalData,
  isViewVisible,
  backgroundColor,
  declareHoliday,
  switchValue,
  addSwitchButton,
  toggleVisibility,
  setCurrentDate,
  checkPerviousDate,
  getHoliDay,
  handleSwitchChange,
  handleAddSession,
  setDeclareHoliday,
  isHoliDay,
  onToggle,
  currentDate,
  onSelectDay,
  onToggleEmergencySheet,
}) => {
  const { height: screenHeight } = Dimensions.get("window");
  const isCompact = screenHeight <= 750;

  // Calculate number of weeks dynamically
  const numberOfWeeks = months?.dates ? Math.ceil(months.dates.length / 7) : 5;
  const isSixWeeks = numberOfWeeks === 6;
  const dayButtonHeight = isSixWeeks
    ? (isCompact ? 24 : verticalScale(28))
    : (isCompact ? 28 : verticalScale(33));
  const dayButtonMargin = isSixWeeks ? (isCompact ? 0.5 : 1) : (isCompact ? 0.8 : 1.2);
  const dayFontSize = isSixWeeks
    ? (isCompact ? textScale(11.5) : textScale(13))
    : (isCompact ? textScale(13.5) : textScale(16));
  const indicatorBottom = isSixWeeks ? -8 : -10;
  const indicatorFontSize = isSixWeeks ? scale(14) : scale(16);

  const renderIndicator = (day) => {
    if (!day?.day || !getMonthlycalData?.data) return null;

    const targetDate = moment(new Date(`${months?.year}-${months?.month}-${day?.day}`)).format("MM/DD/YYYY");
    const matchingItem = getMonthlycalData.data.find(
      (item) => moment(item?.date).format("MM/DD/YYYY") === targetDate
    );

    if (!matchingItem) return null;

    let symbol = "";
    if (matchingItem.indicator === "singleLine") {
      symbol = "-";
    } else if (matchingItem.indicator === "doubleLine") {
      symbol = "=";
    } else if (matchingItem.indicator === "dot") {
      symbol = "•";
    } else if (matchingItem.indicator === "") {
      symbol = ".";
    } else {
      return null;
    }

    return (
      <Text
        style={[
          styles.indicatorText,
          {
            bottom: indicatorBottom,
            fontSize: indicatorFontSize,
          },
        ]}
      >
        {symbol}
      </Text>
    );
  };

  const renderDays = () => {
    const dayNames = ["S", "M", "T", "W", "Thursday", "F", "Saturday"];

    return (
      <View
        style={[
          styles.daysContainer,
          isCompact && { marginTop: 4, marginBottom: 2 },
        ]}
      >
        {dayNames.map((day, index) => (
          <Text
            key={index}
            style={[
              styles.dayText,
              isCompact && { fontSize: textScale(14) },
              {
                color:
                  day === "Thursday" || day === "Saturday"
                    ? appColors?.calGrey
                    : "white",
              },
            ]}
          >
            {day.charAt(0)}
          </Text>
        ))}
      </View>
    );
  };

  const todayObj = new Date();
  const isCurrentMonthYear =
    months?.month === todayObj.getMonth() + 1 &&
    months?.year === todayObj.getFullYear();
  const todayDateNum = todayObj.getDate();

  return (
    <View>
      <View style={styles.calendarContainer}>
        {renderDays()}
        <View
          style={[
            styles.daysRow,
            {
              paddingBottom: isSixWeeks
                ? (isCompact ? 4 : verticalScale(6))
                : (isCompact ? 6 : verticalScale(10)),
            },
          ]}
        >
          {Array(7)
            .fill(null)
            .map((_, indexRow) => (
              <View style={styles.dayColumn} key={indexRow}>
                {months?.dates
                  ?.filter((_, index) => index % 7 === indexRow)
                  .map((day) => {
                    const isSelected = Number(day?.day) === Number(currentDate);
                    const isToday = isCurrentMonthYear && Number(day?.day) === todayDateNum;
                    const circleSize = isSixWeeks
                      ? (isCompact ? 22 : scale(26))
                      : (isCompact ? 26 : scale(32));

                    return (
                      <TouchableOpacity
                        disabled={!day?.day}
                        onPress={() => {
                          if (onSelectDay) {
                            onSelectDay(day);
                          } else {
                            toggleVisibility(
                              getHoliDay(day?.dayOfWeek) ? true : undefined
                            );
                            setCurrentDate(day?.day);
                          }
                        }}
                        style={[
                          styles.dayButton,
                          {
                            height: dayButtonHeight,
                            marginVertical: dayButtonMargin,
                          },
                        ]}
                        key={day?.day || `${indexRow}-${Math.random()}`}
                      >
                        <View
                          style={[
                            isSelected && {
                              width: circleSize,
                              height: circleSize,
                              borderRadius: circleSize / 2,
                              borderWidth: 1.5,
                              borderColor: "white",
                              borderStyle: "solid",
                              justifyContent: "center",
                              alignItems: "center",
                            },
                            (isToday && !isSelected) && {
                              width: circleSize,
                              height: circleSize,
                              borderRadius: circleSize / 2,
                              borderWidth: 1.5,
                              borderColor: "#3B82F6",
                              borderStyle: "dashed",
                              justifyContent: "center",
                              alignItems: "center",
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.dayText,
                              {
                                fontSize: dayFontSize,
                                color: isSelected
                                  ? appColors?.white
                                  : isToday
                                  ? "#60A5FA"
                                  : getHoliDay(day?.dayOfWeek)
                                  ? appColors?.calGrey
                                  : appColors?.white,
                                fontWeight: (isSelected || isToday) ? "700" : "500",
                              },
                            ]}
                          >
                            {day?.day}
                          </Text>
                        </View>

                        {renderIndicator(day)}
                      </TouchableOpacity>
                    );
                  })}
              </View>
            ))}
        </View>
      </View>

      {isViewVisible && (
        <TouchableOpacity
          activeOpacity={0.8}
          disabled={declareHoliday !== "Emergency Mode Activated"}
          onPress={() => {
            if (declareHoliday === "Emergency Mode Activated") {
              onToggleEmergencySheet?.();
            }
          }}
          style={[
            styles.bottomContainer,
            {
              backgroundColor,
              height: isCompact ? 38 : 44,
              paddingVertical: isCompact ? 2 : 4,
            },
          ]}
        >
          <Text
            style={[
              styles.declareHolidayText,
              isCompact && { fontSize: textScale(14) },
              declareHoliday === "Emergency Mode Activated" && {
                color: "#FFEAEA",
                fontWeight: "700",
              },
            ]}
            numberOfLines={1}
          >
            {declareHoliday}
          </Text>
          <Switch
            value={switchValue}
            color={
              declareHoliday === "Emergency Mode Activated"
                ? "#D10000"
                : "#F5A623"
            }
            onValueChange={handleSwitchChange}
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default CalendarView;

const styles = StyleSheet.create({
  calendarContainer: {
    paddingHorizontal: 8,
  },
  daysRow: {
    width: "100%",
    flexDirection: "row",
    paddingVertical: 2,
  },
  dayColumn: {
    flex: 1,
    marginHorizontal: 1,
    alignItems: "center",
  },
  dayButton: {
    justifyContent: "center",
    alignItems: "center",
    alignContent: "center",
  },
  indicatorText: {
    color: "white",
    position: "absolute",
    alignSelf: "center",
    fontWeight: "600",
  },
  bottomContainer: {
    justifyContent: "space-between",
    flexDirection: "row",
    alignItems: "center",
    height: 44,
    width: "100%",
    paddingHorizontal: scale(15),
    borderBottomRightRadius: 28,
    borderBottomLeftRadius: 28,
  },
  declareHolidayText: {
    color: "white",
    fontSize: textScale(16),
    marginLeft: scale(10),
    marginRight: scale(10),
    fontWeight: "500",
    flex: 1,
  },
  daysContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: verticalScale(6),
    marginBottom: verticalScale(3),
    paddingHorizontal: 4,
  },
  dayText: {
    fontSize: textScale(16),
    color: "white",
  },
});
