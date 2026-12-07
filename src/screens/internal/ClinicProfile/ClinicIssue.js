import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Image,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { BlurView } from "@react-native-community/blur";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { imagePath } from "../../../utils/imagePath";
import { appColors } from "../../../utils/appColors";
import { useFocusEffect } from "@react-navigation/native";
import { getApiMethod, getPostMethod } from "../../../utils/commonFunction";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { textScale } from "../../../utils/responsiveStyle";
import RightButton from "../../../components/RightButton/RightButton";

const ClinicIssue = ({ navigation }) => {
  const { colorScheme, clinicIssues, setClinicIssues } = useAppCommonDataProvider();

  const getItemName = (item) => {
    if (!item) return "";
    if (typeof item === "object") {
      return item?.name || item?.dropdownName || item?.dropdownValue || item?.issue || item?.label || item?.value || "";
    }
    return String(item);
  };

  const normalizeList = (arr) => {
    if (!Array.isArray(arr)) return [];
    return arr.filter(Boolean);
  };

  const [state, setState] = useState([]);
  const [issues, setIssues] = useState(normalizeList(clinicIssues));
  const [searchQuery, setSearchQuery] = useState("");

  useFocusEffect(
    useCallback(() => {
      getData();
      if (Array.isArray(clinicIssues)) {
        setIssues(normalizeList(clinicIssues));
      }
    }, [clinicIssues])
  );

  useEffect(() => {
    if (Array.isArray(clinicIssues)) {
      setIssues(normalizeList(clinicIssues));
    }
  }, [clinicIssues]);

  const getData = async () => {
    try {
      let res = await getPostMethod(
        "/general/dropdown",
        { dropdownCode: "CLINIC_ISSUES_LIST" },
        false,
        { showGlobalLoader: false }
      );
      const list =
        res?.data?.dropdownData ||
        res?.dropdownData ||
        res?.data ||
        res?.clinicIssues ||
        res?.issues ||
        (Array.isArray(res) ? res : []);
      setState(list);
    } catch (error) {
      console.log("Error fetching clinic issues:", error);
      setState([]);
    }
  };

  const handleToggleIssue = (item) => {
    const name = getItemName(item);
    if (!name) return;
    const idVal = typeof item === "object" ? (item?._id || item?.id) : null;
    const targetObj = idVal ? { _id: idVal, name: name } : name;

    let updated;
    const exists = issues.some((i) => getItemName(i) === name);
    if (exists) {
      updated = issues.filter((i) => getItemName(i) !== name);
    } else {
      updated = [...issues, targetObj];
    }
    setIssues(updated);
    if (setClinicIssues) {
      setClinicIssues(updated);
    }
  };

  const unselectedState = state.filter((item) => {
    const name = getItemName(item);
    return (
      name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !issues.some((i) => getItemName(i) === name)
    );
  });

  const handleSaveAndGoBack = () => {
    if (setClinicIssues) {
      setClinicIssues(issues);
    }
    navigation?.goBack();
  };

  return (
    <ScreenWrapper
      statusBarColor={
        colorScheme === "light"
          ? appColors?.white
          : colorScheme === "dark"
          ? appColors?.black
          : colorScheme === "justDark"
          ? appColors?.black
          : appColors?.white
      }
    >
      <View
        style={{
          flex: 1,
          backgroundColor:
            colorScheme === "light"
              ? appColors?.white
              : colorScheme === "dark"
              ? appColors?.black
              : colorScheme === "justDark"
              ? appColors?.black
              : appColors?.white,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginTop: 10,
            paddingHorizontal: 16,
          }}
        >
          <TouchableOpacity
            style={{
              flexDirection: "row",
              alignItems: "center",
            }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            onPress={handleSaveAndGoBack}
          >
            <Image
              source={imagePath.back}
              style={{
                width: 28,
                height: 28,
                resizeMode: "contain",
                tintColor:
                  colorScheme === "light"
                    ? "black"
                    : colorScheme === "dark"
                    ? appColors?.white
                    : colorScheme === "justDark"
                    ? appColors?.white
                    : "black",
              }}
            />

            <Text
              style={{
                fontSize: textScale(28),
                fontWeight: "600",
                marginLeft: 6,
                color:
                  colorScheme === "light"
                    ? appColors?.black
                    : colorScheme === "dark"
                    ? appColors?.white
                    : colorScheme === "justDark"
                    ? appColors?.white
                    : appColors?.black,
              }}
            >
              Clinic Issues
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ paddingTop: 16, paddingHorizontal: 25, flex: 1 }}>
          <View
            style={{
              height: 40,
              backgroundColor:
                colorScheme === "light"
                  ? appColors?.searchBarColor
                  : colorScheme === "dark"
                  ? "transparent"
                  : colorScheme === "justDark"
                  ? "transparent"
                  : appColors?.searchBarColor,
              borderWidth: colorScheme === "light" ? 0 : 1,
              borderColor: colorScheme === "light" ? "transparent" : appColors?.loaderColor,
              borderRadius: 7,
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 10,
            }}
          >
            <Image
              source={imagePath.search}
              style={{
                tintColor: appColors?.loaderColor,
              }}
            />
            <TextInput
              style={{
                height: 40,
                paddingLeft: 5,
                fontSize: textScale(15),
                fontWeight: "400",
                flex: 1,
                color: colorScheme === "light" ? "black" : appColors?.white,
              }}
              placeholder="Search Issues"
              placeholderTextColor={
                colorScheme === "light"
                  ? appColors?.darkGray
                  : appColors?.loaderColor
              }
              value={searchQuery}
              onChangeText={(text) => setSearchQuery(text)}
            />
          </View>

          <View style={{ flex: 1 }}>
            {/* Selected Issues List */}
            {issues && issues.length > 0 && (
              <View style={{ maxHeight: 220 }}>
                <FlatList
                  nestedScrollEnabled={true}
                  style={{
                    paddingVertical: 5,
                  }}
                  showsVerticalScrollIndicator={false}
                  showsHorizontalScrollIndicator={false}
                  data={issues}
                  renderItem={({ item }) => {
                    const name = getItemName(item);
                    return (
                      <TouchableOpacity
                        onPress={() => handleToggleIssue(item)}
                        style={{
                          marginTop: 10,
                          flexDirection: "row",
                          justifyContent: "space-between",
                          width: "100%",
                        }}
                      >
                        <Text
                          style={{
                            fontSize: textScale(15),
                            fontWeight: "600",
                            width: "80%",
                            color:
                              colorScheme === "light"
                                ? appColors?.specialityColor
                                : appColors?.white,
                          }}
                        >
                          {name}
                        </Text>
                        <Image source={imagePath.no} />
                      </TouchableOpacity>
                    );
                  }}
                />
              </View>
            )}

            {/* Divider Line */}
            {issues && issues.length > 0 && (
              <View
                style={{
                  borderBottomColor:
                    colorScheme === "light"
                      ? "black"
                      : appColors?.white,
                  borderBottomWidth: 0.7,
                  width: "107%",
                  marginTop: 5,
                  marginBottom: 5,
                }}
              />
            )}

            {/* Available Unselected Issues List */}
            <View style={{ flex: 1 }}>
              <FlatList
                showsVerticalScrollIndicator={false}
                showsHorizontalScrollIndicator={false}
                data={unselectedState}
                contentContainerStyle={{
                  paddingBottom: issues && issues.length > 0 ? 130 : 20,
                }}
                renderItem={({ item }) => {
                  const issueName = getItemName(item);
                  return (
                    <TouchableOpacity
                      onPress={() => handleToggleIssue(item)}
                      style={{
                        borderBottomColor: colorScheme === "light" ? "black" : appColors?.white,
                        borderBottomWidth: 0.6,
                        paddingVertical: 12,
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: textScale(15),
                          fontWeight: "400",
                          color: colorScheme === "light" ? "black" : appColors?.white,
                        }}
                      >
                        {issueName}
                      </Text>
                    </TouchableOpacity>
                  );
                }}
              />
            </View>
          </View>
        </View>

        {/* Save Button - appears when value(s) are selected */}
        {issues && issues.length > 0 && (
          <View
            pointerEvents="box-none"
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: 120,
              justifyContent: "flex-start",
              paddingHorizontal: 20,
              paddingTop: 10,
            }}
          >
            {Platform.OS === "ios" ? (
              <BlurView
                blurType={
                  colorScheme === "dark" || colorScheme === "justDark"
                    ? "dark"
                    : "light"
                }
                blurAmount={8}
                reducedTransparencyFallbackColor="transparent"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                }}
              />
            ) : (
              <View
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor:
                    colorScheme === "dark" || colorScheme === "justDark"
                      ? "rgba(15, 23, 42, 0.85)"
                      : "rgba(248, 250, 252, 0.85)",
                }}
              />
            )}

            <RightButton
              backgroundColor="#16A34A"
              onPress={handleSaveAndGoBack}
            />
          </View>
        )}
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({});

export default ClinicIssue;
