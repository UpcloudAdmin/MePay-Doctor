import { StyleSheet, Text, TouchableOpacity, View, Platform, Alert } from "react-native";
import React, { useEffect, useState } from "react";
import Modal from "react-native-modal";
import DatePicker from "react-native-date-picker";
import moment from "moment";
import { textScale } from "../../../utils/responsiveStyle";

const SessionModal = ({
  isVisible,
  setVisible,
  setTime,
  onDelete,
  customCalendar,
  initialSession,
  sessionNumber = 1,
  title,
  subtitle,
  isDark = false,
}) => {
  const parseInitialTime = (time) => {
    if (!time) return null;
    if (time instanceof Date) {
      return time;
    } else if (typeof time === "string") {
      const momentTime = moment(time, ["hh:mm A", "HH:mm:ss", "HH:mm"]);
      if (momentTime.isValid()) {
        const now = new Date();
        now.setHours(momentTime.hour());
        now.setMinutes(momentTime.minute());
        now.setSeconds(0);
        return now;
      }
    }
    return null;
  };

  const [date, setDate] = useState(() => {
    if (initialSession?.start && initialSession?.end) {
      const start = parseInitialTime(initialSession.start);
      const end = parseInitialTime(initialSession.end);
      if (start && end) {
        return { start, end };
      }
    }
    const start = new Date();
    const end = new Date(start.getTime() + 30 * 60 * 1000);
    return {
      start: start,
      end: end,
    };
  });

  useEffect(() => {
    if (isVisible) {
      if (initialSession?.start && initialSession?.end) {
        const start = parseInitialTime(initialSession.start);
        const end = parseInitialTime(initialSession.end);
        if (start && end) {
          setDate({ start, end });
          return;
        }
      }
      const start = new Date();
      const end = new Date(start.getTime() + 30 * 60 * 1000);
      setDate({
        start: start,
        end: end,
      });
    }
  }, [isVisible, initialSession]);

  const validateAndAdjustTime = (startTime, endTime) => {
    const differenceInMinutes = Math.round((endTime - startTime) / (60 * 1000));
    if (differenceInMinutes < 30) {
      return new Date(startTime.getTime() + 30 * 60 * 1000);
    }
    return endTime;
  };

  const onConfirm = () => {
    const differenceInMinutes = Math.round(
      (date?.end - date?.start) / (60 * 1000)
    );
    if (differenceInMinutes < 30) {
      Alert.alert("Error", "Session duration should be at least 30 minutes");
      return;
    }
    if (customCalendar) {
      setTime({
        start: date?.start,
        end: date?.end,
      });
    } else {
      setTime({
        start: `${moment(date?.start).format("HH:mm")}:00`,
        end: `${moment(date?.end).format("HH:mm")}:00`,
      });
    }
    setVisible(false);
  };

  // Design: iOS shows the wheel; Android shows straight numbers with white divider lines
  const cardBg = isDark ? "#1C1C1E" : "#F2F2F7";
  const separator = isDark ? "#3A3A3C" : "#D1D1D6";
  const pickerProps = {
    mode: "time",
    minuteInterval: 15,
    theme: isDark ? "dark" : "light",
    style: { height: 150, width: 120 },
    ...(Platform.OS === "android" ? { dividerColor: "#FFFFFF" } : {}),
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => setVisible(false)}
      style={{ margin: 0, justifyContent: "flex-end" }}
      animationIn="slideInUp"
      animationOut="slideOutDown"
    >
      <View style={{ paddingHorizontal: 8, paddingBottom: Platform.OS === "ios" ? 34 : 16 }}>
        {/* Main card */}
        <View style={[styles.card, { backgroundColor: cardBg }]}>
          <View style={styles.titleBox}>
            <Text style={styles.title} numberOfLines={2}>
              {title || (initialSession ? "Edit Session" : "Add Session")}
            </Text>
            {!!subtitle && (
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            )}
          </View>
          <View style={[styles.line, { backgroundColor: separator }]} />

          <View style={styles.pickersRow}>
            <View style={styles.pickerCol}>
              <Text style={styles.pickerLabel}>From</Text>
              <DatePicker
                {...pickerProps}
                date={date?.start || new Date()}
                onDateChange={(selectedDate) => {
                  setDate((prev) => {
                    const newStart = selectedDate;
                    const adjustedEnd = validateAndAdjustTime(newStart, prev.end);
                    return { start: newStart, end: adjustedEnd };
                  });
                }}
              />
            </View>

            <Text style={styles.toText}>to</Text>

            <View style={styles.pickerCol}>
              <Text style={styles.pickerLabel}>Till</Text>
              <DatePicker
                {...pickerProps}
                date={date?.end || new Date()}
                onDateChange={(selectedDate) => {
                  setDate((prev) => {
                    const validatedEnd = validateAndAdjustTime(prev.start, selectedDate);
                    return { ...prev, end: validatedEnd };
                  });
                }}
              />
            </View>
          </View>

          <View style={[styles.line, { backgroundColor: separator }]} />
          <TouchableOpacity onPress={onConfirm} activeOpacity={0.6} style={styles.actionRow}>
            <Text style={styles.confirmText}>Confirm</Text>
          </TouchableOpacity>

          {!!initialSession && !!onDelete && (
            <>
              <View style={[styles.line, { backgroundColor: separator }]} />
              <TouchableOpacity
                onPress={() => {
                  onDelete();
                  setVisible(false);
                }}
                activeOpacity={0.6}
                style={styles.actionRow}
              >
                <Text style={styles.deleteText}>Delete Session</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Separate Cancel card */}
        <TouchableOpacity
          onPress={() => setVisible(false)}
          activeOpacity={0.7}
          style={[styles.card, styles.actionRow, { backgroundColor: isDark ? "#2C2C2E" : "#FFFFFF", marginTop: 8 }]}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

export default SessionModal;

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    overflow: "hidden",
  },
  titleBox: {
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: {
    fontSize: textScale(13),
    fontWeight: "600",
    color: "#8E8E93",
    textAlign: "center",
  },
  subtitle: {
    fontSize: textScale(12),
    color: "#8E8E93",
    marginTop: 2,
  },
  line: {
    height: StyleSheet.hairlineWidth,
  },
  pickersRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  pickerCol: {
    flex: 1,
    alignItems: "center",
  },
  pickerLabel: {
    alignSelf: "flex-start",
    marginLeft: 8,
    fontSize: textScale(14),
    fontWeight: "600",
    color: "#EA580C",
    marginBottom: 4,
  },
  toText: {
    fontSize: textScale(15),
    fontWeight: "600",
    color: "#8E8E93",
    marginTop: 20,
    marginHorizontal: 4,
  },
  actionRow: {
    height: 56,
    justifyContent: "center",
    alignItems: "center",
  },
  confirmText: {
    fontSize: textScale(18),
    color: "#007AFF",
    fontWeight: "600",
  },
  deleteText: {
    fontSize: textScale(17),
    color: "#FF3B30",
    fontWeight: "500",
  },
  cancelText: {
    fontSize: textScale(18),
    color: "#007AFF",
    fontWeight: "700",
  },
});
