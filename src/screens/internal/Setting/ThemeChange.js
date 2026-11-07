import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  Platform,
} from "react-native";
import React, { useState, useEffect, useMemo } from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { appColors } from "../../../utils/appColors";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { Switch } from "react-native-paper";
import { BlurView } from "@react-native-community/blur";
import { imagePath } from "../../../utils/imagePath";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { getAppVersion } from "../../../utils/appVersionHelper";
import { getProfileImageSource } from "../../../utils/profileImageHelper";
import { useSelector } from "react-redux";

import { getTimeBasedHeaderColor } from "../../../utils/timeColorHelper";
import { openSupportEmail } from "../../../utils/commonFunction";

const ThemeChange = ({ navigation }) => {
  const { colorScheme, setColorScheme, headerColor } = useAppCommonDataProvider();
  const effectiveHeaderColor = headerColor || getTimeBasedHeaderColor();
  const { t } = useLocalization();
  const profileState = useSelector((store) => store?.profile?.profile || store?.getProfile || {});
  const { data: getProfileData } = profileState;
  const profileImageSource = useMemo(() => {
    return getProfileImageSource(getProfileData);
  }, [getProfileData]);
  const backgroundColor = effectiveHeaderColor; // Dynamic background color
  const [appVersion, setAppVersion] = useState("v 1.0"); // Default version

  const [isSwitchOnLight, setIsSwitchOnLight] = useState(
    colorScheme === "light"
  );
  const [isSwitchOnNight, setIsSwitchOnNight] = useState(
    colorScheme === "dark"
  );
  const [isSwitchOnDark, setIsSwitchOnDark] = useState(
    colorScheme === "justDark"
  );

  useEffect(() => {
    setIsSwitchOnLight(colorScheme === "light");
    setIsSwitchOnNight(colorScheme === "dark");
    setIsSwitchOnDark(colorScheme === "justDark");
  }, [colorScheme]);

  useEffect(() => {
    const fetchAppVersion = async () => {
      const version = await getAppVersion();
      setAppVersion(version);
    };

    fetchAppVersion();
  }, []);

  const onToggleLightSwitch = () => {
    setIsSwitchOnLight(true);
    setIsSwitchOnNight(false);
    setIsSwitchOnDark(false);
    setColorScheme("light");
  };

  const onToggleNightSwitch = () => {
    setIsSwitchOnLight(false);
    setIsSwitchOnNight(true);
    setIsSwitchOnDark(false);
    setColorScheme("dark");
  };

  const onToggleDarkSwitch = () => {
    setIsSwitchOnLight(false);
    setIsSwitchOnNight(false);
    setIsSwitchOnDark(true);
    setColorScheme("justDark");
  };

  return (
    <ScreenWrapper statusBarColor={backgroundColor}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: backgroundColor,
          },
        ]}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Image source={imagePath.back} style={styles.imageContain} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t("translation.Theme") || "Theme"}</Text>
          <View style={styles.profile}>
            <Image />
            <TouchableOpacity
              onPress={() => {
                navigation?.navigate("TabNavigator", {
                  screen: "Display Profile",
                });
              }}
            >
              <View style={styles.profileImageContainer}>
                <Image
                  source={profileImageSource}
                  style={styles.profileImage}
                  resizeMode="cover"
                  defaultSource={imagePath.demoProfile}
                />
                <View style={styles.profileStatusIndicator} />
              </View>
            </TouchableOpacity>
          </View>
        </View>
        <TouchableOpacity activeOpacity={0.7} onPress={() => openSupportEmail()}>
          {Platform.OS === "ios" ? (
            <BlurView
              blurType="light"
              blurAmount={10}
              reducedTransparencyFallbackColor="white"
              style={styles.blurContainer}
            >
              <View style={styles.contactInfo}>
                <Text style={styles.contactTitle}>
                  {t("translation.Contact_us")}
                </Text>
                <Text style={styles.versionText}>{appVersion}</Text>
              </View>
              <View style={styles.mailIcon}>
                <Image source={imagePath.mail} style={styles.mailImage} />
              </View>
            </BlurView>
          ) : (
            <View style={[styles.blurContainer, styles.androidBlurContainer]}>
              <View style={styles.contactInfo}>
                <Text style={styles.contactTitle}>
                  {t("translation.Contact_us")}
                </Text>
                <Text style={styles.versionText}>{appVersion}</Text>
              </View>
              <View style={styles.mailIcon}>
                <Image source={imagePath.mail} style={styles.mailImage} />
              </View>
            </View>
          )}
        </TouchableOpacity>
      </View>
      <View
        style={[
          styles.contentContainer,
          {
            backgroundColor:
              colorScheme === "light" ? appColors.white : appColors.black,
          },
        ]}
      >
        <View style={styles.content}>
          <View style={styles.option}>
            <Text
              style={[
                styles.optionText,
                {
                  color:
                    colorScheme === "light" ? appColors.black : appColors.white,
                },
              ]}
            >
              Day Light
            </Text>
            <Switch
              style={styles.switch}
              value={isSwitchOnLight}
              color="black"
              onValueChange={onToggleLightSwitch}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.option}>
            <Text
              style={[
                styles.optionText,
                {
                  color:
                    colorScheme === "light" ? appColors.black : appColors.white,
                },
              ]}
            >
              Dark
            </Text>
            <Switch
              style={styles.switch}
              value={isSwitchOnNight}
              color="black"
              onValueChange={onToggleNightSwitch}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.option}>
            <Text
              style={[
                styles.optionText,
                {
                  color:
                    colorScheme === "light" ? appColors.black : appColors.white,
                },
              ]}
            >
              Just Dark
            </Text>
            <Switch
              style={styles.switch}
              value={isSwitchOnDark}
              color="black"
              onValueChange={onToggleDarkSwitch}
            />
          </View>
          <View style={styles.divider} />
        </View>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  header: {},
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
    height: 64,
  },
  imageContain: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  headerTitle: {
    fontSize: 28,
    color: appColors.white,
    fontWeight: "600",
  },
  contactInfo: {
    flex: 1,
  },
  profile: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "64%",
    marginRight: 30,
  },
  blurView: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 64,
    marginTop: 32,
  },
  blurViewContent: {
    flex: 1,
  },
  contactUs: {
    color: appColors.white,
    fontWeight: "600",
    fontSize: 15,
    marginLeft: 30,
  },
  contactTitle: {
    color: appColors?.white,
    fontWeight: "600",
    fontSize: 15,
    marginLeft: 30,
  },
  versionText: {
    color: appColors?.white,
    fontWeight: "400",
    fontSize: 10,
    marginLeft: 30,
  },
  mailIcon: {
    paddingRight: 15,
    width: 30,
    height: 30,
  },

  version: {
    color: appColors.white,
    fontWeight: "400",
    fontSize: 10,
    marginLeft: 30,
  },
  mailImage: {
    tintColor: "white",
    paddingRight: 15,
  },
  contentContainer: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 20,
    alignItems: "center",
  },
  blurContainer: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    alignItems: "center",
    height: 64,
    // marginTop: 32,
  },
  androidBlurContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderRadius: 0,
  },
  optionText: {
    fontSize: 16,
    fontWeight: "600",
  },
  switch: {
    transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }],
  },
  divider: {
    borderBottomColor: appColors.gray,
    borderBottomWidth: 0.6,
    width: "110%",
  },
  profileImageContainer: {
    position: "relative",
    width: 30,
    height: 30,
    overflow: "visible",
  },
  profileImage: {
    width: 30,
    height: 30,
    borderRadius: 15,
    resizeMode: "cover",
    borderWidth: 2,
    borderColor: appColors?.white || "#FFFFFF",
  },
  profileStatusIndicator: {
    position: "absolute",
    top: -2,
    left: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#4CAF50",
    borderWidth: 2,
    borderColor: appColors?.white || "#FFFFFF",
  },
});

