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
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { BlurView } from "@react-native-community/blur";
import { addEducation, updateProfileDraft } from "../../../features/doctor/doctorSlice";

import ScreenWrapper from "../../../components/ScreenWrapper";
import { imagePath } from "../../../utils/imagePath";
import { appColors } from "../../../utils/appColors";
import RightButton from "../../../components/RightButton/RightButton";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { textScale } from "../../../utils/responsiveStyle";

import { useLocalization } from "../../../providers/LocalizationProvider";

const SelectYear = ({ navigation, route }) => {
  const { t } = useLocalization();
  const dispatch = useDispatch();
  const { colorScheme } = useAppCommonDataProvider();

  const profileDraft = useSelector((state) => state?.doctor?.profileDraft);
  const initialYear =
    route?.params?.selectedYear ||
    route?.params?.year ||
    profileDraft?.year ||
    profileDraft?.selectedYear ||
    "";

  const [select, setSelect] = useState(initialYear);
  const [searchYear, setSearchYear] = useState("");

  const items = [
    "1996",
    "1997",
    "1998",
    "1999",
    "2000",
    "2001",
    "2002",
    "2003",
    "2004",
    "2005",
    "2006",
    "2007",
    "2008",
    "2009",
    "2010",
    "2011",
    "2012",
    "2013",
    "2014",
    "2015",
    "2016",
    "2017",
    "2018",
    "2019",
    "2020",
    "2021",
    "2022",
    "2023",
    "2024",
    "2025",
    "2026",
  ];

  const filteredItems = items.filter((y) => y.includes(searchYear.trim()));

  const handleSelectYear = (yearVal) => {
    setSelect(yearVal);
    dispatch(
      updateProfileDraft({
        year: yearVal,
        selectedYear: yearVal,
      })
    );
  };

  const handleSaveAndNavigate = (targetYear) => {
    const finalYear = targetYear || select;
    const collegeName =
      route?.params?.selectedCollege || profileDraft?.selectedCollege || "";
    const degreeName =
      route?.params?.selectedDegree || profileDraft?.selectedDegree || "";

    if (finalYear) {
      dispatch(
        updateProfileDraft({
          year: finalYear,
          selectedYear: finalYear,
        })
      );
      if (collegeName || degreeName) {
        const newEdu = {
          name: collegeName,
          degree: degreeName,
          year: finalYear,
          collegeId: route?.params?.collegeId || profileDraft?.collegeId,
          degreeId: route?.params?.degreeId || profileDraft?.degreeId,
        };
        dispatch(addEducation(newEdu));
      }
    }
  };

  const handleBack = () => {
    handleSaveAndNavigate(select);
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
              {t("translation.yearOfPassing") || "Year of Passing"}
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
              source={imagePath.eyeClose}
              style={{
                tintColor:
                  colorScheme === "light"
                    ? appColors?.loaderColor
                    : colorScheme === "dark"
                    ? appColors?.loaderColor
                    : colorScheme === "justDark"
                    ? appColors?.loaderColor
                    : appColors?.loaderColor,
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
              placeholder="Select the year of passing"
              value={searchYear}
              onChangeText={setSearchYear}
            />
          </View>

          <View style={{ flex: 1, marginTop: 15 }}>
            <FlatList
              showsVerticalScrollIndicator={false}
              data={filteredItems}
              keyExtractor={(item) => item}
              contentContainerStyle={{ paddingBottom: 130 }}
              renderItem={({ item }) => {
                const isSelected = select === item;
                return (
                  <TouchableOpacity
                    onPress={() => handleSelectYear(item)}
                    style={{
                      borderBottomColor: isSelected
                        ? appColors?.greendark
                        : colorScheme === "light"
                        ? "black"
                        : appColors?.loaderColor,
                      borderBottomWidth: isSelected ? 1.3 : 0.6,
                      paddingVertical: 10,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        paddingRight: 5,
                        height: 43,
                        alignItems: "center",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: textScale(15),
                          fontWeight: isSelected ? "600" : "400",
                          color:
                            colorScheme === "light"
                              ? "black"
                              : appColors?.white,
                        }}
                      >
                        {item}
                      </Text>
                      {isSelected && <Image source={imagePath.tick} style={{ tintColor: "#FF3B30" }} />}
                    </View>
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
          disabled={select === ""}
          onPress={() => {
            handleSaveAndNavigate(select);
            navigation?.navigate("Qualification", {
              selectedYear: select,
              selectedCollege:
                route?.params?.selectedCollege || profileDraft?.selectedCollege,
              selectedDegree:
                route?.params?.selectedDegree || profileDraft?.selectedDegree,
              collegeId:
                route?.params?.collegeId || profileDraft?.collegeId,
              degreeId:
                route?.params?.degreeId || profileDraft?.degreeId,
            });
          }}
        />
      </View>
    </ScreenWrapper>
  );
};

export default SelectYear;

const styles = StyleSheet.create({});
