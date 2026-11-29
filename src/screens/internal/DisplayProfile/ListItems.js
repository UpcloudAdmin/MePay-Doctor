import { Image, StyleSheet, Text, View } from "react-native";
import React from "react";
import { appColors } from "../../../utils/appColors";
import { imagePath } from "../../../utils/imagePath";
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
  const isMembership = String(name || "").toLowerCase().includes("membership");

  return (
    <View style={{ marginBottom: 20 }}>
      <Text
        style={{
          fontSize: textScale(22),
          fontWeight: "700",
          marginBottom: 6,
          color: isLight ? "#000000" : "#FFFFFF",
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
            paddingVertical: 10,
            borderBottomWidth: 0.8,
            borderBottomColor: isLight ? "#E5E7EB" : "#374151",
          }}
        >
          <Text
            style={{
              fontSize: textScale(13.5),
              fontWeight: "400",
              color: isLight ? "#1F2937" : "#F3F4F6",
              flex: 1,
              paddingRight: 12,
            }}
          >
            {item}
          </Text>

          {isMembership && index === 0 ? (
            <View
              style={{
                width: 18,
                height: 18,
                borderRadius: 9,
                borderWidth: 1.5,
                borderColor: appColors?.pink || "#FF58BF",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Image
                source={imagePath.tick}
                style={{
                  width: 10,
                  height: 10,
                  tintColor: appColors?.pink || "#FF58BF",
                  resizeMode: "contain",
                }}
              />
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
};

export default ListItems;
