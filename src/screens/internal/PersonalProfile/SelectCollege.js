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
import React, { useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { BlurView } from "@react-native-community/blur";
import { updateProfileDraft } from "../../../features/doctor/doctorSlice";

import ScreenWrapper from "../../../components/ScreenWrapper";
import { imagePath } from "../../../utils/imagePath";
import { appColors } from "../../../utils/appColors";
import { useFocusEffect } from "@react-navigation/native";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { textScale } from "../../../utils/responsiveStyle";
import { getPostMethod } from "../../../utils/commonFunction";
import RightButton from "../../../components/RightButton/RightButton";

import { useLocalization } from "../../../providers/LocalizationProvider";

const SelectCollege = ({ navigation, route }) => {
  const { t } = useLocalization();
  const dispatch = useDispatch();
  const { colorScheme } = useAppCommonDataProvider();

  const profileDraft = useSelector((state) => state?.doctor?.profileDraft);
  const initialCollege =
    route?.params?.selectedCollege ||
    profileDraft?.selectedCollege ||
    profileDraft?.college ||
    "";

  const [collegeList, setCollegeList] = useState([]);
  const [selectCollege, setSelectCollege] = useState(initialCollege);
  const [searchCollege, setSearchCollege] = useState("");

  const collegeArr = getCollegeData(collegeList);
  const filteredCollegeArr = collegeArr.filter((item) =>
    (item.label || "").toLowerCase().includes(searchCollege.toLowerCase().trim())
  );

  useFocusEffect(
    useCallback(() => {
      getData();
    }, [])
  );

  const getData = async () => {
    try {
      const payload = { dropdownCode: "COLLEGE_LIST" };
      if (route?.params?.streamId || profileDraft?.streamId) {
        payload.primaryKey = [route?.params?.streamId || profileDraft?.streamId];
      }
      const response = await getPostMethod("/general/dropdown", payload);
      if (response?.dropdownData && Array.isArray(response.dropdownData)) {
        setCollegeList(response.dropdownData);
      } else if (
        response?.data?.dropdownData &&
        Array.isArray(response.data.dropdownData)
      ) {
        setCollegeList(response.data.dropdownData);
      } else if (response?.data && Array.isArray(response.data)) {
        setCollegeList(response.data);
      } else if (Array.isArray(response)) {
        setCollegeList(response);
      } else {
        setCollegeList([]);
      }
    } catch (err) {
      console.log("Error fetching collegelist", err);
    }
  };

  const handleSelectCollege = (collegeVal, collegeKey) => {
    setSelectCollege(collegeVal);
    dispatch(
      updateProfileDraft({
        selectedCollege: collegeVal,
        college: collegeVal,
        collegeId: collegeKey,
      })
    );
  };

  const handleSaveAndNavigate = (targetCollege) => {
    const finalCollege = targetCollege || selectCollege;
    const selectedItem = collegeArr.find(
      (item) => item.value === finalCollege || item.label === finalCollege
    );
    const collegeKey = selectedItem?.key || finalCollege;

    if (finalCollege) {
      dispatch(
        updateProfileDraft({
          selectedCollege: finalCollege,
          college: finalCollege,
          collegeId: collegeKey,
        })
      );
    }
    return { finalCollege, collegeKey };
  };

  const handleBack = () => {
    handleSaveAndNavigate(selectCollege);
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
          }}
        >
          <TouchableOpacity
            style={{
              flexDirection: "row",
              alignItems: "center",
            }}
            onPress={handleBack}
          >
            <Image
              source={imagePath.back}
              style={{
                width: 24,
                height: 24,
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
                marginLeft: -10,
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
              {t("translation.collegeUniversity") || "College / University"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ paddingTop: 16, padding: 25, flex: 1 }}>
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
              borderWidth:
                colorScheme === "light"
                  ? 0
                  : colorScheme === "dark"
                  ? 1
                  : colorScheme === "justDark"
                  ? 1
                  : 1,
              borderColor:
                colorScheme === "light"
                  ? "transparent"
                  : colorScheme === "dark"
                  ? appColors?.loaderColor
                  : colorScheme === "justDark"
                  ? appColors?.loaderColor
                  : "transparent",
              borderRadius: 7,
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 10,
            }}
          >
            <Image
              source={imagePath.search || imagePath.eyeClose}
              style={{
                tintColor:
                  colorScheme === "light"
                    ? appColors?.loaderColor
                    : appColors?.loaderColor,
                width: 18,
                height: 18,
              }}
            />
            <TextInput
              style={{
                height: 40,
                paddingLeft: 8,
                fontSize: textScale(15),
                fontWeight: "300",
                fontStyle: "italic",
                flex: 1,
                color:
                  colorScheme === "light"
                    ? appColors?.black
                    : appColors?.white,
              }}
              placeholderTextColor={
                colorScheme === "light"
                  ? appColors?.darkGray
                  : appColors?.loaderColor
              }
              placeholder="Select your College / University"
              value={searchCollege}
              onChangeText={setSearchCollege}
            />
          </View>

          <View style={{ flex: 1, marginTop: 15 }}>
            <FlatList
              keyExtractor={(item, index) => item?.key || String(index)}
              showsVerticalScrollIndicator={false}
              data={filteredCollegeArr}
              contentContainerStyle={{ paddingBottom: 130 }}
              renderItem={({ item }) => {
                const isSelected = selectCollege === item?.value;
                return (
                  <TouchableOpacity
                    onPress={() => handleSelectCollege(item?.value, item?.key)}
                    style={{
                      borderBottomColor: isSelected
                        ? appColors?.greendark
                        : colorScheme === "light"
                        ? "black"
                        : appColors?.loaderColor,
                      borderBottomWidth: 1,
                      paddingVertical: "4%",
                      flexDirection: "row",
                      justifyContent: "space-between",
                      width: "100%",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: textScale(15),
                        fontWeight: isSelected ? "600" : "400",
                        width: "85%",
                        color:
                          colorScheme === "light"
                            ? "black"
                            : appColors?.white,
                      }}
                    >
                      {item?.value}
                    </Text>
                    {isSelected && <Image source={imagePath.tick} style={{ tintColor: "#FF3B30" }} />}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      </View>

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
          disabled={selectCollege === ""}
          onPress={() => {
            const { finalCollege, collegeKey } = handleSaveAndNavigate(selectCollege);
            navigation?.navigate("SelectYear", {
              selectedCollege: finalCollege,
              collegeId: collegeKey,
              selectedDegree:
                route?.params?.selectedDegree || profileDraft?.selectedDegree,
              degreeId: route?.params?.degreeId || profileDraft?.degreeId,
            });
          }}
        />
      </View>
    </ScreenWrapper>
  );
};

export default SelectCollege;

const styles = StyleSheet.create({});

const getCollegeData = (collegeDataList) => {
  let CollegeArr = [];
  if (!collegeDataList || !Array.isArray(collegeDataList)) return CollegeArr;
  for (let i = 0; i < collegeDataList.length; i++) {
    const item = collegeDataList[i];
    const label =
      item?.name ||
      item?.label ||
      item?.dropdownName ||
      item?.dropdownValue ||
      item?.value ||
      item?.title ||
      item?.collegeName;
    const key = item?.id || item?._id || item?.dropdownId || item?.key;

    if (label) {
      CollegeArr.push({ label: label, value: label, key: key || label });
    }
  }
  return CollegeArr;
};
