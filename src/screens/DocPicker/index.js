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

const DocPicker = () => {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View
        style={{
          flex: 0.2,
          paddingLeft: 20,
          justifyContent: "center",
        }}
      >
        <Text style={{ color: "#000000", fontSize: 22, fontWeight: "600" }}>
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
  return (
    <TouchableOpacity style={styles.optionItem} onPress={onPress}>
      <Image source={imagePath.plusIcon} style={styles.plusIcon} />
      <Image source={icon} style={styles.icon} />
      <Text style={styles.label}>{label}</Text>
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
