// import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
// import React from 'react';

// const SimpleButton = ({buttonText, width, backgroundColor,onPress}) => {
//   return (
//     <TouchableOpacity
//       onPress={onPress}
//       style={{
//         height: 50,
//         justifyContent: "center",
//         backgroundColor: backgroundColor ? backgroundColor : "red",
//         width: width,
//         alignSelf: "center",
//         borderRadius: 10,
//       }}
//     >
//       <Text style={{ textAlign: "center" }}>{buttonText}</Text>
//     </TouchableOpacity>
//   );
// };

// export default SimpleButton;

// const styles = StyleSheet.create({});
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React from "react";
import { widthPercentageToDP } from "react-native-responsive-screen";
import { imagePath } from "../../utils/imagePath";
import { appColors } from "../../utils/appColors";
import { useAppCommonDataProvider } from "../../navigation/AppCommonDataProvider";
import { textScale } from "../../utils/responsiveStyle";

const SimpleButton = ({ onPress, buttonText, width, backgroundColor, disabled, style }) => {
  const { colorScheme } = useAppCommonDataProvider();

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      disabled={disabled}
      onPress={onPress}
      style={[
        {
          height: 48,
          justifyContent: "center",
          backgroundColor: backgroundColor || (disabled ? "#E5E7EB" : "#F3F4F6"),
          opacity: disabled ? 0.6 : 1,
          width: width || "100%",
          paddingHorizontal: 20,
          alignSelf: "center",
          borderRadius: 8,
        },
        style,
      ]}
    >
      <Text
        style={{
          alignSelf: "center",
          fontSize: textScale(18),
          fontWeight: "600",
          color: disabled ? "#9CA3AF" : (colorScheme === "light" ? "#374151" : appColors?.white),
        }}
      >
        {buttonText}
      </Text>
    </TouchableOpacity>
  );
};

export default SimpleButton;

const styles = StyleSheet.create({});
