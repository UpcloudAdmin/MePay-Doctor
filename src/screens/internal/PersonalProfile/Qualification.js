import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  FlatList,
  BackHandler,
} from "react-native";
import React, { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { updateProfileDraft } from "../../../features/doctor/doctorSlice";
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
  const SavedProfile = useSelector((state) => state?.profile?.profile?.data || state?.getProfile?.data);
  const StreamList = useSelector((state) => state?.lookup?.stream?.data || state?.stream?.data);
  const dispatch = useDispatch();

  // Stream is set once on the profile; new education uses that stream directly
  const getSavedStream = () => {
    const profile = (Array.isArray(SavedProfile) ? SavedProfile[0] : SavedProfile) || {};
    const lookup = Array.isArray(StreamList) ? StreamList : Array.isArray(StreamList?.data) ? StreamList.data : [];
    const candidates = [
      route?.params?.currentStreamId ? { id: route.params.currentStreamId, name: route?.params?.currentStreamName } : null,
      Array.isArray(profile?.streamDetails) ? profile.streamDetails[0] : null,
      profile?.stream,
      profile?.doctorProfile?.stream,
      ...(Array.isArray(profile?.degreeDetails) ? profile.degreeDetails.map((d) => d?.streamId) : []),
      ...(Array.isArray(profile?.collegeDetails) ? profile.collegeDetails.map((c) => c?.streamId) : []),
      profileDraft?.streamId ? { id: profileDraft.streamId, name: profileDraft?.selectedStream } : null,
    ];
    for (const c of candidates) {
      if (!c) continue;
      if (typeof c === "object") {
        const id = c?.id || c?._id;
        if (!id) continue;
        if (lookup.length === 0) return { id, name: c?.name || c?.label || "" };
        // Only use ids the stream list knows (skips old invalid ids)
        const known = lookup.find((s) => s?.id === id || s?._id === id);
        if (known) return { id, name: known.name || c?.name || "" };
        continue;
      }
      const str = String(c).trim();
      if (!str) continue;
      const found = lookup.find((s) => s?.id === str || s?._id === str || s?.name === str);
      if (found) return { id: found.id || found._id, name: found.name };
      // Raw id not in the stream list: only trust it while the list hasn't loaded
      if (lookup.length === 0 && /^[a-f0-9]{24}$/i.test(str)) return { id: str, name: "" };
    }
    return null;
  };

  const handleAddNewEducation = () => {
    const stream = getSavedStream();
    // Start a fresh entry: drop the previous degree / college / year picks
    dispatch(
      updateProfileDraft({
        selectedDegree: "",
        degree: "",
        degreeId: "",
        selectedCollege: "",
        college: "",
        collegeId: "",
        selectedYear: "",
        year: "",
        editIndex: null,
        ...(stream ? { streamId: stream.id, selectedStream: stream.name, stream: stream.name } : {}),
      })
    );
    if (stream?.id) {
      navigation?.navigate("SelectDegree", { streamId: stream.id, selectedStream: stream.name });
    } else {
      navigation?.navigate("SelectStream");
    }
  };

  const [isEditing, setIsEditing] = useState(false);
  // Snapshot of the list when this screen opened, to tell if anything was added / edited
  const initialEduRef = useRef(JSON.stringify(reduxEduList));
  // Last "entry added" signal from SelectYear that was already passed on
  const handledAddRef = useRef(null);

  // The list comes from redux (filled from get-profile's educationDetails by Personal
  // Profile and updated by the Select* screens). Fall back to the card data only if empty.
  let data = [...reduxEduList];
  if (data.length === 0) {
    const fallback =
      (Array.isArray(ProfileState?.educationDetails) && ProfileState.educationDetails.length > 0 && ProfileState.educationDetails) ||
      (Array.isArray(ProfileState?.degreeDetails) && ProfileState.degreeDetails) ||
      [];
    data = fallback.map((item) => ({
      degree: item?.degree?.name || item?.name || item?.degreeName || (typeof item?.degree === "string" ? item.degree : ""),
      degreeId: item?.degree?.id || item?.id || "",
      name: item?.college?.name || item?.collegeName || (typeof item?.college === "string" ? item.college : ""),
      collegeId: item?.college?.id || item?.collegeId || "",
      year: item?.yearOfPassing ?? item?.year ?? item?.passingYear ?? "",
    }));
  }
  // Keep each entry's position in the redux list so an edit replaces the right one
  data = data
    .map((item, i) => ({ ...item, listIndex: i }))
    .filter((item) => item?.name || item?.degree || item?.year);

  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const textColor = isDark ? appColors?.white : appColors?.black;
  const bgColor = isDark ? appColors?.black : appColors?.white;
  const cardBg = isDark ? "#2C2C2C" : "#F2F2F4";
  const blueColor = isDark ? "#60A5FA" : "#0B4398";

  // Back to Personal Profile; if the list changed, ask it to save
  const goBackToProfile = () => {
    const addedAt = route?.params?.educationAddedAt;
    const changed =
      JSON.stringify(reduxEduList) !== initialEduRef.current ||
      Boolean(addedAt && addedAt !== handledAddRef.current);
    if (changed) {
      initialEduRef.current = JSON.stringify(reduxEduList);
      handledAddRef.current = addedAt;
    }
    // pop: return to the existing Personal Profile instead of pushing a new one,
    // which would reload from the server and drop the unsaved entry
    navigation?.navigate(
      "PersonalProfile",
      { ...(route?.params || {}), ...(changed ? { educationChangedAt: Date.now() } : {}) },
      { merge: true, pop: true }
    );
  };

  // Android hardware back goes through the same path
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        goBackToProfile();
        return true;
      });
      return () => sub.remove();
    }, [reduxEduList, route?.params])
  );

  // Seed the draft with the entry being edited, so the pickers keep the parts
  // that are not changed and SelectYear replaces this entry instead of adding one.
  const startEdit = (item, index) => {
    dispatch(
      updateProfileDraft({
        editIndex: index,
        selectedDegree: item?.degree || "",
        degree: item?.degree || "",
        degreeId: item?.degreeId || "",
        selectedCollege: item?.name || "",
        college: item?.name || "",
        collegeId: item?.collegeId || "",
        selectedYear: item?.year ? String(item.year) : "",
        year: item?.year ? String(item.year) : "",
      })
    );
  };

  const renderItem = ({ item }) => {
    const index = item.listIndex;
    if (isEditing) {
      // Edit Mode UI: Individual touchable links for College, Degree, and Year
      return (
        <View style={[styles.card, { backgroundColor: cardBg }]}>
          {item.name ? (
            <View style={styles.cardRow}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                  startEdit(item, index);
                  navigation?.navigate("SelectCollege", {
                    selectedCollege: item?.name,
                    selectedDegree: item?.degree,
                    selectedYear: item?.year,
                    collegeId: item?.collegeId,
                    degreeId: item?.degreeId,
                    streamId: item?.streamId || route?.params?.currentStreamId || profileDraft?.streamId,
                  });
                }}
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
                  onPress={() => {
                    startEdit(item, index);
                    navigation?.navigate("SelectDegree", {
                      selectedDegree: item?.degree,
                      selectedCollege: item?.name,
                      selectedYear: item?.year,
                      degreeId: item?.degreeId,
                      collegeId: item?.collegeId,
                      streamId: item?.streamId || route?.params?.currentStreamId || profileDraft?.streamId,
                    });
                  }}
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
                  onPress={() => {
                    startEdit(item, index);
                    navigation?.navigate("SelectYear", {
                      selectedYear: item?.year,
                      selectedCollege: item?.name,
                      selectedDegree: item?.degree,
                      collegeId: item?.collegeId,
                      degreeId: item?.degreeId,
                    });
                  }}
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
        onPress={handleAddNewEducation}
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
            onPress={goBackToProfile}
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
          ListEmptyComponent={
            <Text style={[styles.emptyText, { color: textColor }]}>
              {t("translation.noEducationAdded") || "No education added"}
            </Text>
          }
          showsVerticalScrollIndicator={false}
        />
      </View>
    </ScreenWrapper>
  );
};

export default Qualification;

const styles = StyleSheet.create({
  emptyText: {
    textAlign: "center",
    marginTop: 32,
    marginBottom: 16,
    fontSize: textScale(14),
    opacity: 0.6,
  },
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