export default ThemeChange;

// import { StyleSheet, Text, View, TouchableOpacity, Image } from "react-native";
// import React, { useState } from "react";
// import ScreenWrapper from "../../../components/ScreenWrapper";
// import { appColors } from "../../../utils/appColors";
// import CommonHeader from "../../../components/CommonHeader";
// import { Switch } from "react-native-paper";
// import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
// import { BlurView } from "@react-native-community/blur";
// import { imagePath } from "../../../utils/imagePath";

// const ThemeChange = ({ navigation }) => {
//   const { colorScheme, setColorScheme } = useAppCommonDataProvider();

//   const [isSwitchOnLight, setIsSwitchOnLight] = useState(false);
//   const onToggleLightSwitch = () => {
//     setIsSwitchOnLight(!isSwitchOnLight);
//     setIsSwitchOnDark(false);
//     setIsSwitchOnNight(false);
//   };

//   const [isSwitchOnNight, setIsSwitchOnNight] = useState(false);
//   const onToggleNightSwitch = () => {
//     setIsSwitchOnDark(false);
//     setIsSwitchOnNight(!isSwitchOnNight);
//     setIsSwitchOnLight(false);
//   };

//   const [isSwitchOnDark, setIsSwitchOnDark] = useState(false);
//   const onToggleDarkSwitch = () => {
//     setIsSwitchOnDark(!isSwitchOnDark);
//     setIsSwitchOnLight(false);
//     setIsSwitchOnNight(false);
//   };

