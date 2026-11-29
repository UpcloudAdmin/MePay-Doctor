// DoctorCardshare.js

import React, { useRef, useEffect, useState, useMemo } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  Text,
  View,
  Image,
  ScrollView,
} from "react-native";
import DoctorCard from "./DoctorCard";
import Share from "react-native-share";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { appColors } from "../../../utils/appColors";
import { imagePath } from "../../../utils/imagePath";
import ScreenWrapper from "../../../components/ScreenWrapper";
import { textScale } from "../../../utils/responsiveStyle";
import { getDoctorsCardHit } from "../../../features/doctor/doctorSlice";
import { getProfileHit } from "../../../features/profile/profileSlice";
import { useDispatch, useStore } from "react-redux";
import { getTimeBasedHeaderColor } from "../../../utils/timeColorHelper";

const DoctorCardshare = ({ navigation }) => {
  const { headerColor } = useAppCommonDataProvider();
  const effectiveHeaderColor = headerColor || getTimeBasedHeaderColor();
  const dispatch = useDispatch();
  const store = useStore();
  const backgroundColor = effectiveHeaderColor;

  const [cardData, setCardData] = useState(() => {
    return store.getState()?.doctor?.card?.data || {};
  });

  const [profileData, setProfileData] = useState(() => {
    const s = store.getState();
    const rawProfile = s?.profile?.profile?.data || s?.getProfile?.data || {};
    return Array.isArray(rawProfile) ? rawProfile[0] || {} : rawProfile || {};
  });

  const cardRef = useRef();

  useEffect(() => {
    dispatch(getDoctorsCardHit());
    dispatch(getProfileHit({ showGlobalLoader: false }));

    const unsubscribe = store.subscribe(() => {
      const s = store.getState();
      const newCard = s?.doctor?.card?.data || {};
      const rawProfile = s?.profile?.profile?.data || s?.getProfile?.data || {};
      const newProf = Array.isArray(rawProfile) ? rawProfile[0] || {} : rawProfile || {};
      setCardData(newCard);
      setProfileData(newProf);
    });

    return () => {
      unsubscribe();
    };
  }, [dispatch, store]);

  const doctorName = useMemo(() => {
    const raw =
      cardData?.name ||
      cardData?.doctorName ||
      cardData?.doctorProfile?.name ||
      profileData?.doctorProfile?.name ||
      profileData?.name;

    if (typeof raw === "string" && raw.trim().length > 0) {
      return raw.startsWith("Dr.") ? raw : `Dr. ${raw}`;
    }

    const fn =
      cardData?.firstName ||
      cardData?.doctorProfile?.name?.firstName ||
      profileData?.doctorProfile?.name?.firstName ||
      profileData?.firstName ||
      profileData?.name?.firstName ||
      "";
    const ln =
      cardData?.lastName ||
      cardData?.doctorProfile?.name?.lastName ||
      profileData?.doctorProfile?.name?.lastName ||
      profileData?.lastName ||
      profileData?.name?.lastName ||
      "";

    const full = `${fn} ${ln}`.trim();
    if (full) {
      return full.startsWith("Dr.") ? full : `Dr. ${full}`;
    }
    return "Dr. Doctor";
  }, [cardData, profileData]);

  const doctorPhoto = useMemo(() => {
    const p =
      cardData?.profilePhoto ||
      cardData?.photo ||
      cardData?.image ||
      cardData?.doctorProfile?.profilePhoto ||
      profileData?.doctorProfile?.profilePhoto ||
      profileData?.profilePhoto ||
      profileData?.doctorProfile?.coverPhoto ||
      profileData?.coverPhoto;

    if (typeof p === "string" && (p.startsWith("http") || p.startsWith("file://"))) {
      return { uri: p };
    }
    if (p && typeof p === "object" && p.uri) {
      return { uri: p.uri };
    }
    return imagePath.demoProfile;
  }, [cardData, profileData]);

  const handleShare = async () => {
    const appUrl = cardData?.appUrl || "https://withme.app";
    try {
      await Share.open({
        title: `${doctorName}'s Card`,
        message: `Connect with ${doctorName} on WITHME app! Book online appointments, call clinic, stay in touch, keep a digital medical record: ${appUrl}`,
      });
    } catch (error) {
      if (error && error.message !== "User did not share") {
        console.log("Error sharing card:", error);
      }
    }
  };

  return (
    <ScreenWrapper statusBarColor={backgroundColor}>
      <View style={{ backgroundColor: backgroundColor, paddingBottom: 12 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 16,
            paddingTop: 8,
          }}
        >
          <TouchableOpacity
            onPress={() => navigation?.goBack()}
            style={{ padding: 4, marginRight: 10 }}
          >
            <Image
              source={imagePath.back}
              style={{
                width: 20,
                height: 20,
                resizeMode: "contain",
                tintColor: "#FFFFFF",
              }}
            />
          </TouchableOpacity>
          <Text
            style={{
              fontSize: textScale(22),
              color: appColors?.white,
              fontWeight: "700",
            }}
          >
            Doctors Card
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 50 }}
      >
        <DoctorCard
          ref={cardRef}
          doctorName={doctorName}
          doctorPhoto={doctorPhoto}
          title={cardData?.title || cardData?.cardTitle || ""}
          description={
            cardData?.description ||
            cardData?.cardDescription ||
            "Download WITHME app to connect with me & book online appointments, call clinic, stay in touch, keep a digital medical record and so much more!!"
          }
          buttonText={
            cardData?.buttonText ||
            cardData?.actionText ||
            "DOWNLOAD THE APP NOW!"
          }
          onPressApp={handleShare}
        />

        <TouchableOpacity
          style={styles.button}
          activeOpacity={0.8}
          onPress={handleShare}
        >
          <Image
            source={imagePath.downloadDoc}
            style={{ resizeMode: "contain" }}
          />
        </TouchableOpacity>
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingTop: 28,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default DoctorCardshare;
