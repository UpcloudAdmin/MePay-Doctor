import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useState } from "react";
import { appColors } from "../../../utils/appColors";
import { imagePath } from "../../../utils/imagePath";

const PaperInput = ({
  value,
  onChangeText,
  placeholder,
  label,
  styleContainer,
  onPress,
}) => {
  if (label?.includes("Name")) {
    return (
      <View style={[styles?.input, styleContainer]}>
        <Text
          style={{
            position: "absolute",
            top: -10,
            backgroundColor: "white",
            paddingHorizontal: 10,
            start: 10,
            color: appColors?.gray,
          }}
        >
          {label}
        </Text>
        <TextInput
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          style={{ width: "78%" }}
        />
        <TouchableOpacity onPress={onPress}>
          <Image source={imagePath.add} />
        </TouchableOpacity>
        <TouchableOpacity
          style={{ borderLeftWidth: 0.4, paddingLeft: 10 }}
          onPress={onPress}
        >
          <Image source={imagePath.add} />
        </TouchableOpacity>
      </View>
    );
  }
  return (
    <View style={[styles?.input, styleContainer]}>
      <Text style={styles?.label}>{label}</Text>
      <TextInput
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
      />
      <TouchableOpacity onPress={onPress}>
        <Image source={imagePath.add} />
      </TouchableOpacity>
    </View>
  );
};

export default PaperInput;

const styles = StyleSheet.create({
  input: {
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: appColors?.gray,
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    // width: "90%",
  },
  label: {
    position: "absolute",
    top: -10,
    backgroundColor: "white",
    paddingHorizontal: 10,
    start: 10,
    color: appColors?.gray,
  },
});
