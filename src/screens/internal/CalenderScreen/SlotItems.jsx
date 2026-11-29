import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import React from "react";
import { textScale } from "../../../utils/responsiveStyle";

const pad2 = (n) => {
  const num = Number(n);
  if (!Number.isFinite(num)) return "00";
  return num >= 0 && num < 10 ? `0${num}` : String(num);
};

// Layout per design: row 1 = narrow "Morning Slot" + wide "Online Appointments";
// row 2 = two equal cards. Title top-left, 2-digit count bottom-right, soft grey cards, no icons.
const SlotItems = ({ colorScheme, homeData, navigation }) => {
  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const isJustDark = colorScheme === "justDark";

  const cardBackground = isJustDark ? "#18181B" : isDark ? "#1E293B" : "#F1F1F1";
  const titleColor = isDark ? "#E2E8F0" : "#4A4A4A";
  const numberColor = isDark ? "#F8FAFC" : "#333333";

  const { height: screenHeight } = Dimensions.get("window");
  const isSmallScreen = screenHeight < 720;
  const isMediumScreen = screenHeight >= 720 && screenHeight <= 800;

  // Fixed design height; the calendar above grows to use any spare space.
  const cardMaxHeight = isSmallScreen ? 84 : isMediumScreen ? 94 : 102;
  const titleSize = isSmallScreen ? textScale(12) : textScale(13);
  const numberSize = isSmallScreen ? textScale(20) : textScale(22);
  const GAP = isSmallScreen ? 8 : 10;
  const panelBg = isJustDark ? "#000000" : isDark ? "#0F172A" : "#E8E8E8";

  const goToWeekly = () => navigation?.navigate("WeekelyCalendar");

  const rows = [
    [
      { id: 1, title: "Morning\nSlot", count: homeData?.morningCount, flex: 0.36 },
      { id: 2, title: "Online Appointments", count: homeData?.onlineAppointments, flex: 0.64, singleLine: true },
    ],
    [
      { id: 3, title: "Afternoon\nSlot", count: homeData?.afternoonCount, flex: 0.5 },
      { id: 4, title: "Evening\nSlot", count: homeData?.eveningCount, flex: 0.5 },
    ],
  ];

  const renderCard = (slot, index) => (
    <TouchableOpacity
      key={slot.id}
      activeOpacity={0.78}
      onPress={goToWeekly}
      style={[
        styles.slotCard,
        isDark && styles.slotCardDark,
        {
          flex: slot.flex,

          marginLeft: index === 0 ? 0 : GAP,
          backgroundColor: cardBackground,
        },
      ]}
    >
      <Text
        numberOfLines={slot.singleLine ? 1 : 2}
        style={[
          styles.slotText,
          { fontSize: titleSize, lineHeight: Math.round(titleSize * 1.3), color: titleColor },
        ]}
      >
        {slot.title}
      </Text>
      <Text style={[styles.numberText, { fontSize: numberSize, color: numberColor }]}>
        {pad2(slot.count || 0)}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: panelBg }]}>
      {rows.map((row, rIdx) => (
        <View
          key={rIdx}
          style={[
            styles.rowContainer,
            { height: cardMaxHeight, marginBottom: rIdx === 0 ? GAP + 2 : 0 },
          ]}
        >
          {row.map(renderCard)}
        </View>
      ))}
    </View>
  );
};

export default SlotItems;

const styles = StyleSheet.create({
  // Full-width light-grey area under the calendar, as in the design.
  container: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 12,
  },
  rowContainer: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  slotCard: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 6,
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.22,
    shadowRadius: 3,
    elevation: 4,
  },
  slotCardDark: {
    borderWidth: 1,
    borderColor: "#334155",
    shadowOpacity: 0,
    elevation: 0,
  },
  slotText: {
    fontWeight: "500",
  },
  numberText: {
    fontWeight: "400",
    textAlign: "right",
    letterSpacing: 0.5,
  },
});
