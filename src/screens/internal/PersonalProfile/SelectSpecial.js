import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useCallback, useEffect, useState, useRef, useMemo } from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { imagePath } from "../../../utils/imagePath";
import { appColors } from "../../../utils/appColors";
import { useFocusEffect } from "@react-navigation/native";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { textScale } from "../../../utils/responsiveStyle";
import { getSpecialityHit } from "../../../features/lookup/lookupSlice";
import { useSelector, useDispatch } from "react-redux";
import { addSpecialty, updateProfileDraft } from "../../../features/doctor/doctorSlice";

import { getPostMethod } from "../../../utils/commonFunction";

import { useLocalization } from "../../../providers/LocalizationProvider";

const EMPTY_ARRAY = [];
const selectSpecialityState = (state) => state?.lookup?.speciality || state?.speciality;
const selectSpecialtyList = (state) => state?.doctor?.specialtyList || state?.SpecialtyList?.specialty;

const SelectSpecial = ({ navigation }) => {
  const { t } = useLocalization();
  const { colorScheme } = useAppCommonDataProvider();
  const [speciality, setSpeciality] = useState([]);
  const [deletedSpecialities, setDeletedSpecialities] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [viewMode, setViewMode] = useState("overview"); // 'overview' | 'edit' | 'search'
  const isInitialized = useRef(false);
  const inputRef = useRef(null);
  const dispatch = useDispatch();

  useFocusEffect(
    useCallback(() => {
      dispatch(getSpecialityHit());
    }, [dispatch])
  );

  const SpecialityState = useSelector(selectSpecialityState);
  const rawSpecialityList = useSelector(selectSpecialtyList);
  const Specialitylist = useMemo(() => {
    return Array.isArray(rawSpecialityList) ? rawSpecialityList : EMPTY_ARRAY;
  }, [rawSpecialityList]);

  useEffect(() => {
    if (!isInitialized.current) {
      if (Specialitylist.length > 0) {
        setSpeciality(Specialitylist);
        setViewMode("overview");
      } else {
        setViewMode("search");
      }
      isInitialized.current = true;
    }
  }, [Specialitylist]);

  const specialityArr = getSpecialityData(SpecialityState, speciality, searchText);

  const handleDeleteItem = (item) => {
    setSpeciality((prev) => prev.filter((itm) => itm !== item));
    setDeletedSpecialities((prev) => {
      if (!prev.includes(item)) {
        return [...prev, item];
      }
      return prev;
    });
  };

  const handleRestoreItem = (item) => {
    setDeletedSpecialities((prev) => prev.filter((itm) => itm !== item));
    setSpeciality((prev) => {
      if (!prev.includes(item)) {
        return [...prev, item];
      }
      return prev;
    });
  };

  const handleAddCustom = async () => {
    if (searchText.trim()) {
      const newCustom = searchText.trim().toUpperCase();
      setSearchText("");

      if (!speciality.includes(newCustom)) {
        setSpeciality((prev) => [...prev, newCustom]);
      }

      try {
        const payload = {
          name: newCustom,
          type: "speciality",
        };
        await getPostMethod("/dropdown/add-dropdown-value", payload);
        dispatch(getSpecialityHit());
      } catch (error) {
        console.log("Error adding custom dropdown value:", error);
      }
    }
  };

  const commitSpeciality = () => {
    if (speciality && speciality.length > 0) {
      dispatch(addSpecialty(speciality));
      dispatch(updateProfileDraft({ specialtyList: speciality }));
    }
  };

  // "Done" in edit mode: keep the screen open and show the overview
  const handleSave = () => {
    commitSpeciality();
    setViewMode("overview");
  };

  // "Save" in search mode: hand every selected speciality to the profile and go back
  const handleSaveAndClose = () => {
    if (!speciality || speciality.length === 0) return;
    commitSpeciality();
    navigation?.goBack();
  };

  const handleBackToProfile = () => {
    commitSpeciality();
    navigation?.goBack();
  };

  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const textColor = isDark ? appColors?.white : appColors?.black;

  return (
    <ScreenWrapper statusBarColor={isDark ? appColors?.black : appColors?.white}>
      <View style={[styles.container, { backgroundColor: isDark ? appColors?.black : appColors?.white }]}>
        {viewMode === "overview" && (
          /* View Mode 1: Overview View (Image 1) */
          <>
            {/* Header Bar */}
            <View style={styles.headerRowOverview}>
              <TouchableOpacity style={styles.backButton} onPress={handleBackToProfile}>
                <Image source={imagePath.back} style={{ width: 24, height: 24, resizeMode: "contain", tintColor: textColor }} />
                <Text style={[styles.headerTitle, { color: textColor }]}>{t("translation.speciality") || "Speciality"}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setViewMode("edit")}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 6,
                  borderRadius: 20,
                  backgroundColor: isDark ? "rgba(59, 130, 246, 0.18)" : "#EFF6FF",
                  borderWidth: 1,
                  borderColor: isDark ? "rgba(59, 130, 246, 0.4)" : "#BFDBFE",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    fontSize: textScale(14),
                    fontWeight: "600",
                    color: "#007AFF",
                  }}
                >
                  Edit
                </Text>
              </TouchableOpacity>
            </View>

            {/* List of selected specialities in brown/amber font */}
            <View style={styles.contentOverview}>
              <FlatList
                data={speciality}
                keyExtractor={(item, index) => `${item}-${index}`}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <View style={styles.overviewItemRow}>
                    <Text style={styles.overviewItemText}>
                      {String(item).toUpperCase()}
                    </Text>
                  </View>
                )}
              />
            </View>

            {/* Add More Speciality Blue Button at Bottom */}
            <View style={styles.blueButtonContainer}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setViewMode("search")}
                style={styles.blueButton}
              >
                <Text style={styles.blueButtonText}>Add More Speciality</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {viewMode === "edit" && (
          /* View Mode 2: Edit View (Image 2 - with 'done' button, red minus icons & green deleted items) */
          <>
            {/* Header Bar */}
            <View style={styles.headerRowOverview}>
              <TouchableOpacity style={styles.backButton} onPress={handleSave}>
                <Image source={imagePath.back} style={{ width: 24, height: 24, resizeMode: "contain", tintColor: textColor }} />
                <Text style={[styles.headerTitle, { color: textColor }]}>Speciality</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleSave}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 6,
                  borderRadius: 20,
                  backgroundColor: "#007AFF",
                  borderWidth: 1,
                  borderColor: "#007AFF",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    fontSize: textScale(14),
                    fontWeight: "600",
                    color: "#FFFFFF",
                  }}
                >
                  Done
                </Text>
              </TouchableOpacity>
            </View>

            {/* List of selected specialities with red minus icons + deleted items in green text */}
            <View style={styles.contentOverview}>
              <FlatList
                data={speciality}
                keyExtractor={(item, index) => `edit-selected-${item}-${index}`}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => handleDeleteItem(item)}
                    style={styles.selectedItemRow}
                  >
                    <Text style={styles.selectedItemText}>
                      {String(item).toUpperCase()}
                    </Text>
                    <View style={styles.minusBadge}>
                      <Text style={styles.minusText}>-</Text>
                    </View>
                  </TouchableOpacity>
                )}
                ListFooterComponent={() =>
                  deletedSpecialities && deletedSpecialities.length > 0 ? (
                    <View style={styles.unselectedSection}>
                      {deletedSpecialities.map((item, index) => (
                        <TouchableOpacity
                          key={`edit-deleted-${item}-${index}`}
                          activeOpacity={0.7}
                          onPress={() => handleRestoreItem(item)}
                          style={styles.unselectedItemRow}
                        >
                          <Text style={styles.unselectedGreenText}>
                            {String(item).toUpperCase()}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  ) : null
                }
              />
            </View>

            {/* Add More Speciality Blue Button at Bottom */}
            <View style={styles.blueButtonContainer}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setViewMode("search")}
                style={styles.blueButton}
              >
                <Text style={styles.blueButtonText}>Add More Speciality</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {viewMode === "search" && (
          /* View Mode 3: Search / Select View (Image 3) */
          <>
            {/* Header */}
            <View style={styles.headerRow}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => {
                  if (speciality && speciality.length > 0) {
                    setViewMode("overview");
                  } else {
                    navigation?.goBack();
                  }
                }}
              >
                <Image source={imagePath.back} style={{ width: 24, height: 24, resizeMode: "contain", tintColor: textColor }} />
                <Text style={[styles.headerTitle, { color: textColor }]}>Specialities</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.content}>
              {/* Search Bar */}
              <View style={[styles.searchBox, isDark && styles.searchBoxDark]}>
                <Image source={imagePath.search} style={{ tintColor: appColors?.loaderColor }} />
                <TextInput
                  ref={inputRef}
                  style={[styles.searchInput, { color: textColor }]}
                  placeholder="Search your specialty"
                  placeholderTextColor={colorScheme === "light" ? appColors?.darkGray : appColors?.loaderColor}
                  value={searchText}
                  onChangeText={(text) => setSearchText(text)}
                  onSubmitEditing={handleAddCustom}
                  returnKeyType="done"
                />
                <TouchableOpacity onPress={handleAddCustom} style={styles.addButton}>
                  <Text style={styles.addButtonText}>Add</Text>
                </TouchableOpacity>
              </View>

              {/* Initial state: "tap to add speciality" link when list is empty */}
              {(!speciality || speciality.length === 0) && (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => inputRef.current?.focus()}
                  style={styles.tapToAddContainer}
                >
                  <Text style={styles.tapToAddText}>tap to add speciality</Text>
                </TouchableOpacity>
              )}

              {/* Selected Specialities section */}
              {speciality && speciality.length > 0 && (
                <View style={styles.selectedContainer}>
                  <FlatList
                    data={speciality}
                    keyExtractor={(item, index) => `${item}-${index}`}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => handleDeleteItem(item)}
                        style={styles.selectedItemRow}
                      >
                        <Text style={styles.selectedItemText}>
                          {String(item).toUpperCase()}
                        </Text>
                        <View style={styles.minusBadge}>
                          <Text style={styles.minusText}>-</Text>
                        </View>
                      </TouchableOpacity>
                    )}
                  />
                </View>
              )}

              {/* Divider */}
              <View style={[styles.divider, { borderBottomColor: isDark ? appColors?.white : "black" }]} />

              {/* Available Specialities list */}
              <View style={{ flex: 1 }}>
                <FlatList
                  showsVerticalScrollIndicator={false}
                  data={specialityArr}
                  keyExtractor={(item, index) => `available-${item?.value || 'speciality'}-${index}`}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => {
                        setSpeciality([...speciality, item?.value]);
                      }}
                      style={[styles.availableItemRow, { borderBottomColor: isDark ? appColors?.loaderColor : "black" }]}
                    >
                      <Text style={[styles.availableItemText, { color: textColor }]}>
                        {String(item?.value).toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  )}
                />
              </View>
            </View>

            {/* Save button shown at bottom only when items are selected */}
            {speciality && speciality.length > 0 && (
              <View style={styles.saveButtonContainer}>
                <TouchableOpacity activeOpacity={0.8} onPress={handleSaveAndClose} style={styles.saveButton}>
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </View>
    </ScreenWrapper>
  );
};

