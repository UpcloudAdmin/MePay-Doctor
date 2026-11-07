import React, { useMemo } from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
} from "react-native";
import { useYearData } from "./hooks";
import ScreenWrapper from "../../components/ScreenWrapper";
import { useNavigation } from "@react-navigation/native";
import moment from "moment";
import { textScale } from "../../utils/responsiveStyle";
import { appColors } from "../../utils/appColors";
import { imagePath } from "../../utils/imagePath";
import { useLocalization } from "../../providers/LocalizationProvider";
import { useSelector } from "react-redux";

const YearCalendar = () => {
  const { t } = useLocalization();
  const { allYearsData, DAY, MONTH } = useYearData();
  const navigation = useNavigation();
  const scrollViewRef = React.useRef(null);
  const getMonthlycalData = useSelector((state) => state?.calendar?.monthly || state?.getMonthlyCal || {});

  React.useEffect(() => {
    const currentMonthIndex = new Date().getMonth();
    const rowIdx = Math.floor((currentMonthIndex + 1) / 2);
    const scrollOffset = rowIdx * 300;

    const timer = setTimeout(() => {
      scrollViewRef.current?.scrollTo({
        y: scrollOffset,
        animated: true,
      });
    }, 200);

    return () => clearTimeout(timer);
  }, []);

  const renderMiniIndicator = (d, item) => {
    if (!d?.day || !getMonthlycalData?.data) return null;

    const targetDate = moment(new Date(`${item?.year}-${item?.month}-${d?.day}`)).format("MM/DD/YYYY");
    const matchingItem = getMonthlycalData.data.find(
      (calItem) => moment(calItem?.date).format("MM/DD/YYYY") === targetDate
    );

    if (!matchingItem) return null;

    let symbol = "";
    if (matchingItem.indicator === "singleLine") {
      symbol = "-";
    } else if (matchingItem.indicator === "doubleLine") {
      symbol = "=";
    } else if (matchingItem.indicator === "dot") {
      symbol = "•";
    } else if (matchingItem.indicator === "") {
      symbol = ".";
    } else {
      return null;
    }

    return (
      <Text
        style={{
          color: "gray",
          position: "absolute",
          bottom: -5,
          alignSelf: "center",
          fontSize: textScale(12),
          fontWeight: "600",
        }}
      >
        {symbol}
      </Text>
    );
  };
  const getHoliDay = (day) => {
    return day === "Thursday" || day === "Saturday";
  };
  const checkPerviousDate = () => {
    const currentDate = moment(new Date());

    // Subtract one day to get the previous date
    const previousDate = currentDate.subtract(1, "days");

    // Format the previous date in "MM/DD/YYYY" format
    const formattedPreviousDate = previousDate.format("MM/DD/YYYY");

    return formattedPreviousDate;
  };
  return (
    <ScreenWrapper>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 16,
          paddingVertical: 10,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: "#E0E0E0",
        }}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ flexDirection: "row", alignItems: "center" }}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Image
            source={imagePath.back}
            style={{ width: 24, height: 24, resizeMode: "contain", marginRight: 8, tintColor: appColors?.calBlack || "#000000" }}
          />
          <Text
            style={{
              fontSize: textScale(20),
              fontWeight: "700",
              color: appColors?.calBlack || "#000000",
            }}
          >
            {new Date().getFullYear()}
          </Text>
        </TouchableOpacity>
      </View>
      <View style={styles.monthContainer}>
        <ScrollView ref={scrollViewRef} style={{ flex: 1 }}>
          {allYearsData.map((year, yearIndex) => {
            return (
              <View
                style={{
                  width: "100%",
                  marginVertical: 10,
                  flexDirection: "row",
                }}
              >
                {Array(2)
                  .fill(null)
                  .map((_, index) => {
                    return (
                      <View
                        style={{
                          // flexDirection: "row",
                          flex: 1,
                        }}
                      >
                        {year?.months
                          .filter((_, yearIndex) => yearIndex % 2 === index)
                          .map((item, index) => {
                            const date = new Date();
                            const month = date.toLocaleString("default", {
                              month: "long",
                            });
                            return (
                              <TouchableOpacity
                                disabled={item?.month === "dummy"}
                                onPress={() => {
                                  navigation?.navigate("TabNavigator", {
                                    screen: "Calender",
                                    params: {
                                      item: item,
                                    },
                                  });
                                }}
                              >
                                <View
                                  style={{
                                    height: 300,
                                    width: "100%",
                                  }}
                                >
                                  {item?.month === "dummy" ? (
                                    <Text
                                      style={{
                                        fontSize: textScale(40),
                                        fontWeight: "500",
                                      }}
                                    >
                                      {item?.year}
                                    </Text>
                                  ) : (
                                    <Text
                                      style={{
                                        fontSize: textScale(18),
                                        fontWeight: "600",
                                        color:
                                          new Date().getMonth() === item.month - 1 &&
                                          new Date().getFullYear() === item.year
                                            ? "dodgerblue"
                                            : null,
                                      }}
                                    >
                                      {MONTH[item.month - 1] + ""}
                                    </Text>
                                  )}

                                  {item?.month !== "dummy" && (
                                    <View style={{ flexDirection: "row" }}>
                                      {DAY.map((item, index) => (
                                        <View
                                          style={styles.dayBlock}
                                          key={`${item} + ${index}`}
                                        >
                                          <Text
                                            style={{
                                              fontSize: textScale(13),
                                              fontWeight: "400",
                                            }}
                                          >
                                            {item.charAt(0)}
                                          </Text>
                                        </View>
                                      ))}
                                    </View>
                                  )}
                                  {/* <View
                                style={{
                                  flexDirection: "row",
                                  flex: 1,
                                }}
                               > */}
                                  <View
                                    style={{
                                      width: "100%",
                                      flexDirection: "row",
                                      flex: 1,

                                      //backgroundColor: "green",
                                    }}
                                  >
                                    {Array(7)
                                      .fill(null)
                                      .map((_, indexRow) => (
                                        <View
                                          style={{
                                            flex: 1,
                                            marginHorizontal: 1,
                                          }}
                                          key={indexRow}
                                        >
                                          {item?.dates
                                            ?.filter(
                                              (_, index) =>
                                                index % 7 == indexRow
                                            )
                                            .map((d, index) => {
                                              const isToday =
                                                d?.day === new Date().getDate() &&
                                                item?.month === new Date().getMonth() + 1 &&
                                                item?.year === new Date().getFullYear();

                                              return (
                                                <View
                                                  style={{
                                                    height: 30,
                                                    width: 30,
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    marginVertical: 2.5,
                                                    position: "relative",
                                                    ...(isToday && {
                                                      borderWidth: 1.2,
                                                      borderColor: appColors?.calBlack || "#000000",
                                                      borderRadius: 8,
                                                    }),
                                                  }}
                                                >
                                                  <Text
                                                    style={{
                                                      color: getHoliDay(
                                                        d?.dayOfWeek
                                                      )
                                                        ? appColors?.googleTextColor
                                                        : moment(
                                                            d?.date
                                                          ).format(
                                                            "MM/DD/YYYY"
                                                          ) ===
                                                          checkPerviousDate()
                                                        ? "red"
                                                        : appColors?.calBlack,
                                                      fontSize: textScale(13),
                                                      fontWeight: "400",
                                                    }}
                                                  >
                                                    {d?.day}
                                                  </Text>
                                                  {renderMiniIndicator(d, item)}
                                                </View>
                                              );
                                            })}
                                        </View>
                                      ))}
                                  </View>
                                </View>
                              </TouchableOpacity>
                            );
                          })}
                      </View>
                    );
                  })}
              </View>
            );
          })}
        </ScrollView>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  monthContainer: {
    flex: 1,
    // justifyContent: "center",
    // alignItems: "center",
    padding: 10,
  },
  monthTitle: {
    fontSize: textScale(20),
    fontWeight: "bold",
    marginBottom: 10,
  },
  dayContainer: {
    flex: 1,
    // justifyContent: "center",
    alignItems: "center",
    height: 30,
    borderWidth: 1,
    borderColor: "lightgray",
  },
  dayText: {
    fontSize: textScale(16),
  },

  dayBlock: {
    flex: 1,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  flatContainer: {
    height: 200,
    width: "100%",
    flexDirection: "row",
  },
});

export default YearCalendar;
