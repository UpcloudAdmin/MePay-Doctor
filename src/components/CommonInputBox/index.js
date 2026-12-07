import { TouchableOpacity, StyleSheet, Text, View, TextInput, Animated } from "react-native";
import React, { useState, useEffect, useRef } from "react";
import { useAppCommonDataProvider } from "../../navigation/AppCommonDataProvider";
import { textScale } from "../../utils/responsiveStyle";
import { FIELD_UNDERLINE_WIDTH, getFieldUnderlineColor } from "../../utils/fieldUnderline";

const CommonInputBox = ({
  label,
  placeholder,
  onFocus,
  onBlur,
  value,
  editable = true,
  onPress,
  onChangeText,
  keyboardType = "default",
  maxLength,
}) => {
  const { colorScheme } = useAppCommonDataProvider();
  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const [isFocused, setIsFocused] = useState(false);

  const isFilled = value !== null && value !== undefined && String(value).trim().length > 0;
  const isFloating = isFocused || isFilled;
  const animatedValue = useRef(new Animated.Value(isFloating ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: isFloating ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [isFloating]);

  const labelTop = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0],
  });

  const labelFontSize = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [textScale(15), textScale(12)],
  });

  const labelColor = isFloating
    ? isDark
      ? "#A0A0A0"
      : "#94A3B8"
    : isDark
    ? "#8A8A8A"
    : "#94A3B8";

  const textColor = isDark ? "#FFFFFF" : "#0F172A";
  const lineBorderColor = isFocused ? "#0A84FF" : getFieldUnderlineColor(colorScheme);

  return (
    <View style={{ marginBottom: 16, marginTop: 10, width: "100%", position: "relative", paddingTop: 18 }}>
      {/* 1. Animated Floating Label / Placeholder */}
      <Animated.Text
        style={{
          position: "absolute",
          left: 0,
          top: labelTop,
          fontSize: labelFontSize,
          color: labelColor,
          fontWeight: isFloating ? "600" : "500",
          zIndex: 1,
        }}
        pointerEvents="none"
      >
        {label}
      </Animated.Text>

      {/* 2. Bottom answer text with bottom line */}
      <TouchableOpacity
        activeOpacity={onPress ? 0.7 : 1}
        disabled={!onPress}
        onPress={onPress}
      >
        <View
          style={{
            borderBottomWidth: FIELD_UNDERLINE_WIDTH,
            borderBottomColor: lineBorderColor,
            paddingBottom: 4,
            justifyContent: "center",
            minHeight: 32,
          }}
        >
          {onPress ? (
            <Text
              style={{
                fontSize: textScale(16),
                color: textColor,
                fontWeight: "600",
                paddingVertical: 2,
                paddingLeft: 3,
              }}
            >
              {value || ""}
            </Text>
          ) : (
            <TextInput
              inputAccessoryViewID="appKeyboardToolbar"
              style={{
                fontSize: textScale(16),
                color: textColor,
                padding: 0,
                paddingLeft: 3,
                margin: 0,
                fontWeight: "600",
              }}
              value={value || ""}
              onChangeText={onChangeText}
              onFocus={(e) => {
                setIsFocused(true);
                if (onFocus) onFocus(e);
              }}
              onBlur={(e) => {
                setIsFocused(false);
                if (onBlur) onBlur(e);
              }}
              editable={editable}
              placeholder=""
              placeholderTextColor="transparent"
              keyboardType={keyboardType}
              maxLength={maxLength}
            />
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default CommonInputBox;

const styles = StyleSheet.create({});

