import { StyleSheet, Text, TouchableOpacity, View, Platform, Alert } from "react-native";
import React, { useEffect, useState } from "react";
import Modal from "react-native-modal";
import DatePicker from "react-native-date-picker";
import moment from "moment";
import { textScale } from "../../../utils/responsiveStyle";
import { appColors } from "../../../utils/appColors";

const SessionModal = ({
  isVisible,
  setVisible,
  setTime,
  onDelete,
  customCalendar,
  initialSession,
  sessionNumber = 1,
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

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => setVisible(false)}
      style={{ margin: 0, justifyContent: "flex-end" }}
      animationIn="slideInUp"
      animationOut="slideOutDown"
    >
      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          paddingHorizontal: 24,
          paddingTop: 20,
          paddingBottom: Platform.OS === "ios" ? 34 : 24,
        }}
      >
        {/* Header Title */}
        <View style={{ alignItems: "center", marginBottom: 12 }}>
          <Text style={{ fontSize: textScale(18), fontWeight: "700", color: "#0F172A" }}>
            {initialSession ? "Edit Session" : "Add Session"}
          </Text>
        </View>

        {/* Side-by-Side Wheel Time Pickers */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginVertical: 12,
          }}
        >
          {/* From Column */}
          <View style={{ alignItems: "center", flex: 1 }}>
            <Text
              style={{
                fontSize: textScale(14),
                fontWeight: "600",
                color: "#EA580C",
                marginBottom: 8,
              }}
            >
              From
            </Text>
            <DatePicker
              date={date?.start || new Date()}
              mode="time"
              minuteInterval={15}
              onDateChange={(selectedDate) => {
                setDate((prev) => {
                  const newStart = selectedDate;
                  const adjustedEnd = validateAndAdjustTime(newStart, prev.end);
                  return { start: newStart, end: adjustedEnd };
                });
              }}
              style={{ height: 150, width: 125 }}
              theme="light"
            />
          </View>

          {/* 'to' Separator */}
          <Text
            style={{
              fontSize: textScale(15),
              fontWeight: "600",
              color: "#94A3B8",
              marginTop: 24,
              marginHorizontal: 4,
            }}
          >
            to
          </Text>

          {/* Till Column */}
          <View style={{ alignItems: "center", flex: 1 }}>
            <Text
              style={{
                fontSize: textScale(14),
                fontWeight: "600",
                color: "#EA580C",
                marginBottom: 8,
              }}
            >
              Till
            </Text>
            <DatePicker
              date={date?.end || new Date()}
              mode="time"
              minuteInterval={15}
              onDateChange={(selectedDate) => {
                setDate((prev) => {
                  const newEnd = selectedDate;
                  const validatedEnd = validateAndAdjustTime(prev.start, newEnd);
                  return { ...prev, end: validatedEnd };
                });
              }}
              style={{ height: 150, width: 125 }}
              theme="light"
            />
          </View>
        </View>

        {/* Confirm Button */}
        <TouchableOpacity
          onPress={onConfirm}
          activeOpacity={0.8}
          style={{
            backgroundColor: "#007AFF",
            height: 50,
            borderRadius: 14,
            justifyContent: "center",
            alignItems: "center",
            marginTop: 16,
            shadowColor: "#007AFF",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 3,
          }}
        >
          <Text
            style={{
              fontSize: textScale(16),
              color: "#FFFFFF",
              fontWeight: "700",
            }}
          >
            Confirm
          </Text>
        </TouchableOpacity>

        {/* Delete Session Button (When editing) */}
        {!!initialSession && !!onDelete && (
          <TouchableOpacity
            onPress={() => {
              onDelete();
              setVisible(false);
            }}
            activeOpacity={0.7}
            style={{
              height: 44,
              justifyContent: "center",
              alignItems: "center",
              marginTop: 6,
            }}
          >
            <Text
              style={{
                fontSize: textScale(15),
                color: "#EF4444",
                fontWeight: "600",
              }}
            >
              Delete Session
            </Text>
          </TouchableOpacity>
        )}

        {/* Cancel Button */}
        <TouchableOpacity
          onPress={() => setVisible(false)}
          activeOpacity={0.7}
          style={{
            height: 44,
            justifyContent: "center",
            alignItems: "center",
            marginTop: 4,
          }}
        >
          <Text
            style={{
              fontSize: textScale(15),
              color: "#64748B",
              fontWeight: "600",
            }}
          >
            Cancel
          </Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

export default SessionModal;

const styles = StyleSheet.create({});
