import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  Platform,
} from "react-native";
import React from "react";
import { imagePath } from "../../utils/imagePath";
import { appColors } from "../../utils/appColors";
import { useAppCommonDataProvider } from "../../navigation/AppCommonDataProvider";
import { textScale } from "../../utils/responsiveStyle";

const CommonButton = ({ onPress, buttonText, success, disabled, fullWidth, style }) => {
  const { colorScheme } = useAppCommonDataProvider();

  const getButtonStyle = () => {
    let baseStyles = [styles.button];
    if (fullWidth) {
      baseStyles.push({ maxWidth: '100%' });
    }
    if (disabled) {
      baseStyles.push(styles.disabledStyle, {
        backgroundColor: "#F3F4F6",
        borderColor: "#E5E7EB",
      });
    } else if (success) {
      baseStyles.push(styles.successStyle, {
        backgroundColor: appColors?.primary || "#8B5CF6",
        borderColor: appColors?.primary || "#8B5CF6",
        shadowColor: appColors?.primary || "#8B5CF6",
      });
    } else {
      baseStyles.push(styles.defaultStyle, {
        backgroundColor: "#F3F4F6",
        borderColor: "#E5E7EB",
      });
    }
    if (style) {
      baseStyles.push(style);
    }
    return baseStyles;
  };

  const getTextColor = () => {
    if (disabled) {
      return "#9CA3AF";
    }
    if (success) {
      return appColors?.white || "#FFFFFF";
    }
    return appColors?.black || "#000000";
  };

  return (
    <TouchableOpacity
      onPress={disabled ? null : onPress}
      disabled={disabled}
      style={getButtonStyle()}
      activeOpacity={0.8}
    >
      <Text
        style={[
          styles.buttonText,
          {
            fontSize: textScale(18),
            color: getTextColor(),
          },
        ]}
      >
        {buttonText}
      </Text>
      <Image
        tintColor={getTextColor()}
        source={imagePath.arrow}
        style={styles.arrowIcon}
      />
    </TouchableOpacity>
  );
};

export default CommonButton;

const styles = StyleSheet.create({
  button: {
    width: "100%",
    maxWidth: 320,
    borderWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 56,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: Platform.OS === "ios" ? "600" : "bold",
    letterSpacing: 0.5,
  },
  arrowIcon: {
    width: 20,
    height: 20,
  },
  disabledStyle: {
    backgroundColor: "#F3F4F6",
    borderColor: "#E5E7EB",
    opacity: 0.6,
    shadowOpacity: 0,
  },
  successStyle: {
    shadowColor: "#8B5CF6",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: Platform.OS === "ios" ? 0.3 : 0,
    shadowRadius: Platform.OS === "ios" ? 8 : 0,
    elevation: Platform.OS === "android" ? 6 : 0,
  },
  defaultStyle: {
    backgroundColor: "#F3F4F6",
    borderColor: "#E5E7EB",
    shadowOpacity: 0,
  },
});