//   return (
//     <ScreenWrapper
//       statusBarColor={
//         colorScheme === "light"
//           ? appColors?.brown
//           : colorScheme === "dark"
//           ? appColors?.brown
//           : colorScheme === "justDark"
//           ? "#000000"
//           : appColors?.brown
//       }
//     >
//       <View>
//         <View
//           style={{
//             height: 164,
//             backgroundColor:
//               colorScheme === "light"
//                 ? appColors?.brown
//                 : colorScheme === "dark"
//                 ? appColors?.brown
//                 : colorScheme === "justDark"
//                 ? "#000000"
//                 : appColors?.brown,
//           }}
//         >
//           <View
//             style={{
//               flexDirection: "row",
//               justifyContent: "space-between",
//               alignItems: "center",
//               marginTop: 5,
//               height: 64,
//               backgroundColor:
//                 colorScheme === "light"
//                   ? appColors?.brown
//                   : colorScheme === "dark"
//                   ? appColors?.brown
//                   : colorScheme === "justDark"
//                   ? "#000000"
//                   : appColors?.brown,
//             }}
//           >
//             <View
//               style={{
//                 flexDirection: "row",
//                 alignItems: "center",
//               }}
//             >
//               <TouchableOpacity
//                 onPress={() => {
//                   navigation?.goBack();
//                 }}
//               >
//                 <Image
//                   source={imagePath.back}
//                   style={{ resizeMode: "contain" }}
//                 />
//               </TouchableOpacity>
//               <Text
//                 style={{
//                   fontSize: 28,
//                   color: appColors?.white,
//                   fontWeight: "600",
//                 }}
//               >
//                 Theme
//               </Text>
//             </View>
//             <View
//               style={{
//                 flexDirection: "row",
//                 justifyContent: "space-between",
//                 alignItems: "center",
//                 width: "22%",
//                 marginRight: 30,
//               }}
//             >
//               <Image />
//               <Image source={imagePath.demoProfile} />
//             </View>
//           </View>

