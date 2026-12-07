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

const ClinicService = ({ navigation }) => {
  const { colorScheme, clinicServices, setClinicServices } = useAppCommonDataProvider();

  const getItemName = (item) => {
    if (!item) return "";
    if (typeof item === "object") {
      return item?.name || item?.dropdownName || item?.dropdownValue || item?.clinicServices || item?.service || item?.label || item?.value || "";
    }
    return String(item);
  };

  const normalizeList = (arr) => {
    if (!Array.isArray(arr)) return [];
    return arr.filter(Boolean);
  };

  const [state, setState] = useState([]);
  const [service, setService] = useState(normalizeList(clinicServices));
  const [searchText, setSearchText] = useState("");

  useFocusEffect(
    useCallback(() => {
      getData();
      if (Array.isArray(clinicServices)) {
        setService(normalizeList(clinicServices));
      }
    }, [clinicServices])
  );

  useEffect(() => {
    if (Array.isArray(clinicServices)) {
      setService(normalizeList(clinicServices));
    }
  }, [clinicServices]);

  const getData = async () => {
    try {
      let res = await getPostMethod(
        "/general/dropdown",
        { dropdownCode: "CLINIC_SERVICES_LIST" },
        false,
        { showGlobalLoader: false }
      );
      const list =
        res?.data?.dropdownData ||
        res?.dropdownData ||
        res?.data ||
        res?.clinicServices ||
        res?.services ||
        (Array.isArray(res) ? res : []);
      setState(list);
    } catch (error) {
      console.log("Error fetching clinic services:", error);
      setState([]);
    }
  };

  const handleToggleService = (item) => {
    const name = getItemName(item);
    if (!name) return;
    const idVal = typeof item === "object" ? (item?._id || item?.id) : null;
    const targetObj = idVal ? { _id: idVal, name: name } : name;

    let updated;
    const exists = service.some((s) => getItemName(s) === name);
    if (exists) {
      updated = service.filter((s) => getItemName(s) !== name);
    } else {
      updated = [...service, targetObj];
    }
    setService(updated);
    if (setClinicServices) {
      setClinicServices(updated);
    }
  };

  const unselectedState = state.filter((item) => {
    const name = getItemName(item);
    return (
      name.toLowerCase().includes(searchText.toLowerCase()) &&
      !service.some((s) => getItemName(s) === name)
    );
  });

  const handleSaveAndGoBack = () => {
    if (setClinicServices) {
      setClinicServices(service);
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
              Clinic Services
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
              placeholder="Search"
              placeholderTextColor={
                colorScheme === "light"
                  ? appColors?.darkGray
                  : appColors?.loaderColor
              }
              value={searchText}
              onChangeText={(text) => setSearchText(text)}
            />
          </View>

          <View style={{ flex: 1 }}>
            {/* Selected Services List */}
            {service && service.length > 0 && (
              <View style={{ maxHeight: 220 }}>
                <FlatList
                  nestedScrollEnabled={true}
                  style={{
                    paddingVertical: 5,
                  }}
                  showsVerticalScrollIndicator={false}
                  showsHorizontalScrollIndicator={false}
                  data={service}
                  renderItem={({ item }) => {
                    const name = getItemName(item);
                    return (
                      <TouchableOpacity
                        onPress={() => handleToggleService(item)}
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
            {service && service.length > 0 && (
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

            {/* Available Unselected Services List */}
            <View style={{ flex: 1 }}>
              <FlatList
                showsVerticalScrollIndicator={false}
                showsHorizontalScrollIndicator={false}
                data={unselectedState}
                contentContainerStyle={{
                  paddingBottom: service && service.length > 0 ? 130 : 20,
                }}
                renderItem={({ item }) => {
                  const serviceName = getItemName(item);
                  return (
                    <TouchableOpacity
                      onPress={() => handleToggleService(item)}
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
                        {serviceName}
                      </Text>
                    </TouchableOpacity>
                  );
                }}
              />
            </View>
          </View>
        </View>

        {/* Save Button - appears when value(s) are selected */}
        {service && service.length > 0 && (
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

export default ClinicService;
