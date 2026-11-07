import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React from "react";
import { appColors } from "../../utils/appColors";
import * as Progress from "react-native-progress";
import { imagePath } from "../../utils/imagePath";
import { useAppCommonDataProvider } from "../../navigation/AppCommonDataProvider";
import { textScale } from "../../utils/responsiveStyle";

const BankProfileBar = ({ text, onPress, progress, workingText }) => {
  const { colorScheme } = useAppCommonDataProvider();
  return (
    <View
      style={[
        styles.container,
        {
          borderBottomColor:
            colorScheme === "light" ? appColors?.gray : appColors?.loaderColor,
        },
      ]}
    >
      <TouchableOpacity onPress={onPress} style={styles.progressContainer}>
        <View style={styles.profileInfo}>
          <Text
            style={[
              styles.profileTitle,
              {
                color:
                  colorScheme === "light"
                    ? appColors?.black
                    : appColors?.lightWhite,
              },
            ]}
          >
            {text}
          </Text>
        </View>
        {progress ? (
          <View style={styles.progressWrapper}>
            <Text style={styles.progressText}>57%</Text>
            <View style={styles.barAndArrowRow}>
              <Progress.Bar
                progress={0.7}
                width={150}
                color={appColors?.lightblue}
              />
              <Image
                tintColor={
                  colorScheme === "light" ? appColors?.black : appColors?.white
                }
                source={imagePath.chevron}
                style={styles.chevronImage}
              />
            </View>
          </View>
        ) : (
          <View style={styles.rightContainer}>
            {workingText && (
              <View style={styles.profileInfo}>
                <Text style={styles.profileTitle}>9AM-4:30PM</Text>
              </View>
            )}
            <Image
              tintColor={
                colorScheme === "light" ? appColors?.black : appColors?.white
              }
              source={imagePath.chevron}
              style={styles.chevronImage}
            />
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    paddingVertical: "5%",
    borderBottomWidth: 1,
    borderBottomColor: appColors?.gray,
    justifyContent: "space-between",
    paddingRight: 12,
    paddingLeft: 12,
  },
  profileInfo: {
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    height: 50,
  },
  profileTitle: {
    fontSize: textScale(16),
    fontWeight: "700",
    color: appColors?.black,
  },
  profileTitle1: {
    fontSize: textScale(16),
    fontWeight: "600",
    color: appColors?.black,
    paddingLeft: 8,
  },
  progressContainer: {
    height: 50,
    paddingTop: 5,
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressWrapper: {
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  progressText: {
    position: "absolute",
    top: -18,
    textAlign: "center",
    color: appColors?.lightblue,
    fontSize: textScale(12),
    fontWeight: "600",
  },
  barAndArrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rightContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  chevronImage: {
    alignSelf: "center",
  },
});

export default BankProfileBar;
