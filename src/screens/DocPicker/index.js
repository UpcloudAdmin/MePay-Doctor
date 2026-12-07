import {
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React from "react";
import { imagePath } from "../../utils/imagePath";
import { FlatGrid } from "react-native-super-grid";
import { useAppCommonDataProvider } from "../../navigation/AppCommonDataProvider";

const useDocPickerTheme = () => {
  const { colorScheme } = useAppCommonDataProvider() || {};
  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const isJustDark = colorScheme === "justDark";
  return {
    bg: isJustDark ? "#000000" : isDark ? "#1A1A1A" : "#FFFFFF",
    text: isDark ? "#FFFFFF" : "#000000",
    tile: isJustDark ? "#121212" : isDark ? "#2C2C2C" : "lightgrey",
  };
};

const DocPicker = () => {
  const theme = useDocPickerTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View
        style={{
          flex: 0.2,
          paddingLeft: 20,
          justifyContent: "center",
        }}
      >
        <Text style={{ color: theme.text, fontSize: 22, fontWeight: "600" }}>
          New Record
        </Text>
      </View>

      <View style={styles.container}>
        <OptionItem icon={imagePath.cameraPick} label="Camera" />
        <OptionItem icon={imagePath.flowerIcon} label="Gallery" />
        <OptionItem icon={imagePath.clipBoard} label="PDF" />
      </View>
      <View
        style={{ flex: 0.2, justifyContent: "center", alignItems: "center" }}
      >
        <TouchableOpacity
          style={{
            width: 280,
            height: 48,
            borderRadius: 10,
            backgroundColor: "#5D6BE7",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 17, fontWeight: "600", color: "#FFFFFF" }}>
            Add Records
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default DocPicker;
const OptionItem = ({ icon, label, onPress }) => {
  const theme = useDocPickerTheme();
  return (
    <TouchableOpacity style={[styles.optionItem, { backgroundColor: theme.tile }]} onPress={onPress}>
      <Image source={imagePath.plusIcon} style={styles.plusIcon} />
      <Image source={icon} style={styles.icon} />
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 0.6,
    paddingLeft: 20,
    flexDirection: "row",
    // backgroundColor: "red",
  },
  optionItem: {
    width: 82,
    height: 82,
    borderRadius: 10,
    backgroundColor: "lightgrey",
    justifyContent: "center",
    marginRight: 10,
  },
  plusIcon: {
    alignSelf: "flex-end",
    marginRight: 10,
  },
  icon: {
    alignSelf: "center",
  },
  label: {
    fontWeight: "600",
    textAlign: "center",
    fontSize: 15,
    color: "#000000",
    marginTop: 5,
  },
});
