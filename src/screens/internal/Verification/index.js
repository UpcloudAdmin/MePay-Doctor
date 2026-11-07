import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import React, { useState, useEffect, useMemo } from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { appColors } from "../../../utils/appColors";
import CommonHeader from "../../../components/CommonHeader";
import * as ImagePicker from "react-native-image-picker";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { imagePath } from "../../../utils/imagePath";
import { BlurView } from "@react-native-community/blur";
import { textScale } from "../../../utils/responsiveStyle";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { getAppVersion } from "../../../utils/appVersionHelper";
import { getProfileImageSource } from "../../../utils/profileImageHelper";
import { useSelector } from "react-redux";

import { getTimeBasedHeaderColor } from "../../../utils/timeColorHelper";
import { openSupportEmail } from "../../../utils/commonFunction";

const VerificationDoc = ({ navigation }) => {
  const { colorScheme, headerColor } = useAppCommonDataProvider();
  const effectiveHeaderColor = headerColor || getTimeBasedHeaderColor();
  const { t } = useLocalization();
  const profileState = useSelector((store) => store?.profile?.profile || store?.getProfile || {});
  const { data: getProfileData } = profileState;
  const profileImageSource = useMemo(() => {
    return getProfileImageSource(getProfileData);
  }, [getProfileData]);
  const backgroundColor = effectiveHeaderColor; // Dynamic header background color
  const [appVersion, setAppVersion] = useState("v 1.0"); // Default version

  useEffect(() => {
    const fetchAppVersion = async () => {
      const version = await getAppVersion();
      setAppVersion(version);
    };

    fetchAppVersion();
  }, []);

  console.log(ImagePicker, "<---ImagePicker");
  const [filePath, setFilePath] = useState({});
  const chooseFile = () => {
    let options = {
      title: "Select Image",
      customButtons: [
        {
          name: "customOptionKey",
          title: "Choose Photo from Custom Option",
        },
      ],
      storageOptions: {
        skipBackup: true,
        path: "images",
      },
    };
    ImagePicker.launchImageLibrary(options, (response) => {
      console.log("Response = ", response);

      if (response.didCancel) {
        console.log("User cancelled image picker");
      } else if (response.error) {
        console.log("ImagePicker Error: ", response.error);
      } else if (response.customButton) {
        console.log("User tapped custom button: ", response.customButton);
        alert(response.customButton);
      } else {
        let source = response;
        // You can also display the image using data:
        // let source = {
        //   uri: 'data:image/jpeg;base64,' + response.data
        // };
        setFilePath(source);
      }
    });
  };
  return (
    <ScreenWrapper statusBarColor={backgroundColor}>
      <View>
        <View
          style={{
            backgroundColor: backgroundColor,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 5,
              height: 64,
              backgroundColor: backgroundColor,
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
                  if (navigation?.canGoBack()) {
                    navigation.goBack();
                  } else {
                    navigation?.navigate("TabNavigator", { screen: "Profile" });
                  }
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
                  fontSize: textScale(24),
                  color: appColors?.white,
                  fontWeight: "600",
                  lineHeight: textScale(34),
                  paddingVertical: 4,
                  marginLeft: 6,
                }}
              >
                {t("translation.Verification") || "Verification"}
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
                  <Text>{t("translation.contactUs") || t("translation.Contact_us") || "Contact us"}</Text>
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
        {/* <View style={{ flex: 0.2 }}>
          <CommonHeader navigation={navigation} text={"Verification"} />
        </View> */}
        <View
          style={{
            flex: 0.8,
            backgroundColor:
              colorScheme === "light" ? appColors?.white : appColors?.black,
          }}
        >
          <ScrollView
            contentContainerStyle={{
              marginTop: "7%",
              paddingBottom: 20,
            }}
          >
            <View
              style={{
                paddingHorizontal: 20,
                borderBottomColor: appColors?.gray,
                borderBottomWidth: 0.6,
              }}
            >
              <Text
                style={{
                  paddingVertical: "5%",
                  fontSize: textScale(16),
                  fontWeight: "600",
                  color:
                    colorScheme === "light"
                      ? appColors?.black
                      : appColors?.white,
                }}
              >
                {t("translation.drRidhwikSubmitPhotoID") || "Dr. Submit Your Photo ID"}
              </Text>
              <Text
                style={{
                  fontWeight: "500",
                  lineHeight: 18,
                  marginBottom: 5,
                  color:
                    colorScheme === "light"
                      ? appColors?.black
                      : appColors?.white,
                }}
              >
                {t("translation.forVerificationAndPatients") || "For verification as well as for your patients to see."}
              </Text>
              <View style={{ paddingVertical: 10 }}>
                <Text
                  style={{
                    fontSize: textScale(15),
                    fontWeight: "600",
                    color: appColors?.green,
                  }}
                >
                  {t("translation.aadharVerified") || "Aadhar Verified"}
                </Text>
              </View>
            </View>
            <View
              style={{
                paddingHorizontal: 20,
                borderBottomColor: appColors?.gray,
                borderBottomWidth: 0.6,
              }}
            >
              <Text
                style={{
                  paddingVertical: "5%",
                  fontSize: textScale(16),
                  fontWeight: "600",
                  color:
                    colorScheme === "light"
                      ? appColors?.black
                      : appColors?.white,
                }}
              >
                {t("translation.yourDrRegistrationDocument") || "Your Dr. Registration Document."}
              </Text>
              <Text
                style={{
                  fontWeight: "500",
                  lineHeight: 18,
                  marginBottom: 5,
                  color:
                    colorScheme === "light"
                      ? appColors?.black
                      : appColors?.white,
                }}
              >
                {t("translation.toVerifyRegisteredPractitioner") || "To verify that you are currently a registered healthcare practitioner."}
              </Text>
              <TouchableOpacity onPress={chooseFile} style={{ paddingVertical: 10 }}>
                <Text
                  style={{
                    fontSize: textScale(15),
                    fontWeight: "600",
                    color: "#4A90E2",
                  }}
                >
                  + {t("translation.addMore") || "Add more"}
                </Text>
              </TouchableOpacity>
            </View>
            <View
              style={{
                paddingHorizontal: 20,
                borderBottomColor: appColors?.gray,
                borderBottomWidth: 0.6,
              }}
            >
              <Text
                style={{
                  paddingVertical: "5%",
                  fontSize: textScale(16),
                  fontWeight: "600",
                  color:
                    colorScheme === "light"
                      ? appColors?.black
                      : appColors?.white,
                }}
              >
                {t("translation.yourClinicOwnershipDocument") || "Your Clinic Ownership Document"}
              </Text>
              <Text
                style={{
                  fontWeight: "500",
                  lineHeight: 18,
                  marginBottom: 5,
                  color:
                    colorScheme === "light"
                      ? appColors?.black
                      : appColors?.white,
                }}
              >
                {t("translation.toConfirmClinicRegistered") || "To confirm that the clinic that you work in is registered as well."}
              </Text>
              <TouchableOpacity onPress={chooseFile} style={{ paddingVertical: 10 }}>
                <Text
                  style={{
                    fontSize: textScale(15),
                    fontWeight: "600",
                    color: "#4A90E2",
                  }}
                >
                  + {t("translation.addMore") || "Add more"}
                </Text>
              </TouchableOpacity>
            </View>
            <View style={{ marginVertical: "20%" }}>
              <Text
                style={{
                  textAlign: "center",
                  fontSize: textScale(12),
                  lineHeight: 18,
                  fontWeight: "300",
                  paddingHorizontal: 70,
                  color: appColors?.gray,
                }}
              >
                {t("translation.companyShallVerifyDocuments") || "The Company Shall Verify The Documents & Pass If With A Verified Tag."}
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default VerificationDoc;

const styles = StyleSheet.create({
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
