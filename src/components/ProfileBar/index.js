import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React from "react";
import { appColors } from "../../utils/appColors";
import * as Progress from "react-native-progress";
import { imagePath } from "../../utils/imagePath";
import { useAppCommonDataProvider } from "../../navigation/AppCommonDataProvider";
import { textScale } from "../../utils/responsiveStyle";

const ProfileBar = ({
  text,
  onPress,
  progress,
  workingText,
  workingValue,
  bstyle,
  progressValue,
}) => {
  const { colorScheme } = useAppCommonDataProvider();

  const numericProgress = typeof progressValue === "number"
    ? progressValue
    : parseFloat(progressValue) || 0;

  const displayPercentage = typeof progressValue === "number"
    ? `${Math.round(progressValue)}%`
    : progressValue
      ? String(progressValue).includes("%")
        ? progressValue
        : `${Math.round(parseFloat(progressValue) || 0)}%`
      : "0%";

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
          {bstyle && (
            <Text
              style={[
                styles.profileTitle1,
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
          )}
        </View>
        {progress ? (
          <View style={styles.progressWrapper}>
            <Text
              style={[
                styles.progressTextAbsolute,
                { color: appColors?.lightblue || "#77B8FF" },
              ]}
            >
              {displayPercentage}
            </Text>
            <View style={styles.barAndArrowRow}>
              <Progress.Bar
                progress={Math.min(1, Math.max(0, numericProgress / 100))}
                width={150}
                color={appColors?.lightblue || "#77B8FF"}
                unfilledColor="transparent"
                borderColor={appColors?.lightblue || "#77B8FF"}
                borderWidth={1}
                height={8}
                borderRadius={4}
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
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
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
                  {typeof workingValue === "string" && workingValue.trim() !== ""
                    ? workingValue
                    : typeof workingText === "string" && workingText.trim() !== ""
                    ? workingText
                    : "9AM-4:30PM"}
                </Text>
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
    borderBottomWidth: 1,
    justifyContent: "space-between",
    alignSelf: "center",
    alignItems: "center",
    paddingRight: 12,
    paddingLeft: 12,
    height: 89,
    width: "100%",
  },
  profileInfo: {
    alignItems: "flex-start",
    justifyContent: "center",
    marginRight: 10,
    height: 50,
  },
  profileTitle: {
    fontSize: textScale(16),
    fontWeight: "700",
    color: appColors?.black,
    minWidth: 136,
  },
  profileTitle1: {
    fontSize: textScale(16),
    fontWeight: "600",
    color: appColors?.black,
    paddingLeft: 8,
  },
  progressContainer: {
    height: 50,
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
  progressTextAbsolute: {
    position: "absolute",
    top: -18,
    textAlign: "center",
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

export default ProfileBar;