export default SelectSpecial;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    paddingHorizontal: 15,
  },
  headerRowOverview: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    paddingHorizontal: 15,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "600",
    marginLeft: 5,
  },
  editButtonText: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "600",
    paddingRight: 10,
  },
  contentOverview: {
    flex: 1,
    paddingHorizontal: 25,
    paddingTop: 20,
  },
  overviewItemRow: {
    paddingVertical: 12,
  },
  overviewItemText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#C45A36",
    letterSpacing: 0.3,
  },
  blueButtonContainer: {
    paddingHorizontal: 25,
    paddingBottom: 25,
    paddingTop: 10,
  },
  blueButton: {
    backgroundColor: "#3B82F6",
    height: 48,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  blueButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    paddingHorizontal: 25,
    paddingTop: 16,
  },
  searchBox: {
    height: 44,
    backgroundColor: appColors?.searchBarColor || "#F3F4F6",
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  searchBoxDark: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: appColors?.loaderColor,
  },
  searchInput: {
    height: 44,
    paddingLeft: 8,
    fontSize: 15,
    fontWeight: "400",
    flex: 1,
  },
  addButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: "500",
    color: "#4B5563",
  },
  tapToAddContainer: {
    alignItems: "center",
    paddingVertical: 10,
  },
  tapToAddText: {
    fontSize: 15,
    color: "#3B82F6",
    fontStyle: "italic",
    textDecorationLine: "underline",
  },
  selectedContainer: {
    maxHeight: 180,
    paddingVertical: 4,
  },
  selectedItemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  selectedItemText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#C45A36",
    flex: 1,
    marginRight: 10,
  },
  minusBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#E53935",
    justifyContent: "center",
    alignItems: "center",
  },
  minusText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    marginTop: -2,
    lineHeight: 18,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: "#000000",
    marginVertical: 10,
  },
  availableItemRow: {
    borderBottomWidth: 1,
    borderBottomColor: "#000000",
    paddingVertical: 14,
    justifyContent: "center",
  },
  availableItemText: {
    fontSize: 15,
    fontWeight: "500",
    letterSpacing: 0.3,
  },
  saveButtonContainer: {
    paddingHorizontal: 25,
    paddingBottom: 25,
    paddingTop: 10,
  },
  saveButton: {
    backgroundColor: "#22C55E",
    height: 48,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  unselectedSection: {
    marginTop: 10,
  },
  unselectedItemRow: {
    paddingVertical: 8,
  },
  unselectedGreenText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#7CA84A",
    letterSpacing: 0.3,
  },
});

const getSpecialityData = (SpecialityState, selectedSpecialities = [], searchText = "") => {
  let SpecialityArr = [];
  
  let rawData = [];
  if (Array.isArray(SpecialityState)) {
    rawData = SpecialityState;
  } else if (Array.isArray(SpecialityState?.data)) {
    rawData = SpecialityState.data;
  } else if (Array.isArray(SpecialityState?.data?.data)) {
    rawData = SpecialityState.data.data;
  } else if (Array.isArray(SpecialityState?.speciality)) {
    rawData = SpecialityState.speciality;
  } else if (Array.isArray(SpecialityState?.payload)) {
    rawData = SpecialityState.payload;
  }

  const selectedList = Array.isArray(selectedSpecialities) ? selectedSpecialities : [];
  const query = (searchText || "").toLowerCase().trim();

  for (let i = 0; i < rawData.length; i++) {
    const item = rawData[i];
    const name = typeof item === "object" ? (item?.name || item?.speciality || item?.title || item?.label || "") : String(item);
    
    if (name && !selectedList.includes(name)) {
      if (!query || name.toLowerCase().includes(query)) {
        SpecialityArr.push({ label: name, value: name });
      }
    }
  }

  return SpecialityArr;
};
