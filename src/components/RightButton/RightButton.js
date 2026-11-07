import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React from "react";
import { appColors } from "../../utils/appColors";
import { textScale } from "../../utils/responsiveStyle";
import { useLocalization } from "../../providers/LocalizationProvider";

const RightButton = ({ onPress, disabled, select, title, text, style, backgroundColor }) => {
  const { t } = useLocalization();
  const defaultSave = t("translation.save") || "Save";
  const buttonText = title || text || defaultSave;
  const buttonBg = backgroundColor || appColors?.lightGreen || "#A7E4B5";

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled}
      style={[
        {
          height: 52,
          backgroundColor: buttonBg,
          width: "100%",
          justifyContent: "center",
          alignItems: "center",
          borderRadius: 14,
          opacity: disabled ? 0.75 : 1,
        },
        style,
      ]}
    >
      <Text
        style={{
          fontSize: textScale(18),
          fontWeight: "700",
          color: appColors?.white || "#FFFFFF",
          letterSpacing: 0.3,
        }}
      >
        {buttonText}
      </Text>
    </TouchableOpacity>
  );
};

export default RightButton;

const styles = StyleSheet.create({});
