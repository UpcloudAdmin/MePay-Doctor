import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  FlatList,
} from "react-native";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { appColors } from "../../../utils/appColors";
import { imagePath } from "../../../utils/imagePath";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { textScale } from "../../../utils/responsiveStyle";

const Qualification = ({ navigation, route }) => {
  const { t } = useLocalization();
  const { colorScheme } = useAppCommonDataProvider();
  const reduxEduList = useSelector((state) => state?.doctor?.educationList) || [];
  const profileDraft = useSelector((state) => state?.doctor?.profileDraft);
  const ProfileState = useSelector((state) => state?.doctor?.card?.data) || {};

  const [isEditing, setIsEditing] = useState(false);

  let rawData = [...reduxEduList];

  if (rawData.length === 0 && Array.isArray(ProfileState?.degreeDetails) && ProfileState.degreeDetails.length > 0) {
    ProfileState.degreeDetails.forEach((item) => {
      rawData.push({
        degree: item?.degree?.name || item?.name || item?.degreeName || (typeof item?.degree === "string" ? item.degree : ""),
        name: item?.college?.name || item?.collegeName || item?.college || item?.university || "",
        year: item?.year || item?.passingYear || item?.completionYear || "",
      });
    });
  }

  if (route?.params?.selectedCollege || route?.params?.selectedDegree || profileDraft?.selectedCollege || profileDraft?.selectedDegree) {
    const routeEdu = {
      name: route?.params?.selectedCollege || profileDraft?.selectedCollege || profileDraft?.college || "",
      year: route?.params?.selectedYear || profileDraft?.selectedYear || profileDraft?.year || "",
      degree: route?.params?.selectedDegree || profileDraft?.selectedDegree || profileDraft?.degree || "",
    };
    if (routeEdu.name || routeEdu.degree) {
      rawData.push(routeEdu);
    }
  }

  // Deduplicate array items in data (prevent duplicate degrees)
  let data = [];
  rawData.forEach((item) => {
    if (!item?.name && !item?.degree && !item?.year) return;
    const itemDeg = String(item?.degree || "").trim().toLowerCase();
    const itemName = String(item?.name || "").trim().toLowerCase();

    const isDup = data.some((existing) => {
      const existingDeg = String(existing?.degree || "").trim().toLowerCase();
      const existingName = String(existing?.name || "").trim().toLowerCase();
      if (itemDeg && existingDeg && itemDeg === existingDeg) {
        if (!itemName || !existingName || itemName === existingName) {
          return true;
        }
      }
      return false;
    });

    if (!isDup) {
      data.push(item);
    }
  });

  if (data.length === 0) {
    data = [
      {
        name: "Indira Gandhi Memorial Ayurvedic Medical College & Hospital, Bhubaneswar",
        year: "2012",
        degree: "BAMS",
      },
    ];
  }

  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const textColor = isDark ? appColors?.white : appColors?.black;
  const bgColor = isDark ? appColors?.black : appColors?.white;
  const cardBg = isDark ? "#1E293B" : "#F2F2F4";
  const blueColor = isDark ? "#60A5FA" : "#0B4398";

  const handleEditEducation = (item) => {
    navigation?.navigate("SelectStream", {
      selectedCollege: item?.name,
      selectedDegree: item?.degree,
      selectedYear: item?.year,
    });
  };

  const renderItem = ({ item }) => {
    if (isEditing) {
      // Edit Mode UI: Individual touchable links for College, Degree, and Year
      return (
        <View style={[styles.card, { backgroundColor: cardBg }]}>
          {item.name ? (
            <View style={styles.cardRow}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() =>
                  navigation?.navigate("SelectCollege", {
                    selectedCollege: item?.name,
                    selectedDegree: item?.degree,
                    selectedYear: item?.year,
                    collegeId: item?.collegeId,
                    degreeId: item?.degreeId,
                    streamId: item?.streamId || profileDraft?.streamId,
                  })
                }
                style={{ flexDirection: "row", alignItems: "flex-start", flex: 1 }}
              >
                <Image
                  source={imagePath.DegreeHat}
                  style={[styles.cardIcon, { tintColor: blueColor }]}
                  resizeMode="contain"
                />
                <Text style={[styles.collegeTextEdit, { color: blueColor }]}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}

          <View style={[styles.cardRow, { marginTop: item.name ? 16 : 0 }]}>
            <Image
              source={imagePath.degree}
              style={[styles.cardIcon, { tintColor: blueColor }]}
              resizeMode="contain"
            />
            <View style={styles.degreeRow}>
              {item?.degree ? (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() =>
                    navigation?.navigate("SelectDegree", {
                      selectedDegree: item?.degree,
                      selectedCollege: item?.name,
                      selectedYear: item?.year,
                      degreeId: item?.degreeId,
                      collegeId: item?.collegeId,
                      streamId: item?.streamId || profileDraft?.streamId,
                    })
                  }
                  style={{ flex: 1 }}
                >
                  <Text style={[styles.degreeYearTextEdit, { color: blueColor }]}>
                    {item.degree}
                  </Text>
                </TouchableOpacity>
              ) : null}
              {item?.year ? (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() =>
                    navigation?.navigate("SelectYear", {
                      selectedYear: item?.year,
                      selectedCollege: item?.name,
                      selectedDegree: item?.degree,
                      collegeId: item?.collegeId,
                      degreeId: item?.degreeId,
                    })
                  }
                >
                  <Text style={[styles.degreeYearTextEdit, { color: blueColor, marginLeft: 12 }]}>
                    {item.year}
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        </View>
      );
    }

    // Normal (Non-Edit) Standard UI: Plain text, normal theme color
    const formattedDegree = item?.degree && item?.year
      ? `${item.degree} - ${item.year}`
      : `${item?.degree || ""}${item?.year || ""}`.trim();

    return (
      <View style={[styles.card, { backgroundColor: cardBg }]}>
        {item.name ? (
          <View style={styles.cardRow}>
            <Image
              source={imagePath.DegreeHat}
              style={[styles.cardIcon, { tintColor: textColor }]}
              resizeMode="contain"
            />
            <Text style={[styles.collegeTextNormal, { color: textColor }]}>
              {item.name}
            </Text>
          </View>
        ) : null}

        <View style={[styles.cardRow, { marginTop: item.name ? 12 : 0 }]}>
          <Image
            source={imagePath.degree}
            style={[styles.cardIcon, { tintColor: textColor }]}
            resizeMode="contain"
          />
          <Text style={[styles.degreeTextNormal, { color: textColor }]}>
            {formattedDegree}
          </Text>
        </View>
      </View>
    );
  };

  const renderFooter = () => (
    <View>
      <TouchableOpacity
        style={styles.addButton}
        activeOpacity={0.8}
        onPress={() => {
          navigation?.navigate("SelectStream");
        }}
      >
        <Image
          source={imagePath.add}
          style={styles.addIcon}
          tintColor="#FFFFFF"
        />
        <Text style={styles.addButtonText}>Add New Education</Text>
      </TouchableOpacity>
      <View style={styles.blueBottomLine} />
    </View>
  );

  return (
    <ScreenWrapper statusBarColor={bgColor}>
      <View style={{ flex: 1, backgroundColor: bgColor }}>
        {/* Header Bar */}
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              navigation?.navigate({ name: "PersonalProfile", params: route?.params, merge: true });
            }}
          >
            <Image
              source={imagePath.back}
              style={{ width: 24, height: 24, resizeMode: "contain", tintColor: textColor }}
            />
            <Text style={[styles.headerTitle, { color: textColor }]}>
              {t("translation.education") || "Education"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setIsEditing((prev) => !prev)}
            style={{
              paddingHorizontal: 16,
              paddingVertical: 6,
              borderRadius: 20,
              backgroundColor: isEditing
                ? "#007AFF"
                : isDark
                ? "rgba(59, 130, 246, 0.18)"
                : "#EFF6FF",
              borderWidth: 1,
              borderColor: isEditing
                ? "#007AFF"
                : isDark
                ? "rgba(59, 130, 246, 0.4)"
                : "#BFDBFE",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                fontSize: textScale(14),
                fontWeight: "600",
                color: isEditing ? "#FFFFFF" : "#007AFF",
              }}
            >
              {isEditing ? "Done" : "Edit"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Education List */}
        <FlatList
          data={data}
          renderItem={renderItem}
          keyExtractor={(_, index) => index.toString()}
          contentContainerStyle={{ paddingBottom: 40 }}
          ListFooterComponent={renderFooter}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </ScreenWrapper>
  );
};

