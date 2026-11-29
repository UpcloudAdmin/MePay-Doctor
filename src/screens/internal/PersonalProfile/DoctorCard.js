// DoctorCard.js

import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { imagePath } from "../../../utils/imagePath";
import { textScale } from "../../../utils/responsiveStyle";

const DoctorCard = ({
  doctorName,
  doctorPhoto,
  name,
  specialization,
  address,
  title,
  description,
  buttonText,
  onPressApp,
}) => {
  const displayName = doctorName || "Dr. Doctor";
  const displayTitle = title || name;
  const displayDesc =
    description ||
    specialization ||
    "Download WITHME app to connect with me & book online appointments, call clinic, stay in touch, keep a digital medical record and so much more!!";
  const displayBtn = buttonText || address || "DOWNLOAD THE APP NOW!";

  const photoSource = doctorPhoto
    ? typeof doctorPhoto === "string"
      ? { uri: doctorPhoto }
      : doctorPhoto
    : imagePath.demoProfile;

  return (
    <View style={styles.container}>
      {/* Top Half: Red Gradient with Top Handle, Circular Profile Photo & Doctor Name */}
      <View style={styles.header}>
        {/* Gradient is only a background layer; the header View owns the layout,
            so the content can never overflow the painted area. */}
        <LinearGradient
          colors={["#FF2D55", "#C70024"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {/* Top Notch / Handle Bar */}
        <View style={styles.topNotchBar} />

        {/* Circular Profile Avatar */}
        <View style={styles.profileImageContainer}>
          <Image
            style={styles.profileImage}
            source={photoSource}
          />
        </View>

        {/* Doctor Name */}
        <Text style={styles.doctorNameText} numberOfLines={2}>
          {displayName}
        </Text>
      </View>

      {/* Bottom Half: White Card with New High-Res Logo and App Info */}
      <View style={styles.whiteCard}>
        {displayTitle ? (
          <Text style={styles.titleText}>{displayTitle}</Text>
        ) : (
          <Text style={styles.titleText}>
            Hi! You can now find me on the <Text style={styles.boldText}>WITHME App</Text>
          </Text>
        )}

        <Image
          style={styles.appLogo}
          source={imagePath.appIconLogo}
        />

        <Text style={styles.descriptionText}>{displayDesc}</Text>

        <TouchableOpacity activeOpacity={0.8} onPress={onPressApp}>
          <Text style={styles.actionButtonText}>{displayBtn}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 18,
    marginHorizontal: 22,
    borderRadius: 36,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 5,
  },
  header: {
    width: "100%",
    alignItems: "center",
    paddingTop: 16,
    paddingBottom: 24,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    overflow: "hidden",
    // Solid fallback so the header stays red even if the gradient fails to paint
    backgroundColor: "#E0193F",
  },
  topNotchBar: {
    width: 44,
    height: 4.5,
    borderRadius: 3,
    backgroundColor: "#000000",
    marginBottom: 18,
  },
  profileImageContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.4)",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  profileImage: {
    width: "100%",
    height: "100%",
    borderRadius: 60,
    resizeMode: "cover",
  },
  doctorNameText: {
    fontSize: textScale(18),
    fontWeight: "600",
    color: "#FFFFFF",
    textAlign: "center",
    marginTop: 14,
    paddingHorizontal: 16,
  },
  whiteCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 28,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  titleText: {
    fontSize: textScale(14),
    fontWeight: "400",
    color: "#000000",
    textAlign: "center",
  },
  boldText: {
    fontWeight: "700",
    color: "#000000",
  },
  appLogo: {
    width: 72,
    height: 72,
    borderRadius: 16,
    resizeMode: "contain",
    marginVertical: 18,
  },
  descriptionText: {
    fontSize: textScale(13.5),
    fontWeight: "400",
    color: "#374151",
    textAlign: "center",
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  actionButtonText: {
    fontSize: textScale(13.5),
    fontWeight: "600",
    color: "#E11D48",
    textAlign: "center",
    marginTop: 18,
    letterSpacing: 0.2,
  },
});

export default DoctorCard;
