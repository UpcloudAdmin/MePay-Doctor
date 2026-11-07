import { StyleSheet, Text, View, TouchableOpacity, Image } from "react-native";
import React from "react";
import { appColors } from "../../../utils/appColors";
import { textScale } from "../../../utils/responsiveStyle";
import { imagePath } from "../../../utils/imagePath";

const SlotItems = ({ colorScheme, homeData, navigation }) => {
  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const isJustDark = colorScheme === "justDark";

  const cardBackground = isJustDark
    ? "#121215"
    : isDark
    ? "#1E293B"
    : "#FFFFFF";

  const borderColor = isJustDark
    ? "#27272A"
    : isDark
    ? "#334155"
    : "#E2E8F0";

  const textColor = isDark ? "#F8FAFC" : "#0F172A";
  const mutedTextColor = isDark ? "#94A3B8" : "#64748B";

  const slots = [
    {
      id: 1,
      title: "Morning\nSlot",
      count: homeData?.morningCount || 0,
      color: "#F59E0B", // Gold
      badgeBg: isDark ? "rgba(245, 158, 11, 0.16)" : "rgba(245, 158, 11, 0.1)",
      badgeBorder: "rgba(245, 158, 11, 0.35)",
      icon: imagePath.iconsclinic,
    },
    {
      id: 2,
      title: "Online\nAppointments",
      count: homeData?.onlineAppointments || 0,
      color: "#06B6D4", // Cyan
      badgeBg: isDark ? "rgba(6, 182, 212, 0.16)" : "rgba(6, 182, 212, 0.1)",
      badgeBorder: "rgba(6, 182, 212, 0.35)",
      icon: imagePath.iconsvideocall,
    },
    {
      id: 3,
      title: "Afternoon\nSlot",
      count: homeData?.afternoonCount || 0,
      color: "#F97316", // Orange
      badgeBg: isDark ? "rgba(249, 115, 22, 0.16)" : "rgba(249, 115, 22, 0.1)",
      badgeBorder: "rgba(249, 115, 22, 0.35)",
      icon: imagePath.iconsaudiowave,
    },
    {
      id: 4,
      title: "Evening\nSlot",
      count: homeData?.eveningCount || 0,
      color: "#8B5CF6", // Purple
      badgeBg: isDark ? "rgba(139, 92, 246, 0.16)" : "rgba(139, 92, 246, 0.1)",
      badgeBorder: "rgba(139, 92, 246, 0.35)",
      icon: imagePath.iconscall,
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.gridContainer}>
        {slots.map((slot) => (
          <TouchableOpacity
            key={slot.id}
            activeOpacity={0.78}
            style={[
              styles.slotCard,
              {
                backgroundColor: cardBackground,
                borderColor: borderColor,
              },
            ]}
            onPress={() => {
              navigation?.navigate("WeekelyCalendar");
            }}
          >
            <View style={styles.cardHeader}>
              <View
                style={[
                  styles.badgeCircle,
                  {
                    backgroundColor: slot.badgeBg,
                    borderColor: slot.badgeBorder,
                  },
                ]}
              >
                <Image
                  source={slot.icon}
                  style={[styles.slotIcon, { tintColor: slot.color }]}
                  resizeMode="contain"
                />
              </View>
              <Text style={[styles.numberGiven, { color: textColor }]}>
                {slot.count}
              </Text>
            </View>

            <Text style={[styles.slotText, { color: textColor }]}>
              {slot.title}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default SlotItems;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 3,
    marginBottom: 3,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  slotCard: {
    width: "48.5%",
    borderRadius: 20,
    borderWidth: 1.2,
    padding: 16,
    marginBottom: 8,
    minHeight: 105,
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  badgeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  slotIcon: {
    width: 16,
    height: 16,
  },
  slotText: {
    fontSize: textScale(14),
    fontWeight: "700",
    lineHeight: 18,
    letterSpacing: 0.2,
  },
  numberGiven: {
    fontSize: textScale(24),
    fontWeight: "800",
    letterSpacing: 0.3,
  },
});