export default Qualification;

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 8,
    justifyContent: "space-between",
    paddingRight: 20,
    paddingLeft: 10,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: textScale(28),
    fontWeight: "700",
    marginLeft: -6,
  },
  editText: {
    color: "#007AFF",
    fontWeight: "500",
    fontSize: 16,
  },
  card: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 18,
    marginHorizontal: 20,
    marginTop: 16,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  cardIcon: {
    width: 24,
    height: 24,
    marginRight: 14,
    marginTop: 2,
  },
  // Edit mode styles
  collegeTextEdit: {
    fontSize: 15,
    fontWeight: "500",
    flex: 1,
    lineHeight: 20,
    textDecorationLine: "underline",
  },
  degreeRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  degreeYearTextEdit: {
    fontSize: 15,
    fontWeight: "500",
    textDecorationLine: "underline",
  },
  // Normal mode styles
  collegeTextNormal: {
    fontSize: 15,
    fontWeight: "500",
    flex: 1,
    lineHeight: 20,
  },
  degreeTextNormal: {
    fontSize: 15,
    fontWeight: "500",
    flex: 1,
  },
  addButton: {
    backgroundColor: "#438FE2",
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 8,
  },
  addIcon: {
    width: 18,
    height: 18,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: textScale(16),
  },
  blueBottomLine: {
    height: 1.5,
    backgroundColor: "#3B82F6",
    marginHorizontal: 15,
    marginTop: 20,
  },
});
