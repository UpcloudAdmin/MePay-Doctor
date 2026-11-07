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
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { BlurView } from "@react-native-community/blur";
import { updateProfileDraft } from "../../../features/doctor/doctorSlice";

import ScreenWrapper from "../../../components/ScreenWrapper";
import { imagePath } from "../../../utils/imagePath";
import { appColors } from "../../../utils/appColors";
import RightButton from "../../../components/RightButton/RightButton";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { textScale } from "../../../utils/responsiveStyle";
import { getDegreeHit } from "../../../features/lookup/lookupSlice";

import { useLocalization } from "../../../providers/LocalizationProvider";

const SelectDegree = ({ navigation, route }) => {
  const { t } = useLocalization();
  const { colorScheme } = useAppCommonDataProvider();
  const dispatch = useDispatch();

  const profileDraft = useSelector((state) => state?.doctor?.profileDraft);
  const initialDegree =
    route?.params?.selectedDegree ||
    profileDraft?.selectedDegree ||
    profileDraft?.degree ||
    "";

  const [selectDegree, setSelectDegree] = useState(initialDegree);
  const [searchDegree, setSearchDegree] = useState("");

  const DegreeState = useSelector((itm) => itm?.lookup?.degree || itm?.degree);

  useEffect(() => {
    const streamId =
      route?.params?.streamId ||
      profileDraft?.streamId ||
      "6890e842990eef9b061b9629";
    dispatch(getDegreeHit(streamId));
  }, [dispatch, route?.params?.streamId, profileDraft?.streamId]);

  const degreeArr = getDegreeData(DegreeState);
  const filteredDegreeArr = degreeArr.filter((item) =>
    (item.label || "").toLowerCase().includes(searchDegree.toLowerCase().trim())
  );

  const handleSelectDegree = (degreeVal, degreeKey) => {
    setSelectDegree(degreeVal);
    dispatch(
      updateProfileDraft({
        selectedDegree: degreeVal,
        degree: degreeVal,
        degreeId: degreeKey,
      })
    );
  };

  const handleSaveAndNavigate = (targetDegree) => {
    const finalDegree = targetDegree || selectDegree;
    const selectedItem = degreeArr.find(
      (item) => item.value === finalDegree || item.label === finalDegree
    );
    const degreeKey = selectedItem?.key || finalDegree;

    if (finalDegree) {
      dispatch(
        updateProfileDraft({
          selectedDegree: finalDegree,
          degree: finalDegree,
          degreeId: degreeKey,
        })
      );
    }
    return { finalDegree, degreeKey };
  };

  const handleBack = () => {
    handleSaveAndNavigate(selectDegree);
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
              {t("translation.selectDegree") || "Degree"}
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
                tintColor: appColors?.loaderColor,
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
              placeholder="Select your Degree"
              placeholderTextColor={
                colorScheme === "light"
                  ? appColors?.darkGray
                  : appColors?.loaderColor
              }
              value={searchDegree}
              onChangeText={setSearchDegree}
            />
          </View>

          <View style={{ flex: 1, marginTop: 15 }}>
            <FlatList
              keyExtractor={(item, index) => item?.key || String(index)}
              showsVerticalScrollIndicator={false}
              data={filteredDegreeArr}
              contentContainerStyle={{ paddingBottom: 130 }}
              renderItem={({ item }) => {
                const isSelected = selectDegree === item?.value;
                return (
                  <TouchableOpacity
                    onPress={() => handleSelectDegree(item?.value, item?.key)}
                    style={{
                      borderBottomColor: isSelected
                        ? appColors?.greendark
                        : colorScheme === "light"
                        ? "black"
                        : appColors?.loaderColor,
                      borderBottomWidth: 1,
                      paddingVertical: "5%",
                      flexDirection: "row",
                      justifyContent: "space-between",
                      width: "100%",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: textScale(15),
                        fontWeight: isSelected ? "600" : "400",
                        width: "80%",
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
          disabled={selectDegree === ""}
          onPress={() => {
            const { finalDegree, degreeKey } = handleSaveAndNavigate(selectDegree);
            navigation?.navigate("SelectCollege", {
              selectedDegree: finalDegree,
              degreeId: degreeKey,
              streamId:
                route?.params?.streamId ||
                profileDraft?.streamId ||
                "6890e842990eef9b061b9629",
            });
          }}
        />
      </View>
    </ScreenWrapper>
  );
};

export default SelectDegree;

const styles = StyleSheet.create({});

const getDegreeData = (DegreeState) => {
  let DegreeArr = [];
  if (!DegreeState?.data || !Array.isArray(DegreeState.data)) return DegreeArr;
  for (let i = 0; i < DegreeState.data.length; i++) {
    const label = DegreeState.data[i]?.name || DegreeState.data[i]?.label;
    const key = DegreeState.data[i]?.id || DegreeState.data[i]?._id || label;
    if (label) {
      DegreeArr.push({ label: label, value: label, key: key });
    }
  }
  return DegreeArr;
};
