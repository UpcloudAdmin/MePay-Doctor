import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Vibration,
} from "react-native";
import React, { useEffect } from "react";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
  heightPercentageToDP,
} from "react-native-responsive-screen";
import { imagePath } from "../../utils/imagePath";
import { appColors } from "../../utils/appColors";
import PasswordError from "../PasswordError";
import { useAppCommonDataProvider } from "../../navigation/AppCommonDataProvider";
import { textScale } from "../../utils/responsiveStyle";
import { FIELD_UNDERLINE_WIDTH, getFieldUnderlineColor } from "../../utils/fieldUnderline";
const CommonTextInput = ({
  label,
  onChangeText,
  value,
  onChangeEye,
  eyeValue,
  initvalue,
  sucess,
  passwordFocus,
  onFocus,
  onBlur,
  style,
  maxlength,
  keyboardType,
  editable,
  focus,
  error,
  phoneLength,
}) => {
  const { colorScheme } = useAppCommonDataProvider();

  // Determine border color based on state (hoisted function)
  function getBorderColor() {
    if (error) return "#EF4444"; // Red for error
    if (sucess) return "#10B981"; // Green for success
    if (focus) return "#3B82F6"; // Blue for focus
    return getFieldUnderlineColor(colorScheme); // Default grey
  }

  // Trigger vibration when there's an error
  useEffect(() => {
    if (error && value && value.length > 0) {
      Vibration.vibrate(100); // Vibrate for 100ms
    }
  }, [error, value]);
  if (label?.includes("Password")) {
    return (
      <View style={{ height: 75 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            borderBottomColor: sucess
              ? appColors?.green
              : appColors?.loaderColor,
            borderBottomWidth: FIELD_UNDERLINE_WIDTH,
            width: "100%",
            marginTop: "10%",
          }}
        >
          <TextInput
            inputAccessoryViewID="appKeyboardToolbar"
            secureTextEntry={eyeValue}
            placeholder={label}
            onFocus={onFocus}
            placeholderTextColor={appColors?.loaderColor}
            onBlur={onBlur}
            onChangeText={onChangeText}
            value={value}
            style={{
              width: "90%",
              height: 40,
              fontSize: textScale(17),
              paddingBottom: 10,
              color:
                colorScheme === "light" ? appColors?.black : appColors?.white,
            }}
          />
          <TouchableOpacity
            onPress={onChangeEye}
            style={{}}
          >
            <Image
              source={eyeValue ? imagePath.eyeClose : imagePath.eyeOpen}
              style={{
                height: 17,
                width: 17,
              }}
            />
          </TouchableOpacity>
        </View>
        {value?.length !== 0 && (
          <View>
            <PasswordError
              passwordFocus={passwordFocus}
              passwordCheck={!passwordFocus && value?.length !== 0}
              value={value}
            />
          </View>
        )}
      </View>
    );
  }
  if (initvalue) {
    return (
      <View style={{ marginBottom: 12 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginTop: 16,
            borderBottomColor: getBorderColor(),
            borderBottomWidth: FIELD_UNDERLINE_WIDTH,
            width: "100%",
            paddingBottom: 4,
          }}
        >
          <Text
            style={{
              color: colorScheme === "light" ? "black" : "white",
              marginRight: 10,
              fontSize: textScale(18),
              fontWeight: "600",
            }}
          >
            {initvalue}
          </Text>
          <TextInput
            inputAccessoryViewID="appKeyboardToolbar"
            onChangeText={onChangeText}
            value={value}
            editable={editable}
            keyboardType={keyboardType ? keyboardType : "default"}
            placeholder={label}
            placeholderTextColor={
              colorScheme === "light" ? "#9CA3AF" : "#6B7280"
            }
            maxLength={maxlength}
            onFocus={onFocus}
            onBlur={onBlur}
            style={[
              {
                flex: 1,
                height: 44,
                fontSize: textScale(18),
                fontWeight: "500",
                color: colorScheme === "light" ? "black" : "white",
                letterSpacing: 0.3,
                padding: 0,
                paddingLeft: 3,
                margin: 0,
              },
              style,
            ]}
          />
        </View>
      </View>
    );
  }
  return (
    <View style={{ marginBottom: 12 }}>
      <TextInput
        inputAccessoryViewID="appKeyboardToolbar"
        onChangeText={onChangeText}
        value={value}
        editable={editable}
        keyboardType={keyboardType ? keyboardType : "default"}
        placeholder={label}
        placeholderTextColor={colorScheme === "light" ? "#9CA3AF" : "#6B7280"}
        maxLength={maxlength}
        onFocus={onFocus}
        onBlur={onBlur}
        style={[
          {
            height: 48,
            paddingBottom: 8,
            paddingLeft: 3,
            fontSize: textScale(18),
            fontWeight: "500",
            marginTop: 16,
            borderBottomColor: getBorderColor(),
            borderBottomWidth: FIELD_UNDERLINE_WIDTH,
            color: colorScheme === "light" ? "black" : "white",
            letterSpacing: 0.3,
            width: "100%",
          },
          style,
        ]}
      />
    </View>
  );
};

export default CommonTextInput;

const styles = StyleSheet.create({});
