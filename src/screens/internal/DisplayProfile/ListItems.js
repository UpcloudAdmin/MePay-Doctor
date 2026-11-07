import { StyleSheet, Text, View } from "react-native";
import React from "react";
import { appColors } from "../../../utils/appColors";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { textScale } from "../../../utils/responsiveStyle";

const ListItems = ({ name, data }) => {
  const { colorScheme } = useAppCommonDataProvider();

  const listData = Array.isArray(data)
    ? data.filter(Boolean)
    : typeof data === "string" && data.trim() !== ""
    ? [data]
    : [];

  if (listData.length === 0) {
    return null;
  }

  const formattedItems = [];
  listData.forEach((item) => {
    const itemName =
      typeof item === "object"
        ? item?.name ||
          item?.dropdownName ||
          item?.dropdownValue ||
          item?.label ||
          item?.value ||
          item?.clinicServices ||
          item?.clinicIssue ||
          item?.service ||
          item?.issue ||
          ""
        : String(item);

    if (itemName) {
      const parts = String(itemName)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      formattedItems.push(...parts);
    }
  });

  if (formattedItems.length === 0) return null;

  const isLight = colorScheme === "light";

  return (
    <View style={{ marginBottom: 16 }}>
      <Text
        style={{
          fontSize: textScale(26),
          fontWeight: "700",
          marginBottom: 4,
          color: isLight ? appColors?.black || "#111827" : appColors?.white || "#F9FAFB",
        }}
      >
        {name}
      </Text>

      {formattedItems.map((item, index) => (
        <View
          key={index}
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: isLight
              ? appColors?.listcolor || "#E5E5EA"
              : "#374151",
          }}
        >
          <Text
            style={{
              fontSize: textScale(16),
              fontWeight: "400",
              color: isLight ? appColors?.black || "#1F2937" : appColors?.white || "#F3F4F6",
              flex: 1,
              paddingRight: 12,
            }}
          >
            {item}
          </Text>
          <Text
            style={{
              fontSize: textScale(20),
              fontWeight: "400",
              color: isLight ? "#000000" : "#FFFFFF",
              paddingRight: 4,
            }}
          >
            -
          </Text>
        </View>
      ))}
    </View>
  );
};

export default ListItems;
