import React from "react";
import {
  FlatList,
  Image,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { BlurView } from "@react-native-community/blur";
import ScreenWrapper from "../../../components/ScreenWrapper";
import RightButton from "../../../components/RightButton/RightButton";
import { imagePath } from "../../../utils/imagePath";
import { appColors } from "../../../utils/appColors";
import { textScale } from "../../../utils/responsiveStyle";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";

/**
 * Shared layout for the education pickers (Stream / Degree / College / Year)
 * so every step of "Add New Education" looks the same.
 *
 * data: [{ key, label }]
 */
const SelectListLayout = ({
  title,
  searchPlaceholder,
  search,
  onSearchChange,
  searchKeyboardType = "default",
  data,
  isSelected,
  onSelect,
  onBack,
  saveDisabled,
  onSave,
  emptyText = "No results found",
}) => {
  const { colorScheme } = useAppCommonDataProvider();
  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const textColor = isDark ? "#FFF" : "#000";
  const bgColor = isDark ? appColors?.black : appColors?.white;
  const accent = "#007AFF";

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
            style={{ flexDirection: "row", alignItems: "center", flexShrink: 1 }}
            onPress={onBack}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Image
              source={imagePath.back}
              style={{ width: 24, height: 24, resizeMode: "contain", tintColor: textColor }}
            />
            <Text
              numberOfLines={1}
              style={{
                fontSize: textScale(26),
                fontWeight: "600",
                marginLeft: 4,
                color: textColor,
                flexShrink: 1,
              }}
            >
              {title}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: isDark ? "#2C2C2C" : "#F0F0F2",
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
              style={{ flex: 1, marginLeft: 8, fontSize: 16, color: textColor }}
              placeholder={searchPlaceholder}
              placeholderTextColor="#9E9E9E"
              value={search}
              onChangeText={onSearchChange}
              keyboardType={searchKeyboardType}
              autoCorrect={false}
            />
          </View>
        </View>

        {/* List */}
        <FlatList
          data={data}
          keyExtractor={(item, index) => String(item?.key ?? index)}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 130 }}
          ListEmptyComponent={
            <Text style={{ textAlign: "center", color: "#9E9E9E", marginTop: 40, fontSize: 15 }}>
              {emptyText}
            </Text>
          }
          renderItem={({ item }) => {
            const selected = isSelected(item);
            return (
              <TouchableOpacity
                style={{
                  paddingVertical: 14,
                  borderBottomWidth: 1,
                  borderBottomColor: isDark ? "#3A3A3A" : "#E2E8F0",
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
                onPress={() => onSelect(item)}
              >
                <Text
                  style={{
                    flex: 1,
                    paddingRight: 12,
                    fontSize: 16,
                    lineHeight: 22,
                    fontWeight: selected ? "700" : "400",
                    color: selected ? accent : textColor,
                  }}
                >
                  {item.label}
                </Text>
                {selected && (
                  <Text style={{ color: accent, fontSize: 18, fontWeight: "bold" }}>✓</Text>
                )}
              </TouchableOpacity>
            );
          }}
        />

        {/* Save button */}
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
              style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
            />
          ) : (
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: isDark ? "rgba(15, 23, 42, 0.85)" : "rgba(248, 250, 252, 0.85)",
              }}
            />
          )}
          <RightButton
            disabled={saveDisabled}
            onPress={onSave}
            backgroundColor={saveDisabled ? undefined : "#22C55E"}
          />
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default SelectListLayout;