//           <BlurView
//             blurType="light"
//             blurAmount={0.45}
//             reducedTransparencyFallbackColor="white"
//             style={{
//               flexDirection: "row",
//               justifyContent: "space-between",
//               alignItems: "center",
//               height: 64,
//               marginTop: 32,
//             }}
//           >
//             <View style={{ flex: 1 }}>
//               <Text
//                 style={{
//                   color: appColors?.white,
//                   fontWeight: "600",
//                   fontSize: 15,
//                   marginLeft: 30,
//                 }}
//               >
//                 Contact us
//               </Text>
//               <Text
//                 style={{
//                   color: appColors?.white,
//                   fontWeight: "400",
//                   fontSize: 10,
//                   marginLeft: 30,
//                 }}
//               >
//                 v 1.0
//               </Text>
//             </View>
//             <View style={{ paddingRight: 15 }}>
//               <Image
//                 source={imagePath.mail}
//                 style={{
//                   tintColor: "white",
//                 }}
//               />
//             </View>
//           </BlurView>
//         </View>
//       </View>
//       <View
//         style={{
//           flex: 1,
//           backgroundColor:
//             colorScheme === "light"
//               ? appColors?.brown
//               : colorScheme === "dark"
//               ? appColors?.brown
//               : colorScheme === "justDark"
//               ? "#000000"
//               : appColors?.brown,
//         }}
//       >
//         <View
//           style={{
//             flex: 1,
//             paddingHorizontal: 20,
//             backgroundColor:
//               colorScheme === "light"
//                 ? appColors?.white
//                 : colorScheme === "dark"
//                 ? appColors?.black
//                 : colorScheme === "justDark"
//                 ? appColors?.black
//                 : appColors?.brown,
//           }}
//         >
//           <View
//             style={{
//               flexDirection: "row",
//               justifyContent: "space-between",
//               paddingVertical: 20,
//               alignItems: "center",
//             }}
//           >
//             <Text
//               style={{
//                 fontSize: 16,
//                 fontWeight: "600",
//                 color:
//                   colorScheme === "light" ? appColors?.black : appColors?.white,
//               }}
//             >
//               Day Light
//             </Text>
//             <Switch
//               style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
//               value={isSwitchOnLight}
//               color="black"
//               onValueChange={(value) => {
//                 onToggleLightSwitch();

//                 if (value) {
//                   setColorScheme("light");
//                 }
//               }}
//             />
//           </View>
//           <View
//             style={{
//               borderBottomColor: appColors?.gray,
//               borderBottomWidth: 0.6,
//               width: "110%",
//             }}
//           />
//           <View
//             style={{
//               flexDirection: "row",
//               justifyContent: "space-between",
//               paddingVertical: 20,
//               alignItems: "center",
//             }}
//           >
//             <Text
//               style={{
//                 fontSize: 16,
//                 fontWeight: "600",
//                 color:
//                   colorScheme === "light" ? appColors?.black : appColors?.white,
//               }}
//             >
//               Dark
//             </Text>
//             <Switch
//               style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
//               value={isSwitchOnNight}
//               color="black"
//               onValueChange={(value) => {
//                 onToggleNightSwitch();
//                 if (value) {
//                   setColorScheme("dark");
//                 }
//               }}
//             />
//           </View>
//           <View
//             style={{
//               borderBottomColor: appColors?.gray,
//               borderBottomWidth: 0.6,
//               width: "110%",
//             }}
//           />
//           <View
//             style={{
//               flexDirection: "row",
//               justifyContent: "space-between",
//               paddingVertical: 20,
//               alignItems: "center",
//             }}
//           >
//             <Text
//               style={{
//                 fontSize: 16,
//                 fontWeight: "600",
//                 color:
//                   colorScheme === "light" ? appColors?.black : appColors?.white,
//               }}
//             >
//               Just Dark
//             </Text>
//             <Switch
//               style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
//               value={isSwitchOnDark}
//               color="black"
//               onValueChange={(value) => {
//                 onToggleDarkSwitch();
//                 if (value) {
//                   setColorScheme("justDark");
//                 }
//               }}
//             />
//           </View>
//           <View
//             style={{
//               borderBottomColor: appColors?.gray,
//               borderBottomWidth: 0.6,
//               width: "110%",
//             }}
//           />
//         </View>
//       </View>
//     </ScreenWrapper>
//   );
// };

// export default ThemeChange;

// const styles = StyleSheet.create({});
