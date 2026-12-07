import { Image } from "react-native";
import React, { useMemo } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSelector } from "react-redux";
import Home from "../screens/internal/Home";
import FeedBack from "../screens/internal/FeedBack";
import Profile from "../screens/internal/Profile";
import DisplayProfile from "../screens/internal/DisplayProfile";
import CustomCalendar from "../screens/internal/CalenderScreen/CustomCalendar";
import { getProfilePhoto } from "../utils/profileImageHelper";
import { useAppCommonDataProvider } from "./AppCommonDataProvider";
import { appColors } from "../utils/appColors";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalization } from "../providers/LocalizationProvider";

// Direct require() for tab icons - most reliable for release builds
const tabIcons = {
  dashboard: require("../assests/images/iconsclinic1.png"),
  feedbackIcon: require("../assests/images/feedbackIcon.png"),
  calendar: require("../assests/images/calendarIcon.png"),
  profile: require("../assests/images/profileIcon.png"),
};

const Tab = createBottomTabNavigator();

const TabNavigator = () => {
  const insets = useSafeAreaInsets();
  const { colorScheme } = useAppCommonDataProvider();
  const { t } = useLocalization();
  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const isJustDark = colorScheme === "justDark";
  const tabBg = isJustDark ? "#121212" : isDark ? "#2C2C2C" : "#FFFFFF";
  const profileState = useSelector(store => store?.profile?.profile || store?.getProfile || {});
  const getProfileData = profileState?.data;

  const profileImageSource = useMemo(() => {
    const photo = getProfilePhoto(getProfileData);
    if (photo && typeof photo === "string" && photo.trim() !== "") {
      return { uri: photo };
    }
    return require("../assests/images/demoProfile.png");
  }, [getProfileData]);

  const renderTabIcon = (source, color, focused, isProfile = false) => {
    const iconSize = 24;
    return (
      <Image
        style={{
          width: iconSize,
          height: iconSize,
          borderRadius: isProfile ? iconSize / 2 : 0,
          borderWidth: isProfile && focused ? 2 : 0,
          borderColor: isDark ? "#4DA3FF" : appColors.blue,
          tintColor: isProfile ? undefined : color,
        }}
        source={source}
        resizeMode={isProfile ? "cover" : "contain"}
      />
    );
  };

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: isDark ? "#4DA3FF" : appColors.blue,
        tabBarInactiveTintColor: isDark ? "#A0A0A0" : "#8E8E93",
        tabBarStyle: {
          backgroundColor: tabBg,
          borderTopWidth: 1,
          borderTopColor: isJustDark ? "#262626" : isDark ? "#3A3A3A" : "#E5E5EA",
          height: 64 + insets.bottom,
          paddingBottom: 6 + insets.bottom,
          paddingTop: 6,
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: isDark ? 0.3 : 0.06,
          shadowRadius: 5,
          elevation: 8,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "600",
          marginTop: 2,
        },
        tabBarItemStyle: {
          paddingHorizontal: 0,
        },
      }}
      initialRouteName="Calender"
    >
      <Tab.Screen
        name="Home"
        component={Home}
        options={{
          tabBarLabel: t("translation.dashboard") || "Dashboard",
          tabBarIcon: ({ color, focused }) =>
            renderTabIcon(tabIcons.dashboard, color, focused),
        }}
      />
      <Tab.Screen
        name="FeedBack"
        component={FeedBack}
        options={{
          tabBarLabel: t("translation.feed") || "Feed",
          tabBarIcon: ({ color, focused }) =>
            renderTabIcon(tabIcons.feedbackIcon, color, focused),
        }}
      />
      <Tab.Screen
        name="Calender"
        component={CustomCalendar}
        options={{
          tabBarLabel: t("translation.calendar") || "Calendar",
          tabBarIcon: ({ color, focused }) =>
            renderTabIcon(tabIcons.calendar, color, focused),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={Profile}
        options={{
          tabBarLabel: t("translation.editProfile") || "Edit Profile",
          tabBarIcon: ({ color, focused }) =>
            renderTabIcon(tabIcons.profile, color, focused),
        }}
      />
      <Tab.Screen
        name="Display Profile"
        component={DisplayProfile}
        options={{
          tabBarLabel: t("translation.profile") || "Profile",
          tabBarIcon: ({ color, focused }) =>
            renderTabIcon(profileImageSource, color, focused, true),
        }}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;
