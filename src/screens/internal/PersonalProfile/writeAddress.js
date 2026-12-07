import {
  ActivityIndicator,
  Alert,
  Image,
  PermissionsAndroid,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Linking,
} from "react-native";
import GetLocation from "react-native-get-location";
import React, { useEffect, useState } from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import KeyboardToolbar from "../../../components/KeyboardToolbar";
import { appColors } from "../../../utils/appColors";
import { imagePath } from "../../../utils/imagePath";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { useRoute } from "@react-navigation/native";
import { textScale } from "../../../utils/responsiveStyle";
import axios from "axios";
import { AppStorage } from "../../../utils/mmkvStorage";
import Svg, { Path, Line, Circle } from "react-native-svg";
import { FIELD_UNDERLINE_WIDTH, getFieldUnderlineColor } from "../../../utils/fieldUnderline";

const GOOGLE_MAPS_KEY = "AIzaSyAPU382OLGpInSRf3hnTs8Z62bxaGDtXh4";

// Exact Vector SVG Icons matching the design mockup:

// 1. Pincode Pushpin Icon
const PincodeIcon = ({ color = "#111827" }) => (
  <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M16 3H8a1 1 0 0 0-1 1v2a2 2 0 0 0 2 2v4l-2 3v1h10v-1l-2-3V8a2 2 0 0 0 2-2V4a1 1 0 0 0-1-1z" />
    <Line x1="12" y1="17" x2="12" y2="22" />
  </Svg>
);

// 2. Target Scope Icon for Detect Location
const DetectLocationScopeIcon = ({ color = "#0080FF" }) => (
  <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <Circle cx="12" cy="12" r="7" />
    <Line x1="12" y1="2" x2="12" y2="5" />
    <Line x1="12" y1="19" x2="12" y2="22" />
    <Line x1="2" y1="12" x2="5" y2="12" />
    <Line x1="19" y1="12" x2="22" y2="12" />
  </Svg>
);

// 3. Navigation Arrow Icon for location on Map Button
const NavigationArrowIcon = ({ color = "#FFFFFF" }) => (
  <Svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M3 11l19-9-9 19-2-8-8-2z" />
  </Svg>
);

// 4. Home Address House Icon
const HomeAddressIcon = ({ color = "#111827" }) => (
  <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9.5z" />
    <Path d="M9 21V12h6v9" />
  </Svg>
);

// 5. Flat / House No Icon
const FlatNoIcon = ({ color = "#111827" }) => (
  <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M7 20V4" />
    <Path d="M17 20V4" />
    <Circle cx="7" cy="9" r="2.5" />
    <Circle cx="17" cy="15" r="2.5" />
  </Svg>
);

// 6. Road / Area / Colony Name Icon
const RoadIcon = ({ color = "#111827" }) => (
  <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M4 22L8 2" />
    <Path d="M20 22L16 2" />
    <Line x1="12" y1="4" x2="12" y2="7" strokeDasharray="2 2" />
    <Line x1="12" y1="11" x2="12" y2="14" strokeDasharray="2 2" />
    <Line x1="12" y1="18" x2="12" y2="21" strokeDasharray="2 2" />
  </Svg>
);

// 7. Near by Landmark Winding Path Icon (matching design screenshot crop)
const LandmarkIcon = ({ color = "#111827" }) => (
  <Svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M5 16.5c-1.5-1.5-1.5-3.5 0-5 1.8-1.8 4.2-.5 5.8 1.1s4 2.9 5.8 1.1c1.5-1.5 1.5-3.5 0-5" />
    <Circle cx="5" cy="16.5" r="1.5" />
    <Circle cx="16.6" cy="8.7" r="1.5" />
  </Svg>
);

// Horizontal Dashed Line Divider Component
const DashedLine = ({ color = "#111827" }) => (
  <View style={{ marginVertical: 24, width: "100%" }}>
    <Svg height="2" width="100%">
      <Line
        x1="0"
        y1="1"
        x2="100%"
        y2="1"
        stroke={color}
        strokeWidth="1.5"
        strokeDasharray="6, 5"
      />
    </Svg>
  </View>
);

