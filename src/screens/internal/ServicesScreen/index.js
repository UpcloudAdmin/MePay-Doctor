import { StyleSheet, Text, View, TouchableOpacity, Image } from "react-native";
import React, { useEffect, useState, useMemo } from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { appColors } from "../../../utils/appColors";
import CommonHeader from "../../../components/CommonHeader";
import { Switch } from "react-native-switch";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { BlurView } from "@react-native-community/blur";
import { imagePath } from "../../../utils/imagePath";
import { textScale } from "../../../utils/responsiveStyle";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { getPostMethod, openSupportEmail } from "../../../utils/commonFunction";
import { clinicServices } from "../../../utils/constants";
import { AppStorage } from "../../../utils/mmkvStorage";
import { getAppVersion } from "../../../utils/appVersionHelper";
import { getProfileImageSource } from "../../../utils/profileImageHelper";
import { useSelector } from "react-redux";

const ServicesScreen = ({ navigation }) => {
  const [isSwitchOn, setIsSwitchOn] = useState(true);
  const onToggleSwitch = () => setIsSwitchOn(!isSwitchOn);
  const { t } = useLocalization();

  const [isSwitchOnVideoCall, setIsSwitchOnVideoCall] = useState(false);
  const onToggleVideoSwitch = () =>
    setIsSwitchOnVideoCall(!isSwitchOnVideoCall);

  const [isSwitchOnAudioCall, setIsSwitchOnAudioCall] = useState(false);
  const onToggleAudioSwitch = () =>
    setIsSwitchOnAudioCall(!isSwitchOnAudioCall);

  const [isSwitchOnChat, setIsSwitchOnChat] = useState(false);
  const onToggleSwitchChat = () => setIsSwitchOnChat(!isSwitchOnChat);
  const { colorScheme, headerColor } = useAppCommonDataProvider();
  const getProfileData = useSelector(
    (store) => store?.getProfile?.data || store?.profile?.profile?.data
  );
  const profileImageSource = useMemo(
    () => getProfileImageSource(getProfileData),
    [getProfileData]
  );
  const effectiveHeaderColor = headerColor || appColors?.brown;
  const [appVersion, setAppVersion] = useState("v 1.0"); // Default version

  const submitClinicServices = async (inClinic) => {
    try {
      const token = await AppStorage.getToken();
      const payload = {
        clinicServicesType: {
          inClinic: !!inClinic,
        },
      };
      await getPostMethod("/doctor/clinic-services", payload);
    } catch (error) {
      console.log("Error updating clinic services:", error?.message || error);
    }
  };

  useEffect(() => {
    // On screen mount, ensure server has inClinic: true as requested
    submitClinicServices(true);
  }, []);

  useEffect(() => {
    const fetchAppVersion = async () => {
      const version = await getAppVersion();
      setAppVersion(version);
    };

    fetchAppVersion();
  }, []);

  return (
    <ScreenWrapper
      statusBarColor={
        colorScheme === "justDark"
          ? "#000000"
          : effectiveHeaderColor
      }
    >
      <View>
        <View
          style={{
            backgroundColor:
              colorScheme === "justDark"
                ? "#000000"
                : effectiveHeaderColor,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 5,
              height: 64,
              backgroundColor:
                colorScheme === "justDark"
                  ? "#000000"
                  : effectiveHeaderColor,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  navigation?.goBack();
                }}
              >
                <Image
                  source={imagePath.back}
                  style={{
                    width: 24,
                    height: 24,
                    resizeMode: "contain",
                  }}
                />
              </TouchableOpacity>
              <Text
                style={{
                  fontSize: textScale(28),
                  color: appColors?.white,
                  fontWeight: "600",
                }}
              >
                {t("translation.Services") || "Services"}
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 16,
                marginRight: 24,
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  navigation?.navigate("SettingScreen");
                }}
              >
                <Image source={imagePath.settings} />
              </TouchableOpacity>
              <View style={styles.profileImageContainer}>
                <Image 
                  source={profileImageSource} 
                  style={styles.profileImage}
                  resizeMode="cover"
                  defaultSource={imagePath.demoProfile}
                />
                <View style={styles.profileStatusIndicator} />
              </View>
            </View>
          </View>

          <TouchableOpacity activeOpacity={0.7} onPress={() => openSupportEmail()}>
            <BlurView
              blurType="light"
              blurAmount={0.45}
              reducedTransparencyFallbackColor="white"
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                height: 64,
                marginTop: 32,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    color: appColors?.white,
                    fontWeight: "600",
                    fontSize: textScale(15),
                    marginLeft: 30,
                  }}
                >
                  <Text>{t("translation.Contact_us") || "Contact us"}</Text>
                </Text>
                <Text
                  style={{
                    color: appColors?.white,
                    fontWeight: "400",
                    fontSize: textScale(10),
                    marginLeft: 30,
                  }}
                >
                  {appVersion}
                </Text>
              </View>
              <View style={{ paddingRight: 15 }}>
                <Image
                  source={imagePath.mail}
                  style={{
                    tintColor: "white",
                  }}
                />
              </View>
            </BlurView>
          </TouchableOpacity>
        </View>
      </View>
      <View
        style={{
          flex: 1,
          backgroundColor:
            colorScheme === "light" ? appColors?.white : appColors?.black,
        }}
      >
        <View
          style={{
            flex: 0.8,
            backgroundColor:
              colorScheme === "light" ? appColors?.white : appColors?.black,
          }}
        >
          <View style={styles.textBoxColor}>
            <Text
              style={[
                styles.textColor,
                {
                  color:
                    colorScheme === "light"
                      ? appColors?.black
                      : appColors?.white,
                },
              ]}
            >
              {t("translation.inClinicAppointments") || "In-Clinic Appointments"}
            </Text>

            <Switch
              value={isSwitchOn}
              onValueChange={(value) => {
                setIsSwitchOn(value);
                submitClinicServices(value);
              }}
              disabled={false}
              circleSize={30}
              barHeight={30}
              activeText={""}
              inActiveText={""}
              backgroundActive={appColors?.lightBlue}
              backgroundInactive={appColors?.gray}
              circleActiveColor={"white"}
              circleInActiveColor={"white"}
              innerCircleStyle={{
                alignItems: "center",
                justifyContent: "center",
              }}
              renderActiveText={true}
              renderInActiveText={true}
              switchBorderRadius={30}
            />
          </View>
          <View style={styles.boxLine} />
          <View style={styles.textBoxColor}>
            <Text
              style={[
                styles.textColor,
                {
                  color:
                    colorScheme === "light"
                      ? appColors?.black
                      : appColors?.white,
                },
              ]}
            >
              {t("translation.videoCalling") || "Video Calling"}
            </Text>

            <Switch
              value={isSwitchOnVideoCall}
              onValueChange={onToggleVideoSwitch}
              disabled={true}
              circleSize={30}
              barHeight={30}
              activeText={""}
              inActiveText={""}
              backgroundActive={appColors?.lightBlue}
              backgroundInactive={appColors?.gray}
              circleActiveColor={"white"}
              circleInActiveColor={"white"}
              innerCircleStyle={{
                alignItems: "center",
                justifyContent: "center",
              }}
              renderActiveText={true}
              renderInActiveText={true}
              switchBorderRadius={30}
            />
          </View>
          <View style={styles.boxLine} />
          <View style={styles.textBoxColor}>
            <Text
              style={[
                styles.textColor,
                {
                  color:
                    colorScheme === "light"
                      ? appColors?.black
                      : appColors?.white,
                },
              ]}
            >
              {t("translation.audioCalling") || "Audio Calling"}
            </Text>

            <Switch
              value={isSwitchOnAudioCall}
              onValueChange={onToggleAudioSwitch}
              disabled={true}
              circleSize={30}
              barHeight={30}
              activeText={""}
              inActiveText={""}
              backgroundActive={appColors?.lightBlue}
              backgroundInactive={appColors?.gray}
              circleActiveColor={"white"}
              circleInActiveColor={"white"}
              innerCircleStyle={{
                alignItems: "center",
                justifyContent: "center",
              }}
              renderActiveText={true}
              renderInActiveText={true}
              switchBorderRadius={30}
            />
          </View>
          <View style={styles.boxLine} />
          <View style={styles.textBoxColor}>
            <Text
              style={[
                styles.textColor,
                {
                  color:
                    colorScheme === "light"
                      ? appColors?.black
                      : appColors?.white,
                },
              ]}
            >
              {t("translation.chat") || "Chat"}
            </Text>

            <Switch
              value={isSwitchOnChat}
              onValueChange={onToggleSwitchChat}
              disabled={true}
              circleSize={30}
              barHeight={30}
              activeText={""}
              inActiveText={""}
              backgroundActive={appColors?.lightBlue}
              backgroundInactive={appColors?.gray}
              circleActiveColor={"white"}
              circleInActiveColor={"white"}
              innerCircleStyle={{
                alignItems: "center",
                justifyContent: "center",
              }}
              renderActiveText={true}
              renderInActiveText={true}
              switchBorderRadius={30}
            />
          </View>
          <View style={styles.boxLine} />
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default ServicesScreen;

const styles = StyleSheet.create({
  textBoxColor: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 20,
    alignItems: "center",
    paddingLeft: 30,
    paddingRight: 30,
    height: 89,
  },
  boxLine: {
    borderBottomColor: appColors?.loaderColor,
    borderBottomWidth: 0.6,
    marginLeft: 30,
  },
  textColor: {
    fontSize: textScale(16),
    fontWeight: "600",
  },
  switchBox: { width: 47, height: 27 },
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
