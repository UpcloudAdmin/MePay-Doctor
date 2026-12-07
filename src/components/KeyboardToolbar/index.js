import React, { useEffect, useState } from "react";
import {
  InputAccessoryView,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAppCommonDataProvider } from "../../navigation/AppCommonDataProvider";
import { textScale } from "../../utils/responsiveStyle";

export const KEYBOARD_TOOLBAR_ID = "appKeyboardToolbar";

const KeyboardToolbar = ({
  nativeID = KEYBOARD_TOOLBAR_ID,
  onDone = () => Keyboard.dismiss(),
  doneText = "Done",
}) => {
  const commonData = useAppCommonDataProvider();
  const colorScheme = commonData?.colorScheme || "light";

  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const barBg = isDark ? "#2C2C2C" : "#F1F5F9";
  const borderColor = isDark ? "#3A3A3A" : "#CBD5E1";
  const textColor = "#0080FF";

  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const showSub = Keyboard.addListener("keyboardDidShow", () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener("keyboardDidHide", () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  if (Platform.OS === "ios") {
    return (
      <InputAccessoryView nativeID={nativeID}>
        <View
          style={[
            styles.container,
            { backgroundColor: barBg, borderTopColor: borderColor },
          ]}
        >
          <View style={{ flex: 1 }} />
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onDone}
            style={styles.doneBtn}
            hitSlop={{ top: 10, bottom: 10, left: 15, right: 15 }}
          >
            <Text style={[styles.doneText, { color: textColor }]}>
              {doneText}
            </Text>
          </TouchableOpacity>
        </View>
      </InputAccessoryView>
    );
  }

  if (Platform.OS === "android" && keyboardVisible) {
    return (
      <View
        style={[
          styles.containerAndroid,
          { backgroundColor: barBg, borderTopColor: borderColor },
        ]}
      >
        <View style={{ flex: 1 }} />
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onDone}
          style={styles.doneBtn}
          hitSlop={{ top: 10, bottom: 10, left: 15, right: 15 }}
        >
          <Text style={[styles.doneText, { color: textColor }]}>
            {doneText}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return null;
};

export default KeyboardToolbar;

const styles = StyleSheet.create({
  container: {
    height: 44,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderTopWidth: 1,
  },
  containerAndroid: {
    height: 40,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderTopWidth: 1,
  },
  doneBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  doneText: {
    fontSize: textScale(16),
    fontWeight: "600",
  },
});