// 8. State Pillars Icon
const StateIcon = ({ color = "#111827" }) => (
  <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M2 22h20" />
    <Path d="M3 18h18" />
    <Path d="M4 18V9" />
    <Path d="M9 18V9" />
    <Path d="M15 18V9" />
    <Path d="M20 18V9" />
    <Path d="M12 2L2 7h20L12 2z" />
  </Svg>
);

// 9. City Buildings Icon
const CityIcon = ({ color = "#111827" }) => (
  <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M3 21h18" />
    <Path d="M5 21V7l7-3v17" />
    <Path d="M12 21V10l7-2v13" />
    <Path d="M8 10h.01M8 13h.01M8 16h.01" />
    <Path d="M15 12h.01M15 15h.01M15 18h.01" />
  </Svg>
);

import { useLocalization } from "../../../providers/LocalizationProvider";

const WriteAddress = ({ navigation }) => {
  const { t } = useLocalization();
  const commonData = useAppCommonDataProvider();
  const colorScheme = commonData?.colorScheme || "light";
  const routes = useRoute();

  const [address, setAddress] = useState({
    pincode: "",
    homeAddress: "",
    flatNo: "",
    roadName: "",
    landmark: "",
    state: "",
    city: "",
    latitude: null,
    longitude: null,
  });

  const [isDetecting, setIsDetecting] = useState(false);
  const [isFetchingPincode, setIsFetchingPincode] = useState(false);

  // Google Places Autocomplete states
  const [predictions, setPredictions] = useState([]);
  const [isSearchingPlaces, setIsSearchingPlaces] = useState(false);
  const [showPredictions, setShowPredictions] = useState(false);

  useEffect(() => {
    if (routes?.params?.address && typeof routes.params.address === "object") {
      setAddress((prev) => ({
        ...prev,
        ...routes.params.address,
      }));
    } else {
      (async () => {
        try {
          const stored = await AppStorage.getAddress();
          if (stored) {
            const parsed = typeof stored === "string" ? JSON.parse(stored) : stored;
            if (parsed && typeof parsed === "object") {
              setAddress((prev) => ({
                ...prev,
                pincode: parsed.pincode || parsed.zipCode || prev.pincode,
                homeAddress: parsed.homeAddress || parsed.address || prev.homeAddress,
                flatNo: parsed.flatNo || prev.flatNo,
                roadName: parsed.roadName || prev.roadName,
                landmark: parsed.landmark || prev.landmark,
                state: parsed.state || prev.state,
                city: parsed.city || prev.city,
                latitude: parsed.latitude || prev.latitude,
                longitude: parsed.longitude || prev.longitude,
              }));
            }
          }
        } catch (e) {}
      })();
    }
  }, [routes?.params]);

  const isLight = colorScheme === "light";
  const textColor = isLight ? "#111827" : "#FFFFFF";
  const placeholderColor = isLight ? "#9CA3AF" : "#6B7280";
  const iconColor = isLight ? "#111827" : "#F3F4F6";

  const saveAddressToStorage = async (newAddress) => {
    try {
      const fullHomeAddress =
        newAddress.homeAddress ||
        [newAddress.flatNo, newAddress.roadName, newAddress.landmark]
          .filter(Boolean)
          .join(", ");

      await AppStorage.setAddress(
        JSON.stringify({
          zipCode: newAddress.pincode || "",
          pincode: newAddress.pincode || "",
          state: newAddress.state || "",
          city: newAddress.city || "",
          flatNo: newAddress.flatNo || "",
          roadName: newAddress.roadName || "",
          landmark: newAddress.landmark || "",
          homeAddress: fullHomeAddress,
          address: fullHomeAddress,
          latitude: newAddress.latitude,
          longitude: newAddress.longitude,
        })
      );
    } catch (err) {
      console.error("Error saving address storage:", err);
    }
  };

  const onChangeField = (key, value) => {
    const updated = { ...address, [key]: value };
    setAddress(updated);
    saveAddressToStorage(updated);

    if (key === "pincode" && value.length === 6 && /^\d{6}$/.test(value)) {
      fetchAddressByPincode(value);
    }
  };

  const fetchPlacePredictions = async (text) => {
    if (!text || text.trim().length < 2) {
      setPredictions([]);
      setShowPredictions(false);
      return;
    }

    setIsSearchingPlaces(true);
    try {
      const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
        text
      )}&key=${GOOGLE_MAPS_KEY}&components=country:IN`;
      const res = await axios.get(url);

      if (res?.data?.status === "OK" && Array.isArray(res?.data?.predictions)) {
        setPredictions(res.data.predictions);
        setShowPredictions(true);
      } else {
        setPredictions([]);
        setShowPredictions(false);
      }
    } catch (err) {
      console.error("Error fetching place predictions:", err);
      setPredictions([]);
      setShowPredictions(false);
    } finally {
      setIsSearchingPlaces(false);
    }
  };

  const handleSelectPrediction = async (prediction) => {
    setShowPredictions(false);
    setPredictions([]);
    const placeDescription = prediction.description || "";
    const placeId = prediction.place_id;

    setAddress((prev) => {
      const updated = {
        ...prev,
        homeAddress: placeDescription,
      };
      saveAddressToStorage(updated);
      return updated;
    });

    if (!placeId) return;

    try {
      const detailUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&key=${GOOGLE_MAPS_KEY}`;
      const res = await axios.get(detailUrl);

      if (res?.data?.status === "OK" && res?.data?.result) {
        const result = res.data.result;
        const formattedAddr = result.formatted_address || placeDescription;
        const coords = result.geometry?.location || {};

        const { postalCode, city, state } = parseAddressComponents(
          result.address_components || []
        );

        let finalPincode = postalCode || address.pincode;
        if (!finalPincode && formattedAddr) {
          const match = formattedAddr.match(/\b\d{6}\b/);
          if (match) finalPincode = match[0];
        }

        setAddress((prev) => {
          const updated = {
            ...prev,
            homeAddress: formattedAddr,
            pincode: finalPincode || prev.pincode,
            state: state || prev.state,
            city: city || prev.city,
            latitude: coords.lat || prev.latitude,
            longitude: coords.lng || prev.longitude,
          };
          saveAddressToStorage(updated);
          return updated;
        });
      }
    } catch (err) {
      console.error("Error fetching place details:", err);
    }
  };

  const parseAddressComponents = (components) => {
    const find = (types) => {
      const component = components.find((c) =>
        types.some((t) => c.types.includes(t))
      );
      return component?.long_name || component?.short_name || "";
    };

    const postalCodeComponent = components.find((c) =>
      c.types.includes("postal_code")
    );
    const postalCode =
      postalCodeComponent?.long_name || postalCodeComponent?.short_name || "";

    const city =
      find(["locality"]) ||
      find(["sublocality"]) ||
      find(["sublocality_level_1"]) ||
      find(["administrative_area_level_2"]) ||
      find(["administrative_area_level_3"]) ||
      "";

    const state = find(["administrative_area_level_1"]);

    return { postalCode, city, state };
  };

  const fetchAddressByPincode = async (pincodeVal) => {
    if (isFetchingPincode) return;
    setIsFetchingPincode(true);

    try {
      const googleUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${pincodeVal}&components=country:IN&key=${GOOGLE_MAPS_KEY}`;
      const googleRes = await axios.get(googleUrl);

      if (googleRes?.data?.status === "OK" && googleRes?.data?.results?.[0]) {
        const components = googleRes.data.results[0].address_components || [];
        const { state, city } = parseAddressComponents(components);

        if (state || city) {
          const updated = {
            ...address,
            pincode: pincodeVal,
            state: state || address.state,
            city: city || address.city,
          };
          setAddress(updated);
          saveAddressToStorage(updated);
          setIsFetchingPincode(false);
          return;
        }
      }

      const postalUrl = `https://api.postalpincode.in/pincode/${pincodeVal}`;
      const postalRes = await axios.get(postalUrl);

      if (postalRes?.data?.[0]?.Status === "Success" && postalRes.data[0].PostOffice?.[0]) {
        const postOffice = postalRes.data[0].PostOffice[0];
        const state = postOffice.State || "";
        const city = postOffice.District || postOffice.Block || postOffice.Circle || "";

        const updated = {
          ...address,
          pincode: pincodeVal,
          state: state || address.state,
          city: city || address.city,
        };
        setAddress(updated);
        saveAddressToStorage(updated);
      }
    } catch (err) {
      console.error("Error fetching pincode address:", err);
    } finally {
      setIsFetchingPincode(false);
    }
  };

  const reverseGeocode = async (coords) => {
    const { latitude, longitude } = coords || {};
    if (!latitude || !longitude) return null;

    // Primary: Google Geocoding API
    try {
      const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_MAPS_KEY}`;
      const response = await axios.get(url, { timeout: 8000 });

      if (response?.data?.status === "OK" && response?.data?.results?.[0]) {
        const result = response.data.results[0];
        const { postalCode, city, state } = parseAddressComponents(
          result.address_components || []
        );

        let finalPostalCode = postalCode;
        if (!finalPostalCode && result.formatted_address) {
          const pincodeMatch = result.formatted_address.match(/\b\d{6}\b/);
          if (pincodeMatch) {
            finalPostalCode = pincodeMatch[0];
          }
        }

        return {
          postalCode: finalPostalCode || "",
          city: city || "",
          state: state || "",
          formattedAddress: result.formatted_address || "",
          latitude,
          longitude,
        };
      }
    } catch (googleError) {
      console.warn("Google reverse geocoding failed, trying Nominatim fallback:", googleError);
    }

    // Fallback 1: OpenStreetMap Nominatim API (Free, high accuracy for India)
    try {
      const nomUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`;
      const nomRes = await axios.get(nomUrl, {
        headers: { "User-Agent": "MePayDoctor/1.0" },
        timeout: 8000,
      });

      if (nomRes?.data && nomRes?.data?.address) {
        const addr = nomRes.data.address;
        const postalCode = addr.postcode || "";
        const city =
          addr.city ||
          addr.town ||
          addr.suburb ||
          addr.district ||
          addr.county ||
          addr.state_district ||
          "";
        const state = addr.state || "";
        const formattedAddress = nomRes.data.display_name || "";

        let finalPostalCode = postalCode;
        if (!finalPostalCode && formattedAddress) {
          const match = formattedAddress.match(/\b\d{6}\b/);
          if (match) finalPostalCode = match[0];
        }

        return {
          postalCode: finalPostalCode || "",
          city: city || "",
          state: state || "",
          formattedAddress: formattedAddress || "",
          latitude,
          longitude,
        };
      }
    } catch (nomError) {
      console.warn("Nominatim reverse geocoding failed, trying BigDataCloud:", nomError);
    }

    // Fallback 2: BigDataCloud Reverse Geocoding API (Free)
    try {
      const bdcUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;
      const bdcRes = await axios.get(bdcUrl, { timeout: 8000 });

      if (bdcRes?.data) {
        const data = bdcRes.data;
        const city = data.locality || data.city || "";
        const state = data.principalSubdivision || "";
        const postalCode = data.postcode || "";

        return {
          postalCode: postalCode || "",
          city: city || "",
          state: state || "",
          formattedAddress: [city, state].filter(Boolean).join(", "),
          latitude,
          longitude,
        };
      }
    } catch (bdcError) {
      console.warn("BigDataCloud reverse geocoding failed:", bdcError);
    }

    return null;
  };

  const requestLocationPermission = async () => {
    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn("Android location permission error:", err);
        return true;
      }
    }
    // On iOS, GetLocation automatically triggers system permission dialog
    return true;
  };

  const handleDetectLocation = async () => {
    if (isDetecting) return;

    const granted = await requestLocationPermission();
    if (!granted) return;

    setIsDetecting(true);

    try {
      let location;
      try {
        location = await GetLocation.getCurrentPosition({
          enableHighAccuracy: true,
          timeout: 15000,
        });
      } catch (locErr) {
        console.warn("High accuracy location failed, retrying with low accuracy:", locErr);
        try {
          location = await GetLocation.getCurrentPosition({
            enableHighAccuracy: false,
            timeout: 15000,
          });
        } catch (lowAccErr) {
          console.warn("Low accuracy location also failed:", lowAccErr);
          if (locErr?.code === "UNAUTHORIZED" || lowAccErr?.code === "UNAUTHORIZED") {
            Alert.alert(
              "Permission Required",
              "Please allow location access in your device Settings to detect your address."
            );
          } else {
            Alert.alert(
              "Location Error",
              "Unable to detect location. Please check that GPS is enabled on your device."
            );
          }
          return;
        }
      }

      if (!location?.latitude || !location?.longitude) {
        Alert.alert("Location Error", "Unable to retrieve GPS location coordinates.");
        return;
      }

      const data = await reverseGeocode({
        latitude: location.latitude,
        longitude: location.longitude,
      });

      if (data) {
        let detectedState = data.state || "";
        let detectedCity = data.city || "";
        let detectedPincode = data.postalCode || "";

        if (detectedPincode && (!detectedState || !detectedCity)) {
          try {
            const postalUrl = `https://api.postalpincode.in/pincode/${detectedPincode}`;
            const postalRes = await axios.get(postalUrl);
            if (postalRes?.data?.[0]?.Status === "Success" && postalRes.data[0].PostOffice?.[0]) {
              const postOffice = postalRes.data[0].PostOffice[0];
              if (!detectedState) detectedState = postOffice.State || "";
              if (!detectedCity) detectedCity = postOffice.District || postOffice.Block || "";
            }
          } catch (e) {}
        }

        const updated = {
          pincode: detectedPincode || address.pincode,
          homeAddress: data.formattedAddress || address.homeAddress,
          state: detectedState || address.state,
          city: detectedCity || address.city,
          latitude: location.latitude,
          longitude: location.longitude,
        };

        setAddress((prev) => ({ ...prev, ...updated }));
        saveAddressToStorage(updated);
        Alert.alert("Success", "Location detected and address auto-filled!");
      } else {
        // Fallback: Save GPS coordinates into state without throwing error
        const updated = {
          latitude: location.latitude,
          longitude: location.longitude,
        };
        setAddress((prev) => ({ ...prev, ...updated }));
        saveAddressToStorage({ ...address, ...updated });
        Alert.alert("Location Captured", "GPS location coordinates captured successfully!");
      }
    } catch (error) {
      console.error("Location error:", error);
      Alert.alert("Location Error", "Unable to get location. Please check GPS settings.");
    } finally {
      setIsDetecting(false);
    }
  };

  const handleLocationOnMap = () => {
    const lat = address?.latitude;
    const lng = address?.longitude;
    const addressText =
      [
        address?.homeAddress,
        address?.flatNo,
        address?.roadName,
        address?.landmark,
        address?.city,
        address?.state,
        address?.pincode,
      ]
        .filter(Boolean)
        .join(", ") || address?.homeAddress || address?.pincode || "";

    let url = "";
    if (lat && lng && Number(lat) !== 0 && Number(lng) !== 0) {
      url =
        Platform.OS === "ios"
          ? `https://maps.apple.com/?ll=${lat},${lng}&q=${encodeURIComponent(addressText || "Location")}`
          : `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    } else if (addressText && addressText.trim().length > 0) {
      url =
        Platform.OS === "ios"
          ? `https://maps.apple.com/?q=${encodeURIComponent(addressText)}`
          : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}`;
    } else {
      url =
        Platform.OS === "ios"
          ? `https://maps.apple.com/`
          : `https://www.google.com/maps`;
    }

    Linking.openURL(url).catch((err) =>
      console.log("Error opening map URL:", err)
    );
  };

  return (
    <ScreenWrapper statusBarColor={isLight ? appColors?.white : "black"}>
      <View style={[styles.container, { backgroundColor: isLight ? appColors?.white : appColors?.black }]}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <TouchableOpacity
              onPress={() => navigation?.goBack()}
              style={styles.backButtonInline}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Image
                source={imagePath.back}
                style={[
                  styles.backIcon,
                  { tintColor: isLight ? "#111827" : appColors?.white },
                ]}
              />
            </TouchableOpacity>
            <Text style={[styles.title, { color: textColor }]}>
              {t("translation.personalAddress") || "Personal Address"}
            </Text>
          </View>
        </View>

        {/* Form fields scroll view */}
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Row 1: Pincode */}
          <View style={[styles.inputRowContainer, { borderBottomWidth: FIELD_UNDERLINE_WIDTH, borderBottomColor: getFieldUnderlineColor(colorScheme) }]}>
            <View style={styles.iconWrapper}>
              <PincodeIcon color={iconColor} />
            </View>
            <TextInput
              inputAccessoryViewID="appKeyboardToolbar"
              style={[styles.textInput, { color: textColor }]}
              placeholder="Pincode"
              placeholderTextColor={placeholderColor}
              value={address.pincode}
              onChangeText={(val) => onChangeField("pincode", val)}
              keyboardType="number-pad"
            />
            {isFetchingPincode && (
              <ActivityIndicator size="small" color="#0080FF" style={{ marginLeft: 6 }} />
            )}
          </View>

          {/* Row 2: Action Row (Detect location & location on Map) */}
          <View style={styles.actionRowContainer}>
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.detectLocationRow}
              onPress={handleDetectLocation}
              disabled={isDetecting}
            >
              <DetectLocationScopeIcon color="#0080FF" />
              {isDetecting ? (
                <View style={{ flexDirection: "row", alignItems: "center", marginLeft: 6 }}>
                  <ActivityIndicator size="small" color="#0080FF" />
                  <Text style={styles.detectLocationText}>Detecting...</Text>
                </View>
              ) : (
                <Text style={styles.detectLocationText}>Detect location</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.locationOnMapBtn}
              onPress={handleLocationOnMap}
            >
              <NavigationArrowIcon color="#FFFFFF" />
              <Text style={styles.locationOnMapText}>location on Map</Text>
            </TouchableOpacity>
          </View>

          {/* Row 3: Home Address */}
          <View style={[styles.inputRowContainer, { borderBottomWidth: FIELD_UNDERLINE_WIDTH, borderBottomColor: getFieldUnderlineColor(colorScheme) }]}>
            <View style={styles.iconWrapper}>
              <HomeAddressIcon color={iconColor} />
            </View>
            <TextInput
              inputAccessoryViewID="appKeyboardToolbar"
              style={[styles.textInput, { color: textColor }]}
              placeholder="Home Address"
              placeholderTextColor={placeholderColor}
              value={address.homeAddress}
              onChangeText={(val) => {
                onChangeField("homeAddress", val);
                fetchPlacePredictions(val);
              }}
              onFocus={() => {
                if (predictions.length > 0) setShowPredictions(true);
              }}
            />
            {isSearchingPlaces && (
              <ActivityIndicator size="small" color="#0080FF" style={{ marginLeft: 6 }} />
            )}
          </View>

          {/* Google Places Autocomplete Dropdown List */}
          {showPredictions && predictions.length > 0 && (
            <View
              style={[
                styles.predictionsContainer,
                {
                  backgroundColor: isLight ? "#FFFFFF" : "#2C2C2C",
                  borderColor: isLight ? "#E5E7EB" : "#3A3A3A",
                },
              ]}
            >
              {predictions.map((item) => (
                <TouchableOpacity
                  key={item.place_id}
                  style={[
                    styles.predictionItem,
                    { borderBottomColor: isLight ? "#F3F4F6" : "#3A3A3A" },
                  ]}
                  onPress={() => handleSelectPrediction(item)}
                >
                  <DetectLocationScopeIcon color="#0080FF" />
                  <View style={{ marginLeft: 10, flex: 1 }}>
                    <Text style={[styles.mainText, { color: textColor }]}>
                      {item.structured_formatting?.main_text || item.description}
                    </Text>
                    {item.structured_formatting?.secondary_text ? (
                      <Text style={[styles.secondaryText, { color: placeholderColor }]}>
                        {item.structured_formatting.secondary_text}
                      </Text>
                    ) : null}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Row 4: Flat/ House No. */}
          <View style={[styles.inputRowContainer, { borderBottomWidth: FIELD_UNDERLINE_WIDTH, borderBottomColor: getFieldUnderlineColor(colorScheme) }]}>
            <View style={styles.iconWrapper}>
              <FlatNoIcon color={iconColor} />
            </View>
            <TextInput
              inputAccessoryViewID="appKeyboardToolbar"
              style={[styles.textInput, { color: textColor }]}
              placeholder="Flat/ House No."
              placeholderTextColor={placeholderColor}
              value={address.flatNo}
              onChangeText={(val) => onChangeField("flatNo", val)}
            />
          </View>

          {/* Row 5: Road/area/colony name */}
          <View style={[styles.inputRowContainer, { borderBottomWidth: FIELD_UNDERLINE_WIDTH, borderBottomColor: getFieldUnderlineColor(colorScheme) }]}>
            <View style={styles.iconWrapper}>
              <RoadIcon color={iconColor} />
            </View>
            <TextInput
              inputAccessoryViewID="appKeyboardToolbar"
              style={[styles.textInput, { color: textColor }]}
              placeholder="Road/area/colony name"
              placeholderTextColor={placeholderColor}
              value={address.roadName}
              onChangeText={(val) => onChangeField("roadName", val)}
            />
          </View>

          {/* Row 6: Near by Landmark */}
          <View style={[styles.inputRowContainer, { borderBottomWidth: FIELD_UNDERLINE_WIDTH, borderBottomColor: getFieldUnderlineColor(colorScheme) }]}>
            <View style={styles.iconWrapper}>
              <LandmarkIcon color={iconColor} />
            </View>
            <TextInput
              inputAccessoryViewID="appKeyboardToolbar"
              style={[styles.textInput, { color: textColor }]}
              placeholder="Near by Landmark"
              placeholderTextColor={placeholderColor}
              value={address.landmark}
              onChangeText={(val) => onChangeField("landmark", val)}
            />
          </View>

          {/* Dashed Horizontal Line Divider */}
          <DashedLine color={isLight ? "#111827" : "#6B7280"} />

          {/* Row 7: State */}
          <View style={[styles.inputRowContainer, { borderBottomWidth: FIELD_UNDERLINE_WIDTH, borderBottomColor: getFieldUnderlineColor(colorScheme) }]}>
            <View style={styles.iconWrapper}>
              <StateIcon color={iconColor} />
            </View>
            <TextInput
              inputAccessoryViewID="appKeyboardToolbar"
              style={[styles.textInput, { color: textColor }]}
              placeholder="State"
              placeholderTextColor={placeholderColor}
              value={address.state}
              onChangeText={(val) => onChangeField("state", val)}
            />
          </View>

          {/* Row 8: City */}
          <View style={[styles.inputRowContainer, { borderBottomWidth: FIELD_UNDERLINE_WIDTH, borderBottomColor: getFieldUnderlineColor(colorScheme) }]}>
            <View style={styles.iconWrapper}>
              <CityIcon color={iconColor} />
            </View>
            <TextInput
              inputAccessoryViewID="appKeyboardToolbar"
              style={[styles.textInput, { color: textColor }]}
              placeholder="City"
              placeholderTextColor={placeholderColor}
              value={address.city}
              onChangeText={(val) => onChangeField("city", val)}
            />
          </View>
        </ScrollView>
        <KeyboardToolbar />
      </View>
    </ScreenWrapper>
  );
};

export default WriteAddress;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  backButtonInline: {
    marginRight: 10,
    marginTop: 6,
  },
  backButton: {
    marginBottom: 16,
    alignSelf: "flex-start",
  },
  backIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  title: {
    fontSize: textScale(30),
    fontWeight: "700",
    lineHeight: 38,
    letterSpacing: -0.5,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 10,
  },
  inputRowContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    paddingVertical: 14,
    marginTop: 14,
  },
  iconWrapper: {
    width: 32,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  textInput: {
    flex: 1,
    fontSize: textScale(16),
    fontWeight: "500",
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  actionRowContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 22,
    marginBottom: 12,
  },
  detectLocationRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  detectLocationText: {
    color: "#0080FF",
    fontSize: textScale(15),
    fontWeight: "500",
    textDecorationLine: "underline",
    marginLeft: 8,
  },
  locationOnMapBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0080FF",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 4,
  },
  locationOnMapText: {
    color: "#FFFFFF",
    fontSize: textScale(14),
    fontWeight: "600",
    marginLeft: 8,
  },
  blueAccentDivider: {
    height: 4,
    backgroundColor: "#0080FF",
    marginTop: 28,
    marginBottom: 14,
    borderRadius: 2,
  },
  predictionsContainer: {
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 6,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  predictionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
  },
  mainText: {
    fontSize: textScale(15),
    fontWeight: "600",
  },
  secondaryText: {
    fontSize: textScale(13),
    marginTop: 2,
  },
});

