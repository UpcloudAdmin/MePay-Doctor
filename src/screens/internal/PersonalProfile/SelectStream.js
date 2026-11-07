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
import { BlurView } from "@react-native-community/blur";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { imagePath } from "../../../utils/imagePath";
import { appColors } from "../../../utils/appColors";
import RightButton from "../../../components/RightButton/RightButton";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { textScale } from "../../../utils/responsiveStyle";
import { getStreamHit } from "../../../features/lookup/lookupSlice";
import { useDispatch, useSelector } from "react-redux";
import { updateProfileDraft } from "../../../features/doctor/doctorSlice";

import { useLocalization } from "../../../providers/LocalizationProvider";

const SelectStream = ({ navigation, route }) => {
  const { t } = useLocalization();
  const { colorScheme } = useAppCommonDataProvider();
  const dispatch = useDispatch();
  const [search, setSearch] = useState("");

  const profileDraft = useSelector((state) => state?.doctor?.profileDraft);

  const [selectedStream, setSelectedStream] = useState(() => {
    if (route?.params?.selectedStream) {
      return { id: route?.params?.streamId, name: route?.params?.selectedStream };
    }
    if (profileDraft?.selectedStream || profileDraft?.stream) {
      return {
        id: profileDraft?.streamId,
        name: profileDraft?.selectedStream || profileDraft?.stream,
      };
    }
    return null;
  });

  const StreamState = useSelector(
    (state) => state?.lookup?.stream?.data || state?.stream?.data || []
  );

  useEffect(() => {
    dispatch(getStreamHit());
  }, [dispatch]);

  const rawList = Array.isArray(StreamState)
    ? StreamState
    : Array.isArray(StreamState?.data)
    ? StreamState.data
    : [];

  const streamList = rawList.map((item) => {
    if (typeof item === "object") {
      return {
        id: item?.id || item?._id || item?.key,
        name: item?.name || item?.label || item?.title,
      };
    }
    return { id: String(item), name: String(item) };
  });

  const filteredList = streamList.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelectStreamItem = (item) => {
    setSelectedStream(item);
    dispatch(
      updateProfileDraft({
        selectedStream: item?.name,
        stream: item?.name,
        streamId: item?.id,
      })
    );
  };

  const handleBack = () => {
    if (selectedStream) {
      dispatch(
        updateProfileDraft({
          selectedStream: selectedStream?.name,
          stream: selectedStream?.name,
          streamId: selectedStream?.id,
        })
      );
    }
    navigation?.goBack();
  };

  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const textColor = isDark ? "#FFF" : "#000";
  const bgColor = isDark ? appColors?.black : appColors?.white;

  return (
    <ScreenWrapper statusBarColor={bgColor}>
      <View style={{ flex: 1, backgroundColor: bgColor }}>
        {/* Header */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginTop: 10,
            paddingHorizontal: 16,
          }}
        >
          <TouchableOpacity
            style={{ flexDirection: "row", alignItems: "center" }}
            onPress={handleBack}
          >
            <Image
              source={imagePath.back}
              style={{ width: 24, height: 24, resizeMode: "contain", tintColor: textColor }}
            />
            <Text
              style={{
                fontSize: textScale(26),
                fontWeight: "600",
                marginLeft: 4,
                color: textColor,
              }}
            >
              {t("translation.selectStream") || "Select Stream"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: isDark ? "#1E293B" : "#F0F0F2",
              borderRadius: 10,
              paddingHorizontal: 12,
              height: 44,
            }}
          >
            <Image
              source={imagePath.search}
              style={{ width: 18, height: 18, tintColor: "#8E8E93" }}
            />
            <TextInput
              style={{
                flex: 1,
                marginLeft: 8,
                fontSize: 16,
                color: textColor,
              }}
              placeholder="Search your stream"
              placeholderTextColor="#9E9E9E"
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>

        {/* Stream List */}
        <FlatList
          data={filteredList}
          keyExtractor={(item, index) => item.id || index.toString()}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 130 }}
          renderItem={({ item }) => {
            const isSelected =
              selectedStream?.id === item.id ||
              selectedStream?.name === item.name;
            return (
              <TouchableOpacity
                style={{
                  paddingVertical: 14,
                  borderBottomWidth: 1,
                  borderBottomColor: isDark ? "#334155" : "#E2E8F0",
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
                onPress={() => handleSelectStreamItem(item)}
              >
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: isSelected ? "700" : "400",
                    color: isSelected ? "#007AFF" : textColor,
                  }}
                >
                  {item.name}
                </Text>
                {isSelected && (
                  <Text style={{ color: "#007AFF", fontSize: 18, fontWeight: "bold" }}>✓</Text>
                )}
              </TouchableOpacity>
            );
          }}
        />

        {/* Right Button (Save) */}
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
              blurType={isDark ? "dark" : "light"}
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
                backgroundColor: isDark
                  ? "rgba(15, 23, 42, 0.85)"
                  : "rgba(248, 250, 252, 0.85)",
              }}
            />
          )}

          <RightButton
            disabled={!selectedStream}
            onPress={() => {
              if (selectedStream) {
                dispatch(
                  updateProfileDraft({
                    selectedStream: selectedStream?.name,
                    stream: selectedStream?.name,
                    streamId: selectedStream?.id,
                  })
                );
              }
              navigation.navigate("SelectDegree", {
                streamId: selectedStream?.id,
                selectedStream: selectedStream?.name,
              });
            }}
          />
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default SelectStream;

const styles = StyleSheet.create({});
