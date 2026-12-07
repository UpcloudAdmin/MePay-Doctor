import {
  Alert,
  Linking,
  Modal,
  Platform,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Polyline, Path, Circle, Line } from "react-native-svg";
import React, { useEffect, useState, useRef } from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import KeyboardToolbar from "../../../components/KeyboardToolbar";
import { appColors } from "../../../utils/appColors";
import CommonHeader from "../../../components/CommonHeader";
import CommonInputBox from "../../../components/CommonInputBox";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import * as ImagePicker from "react-native-image-picker";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { getTimeBasedHeaderColor } from "../../../utils/timeColorHelper";
import { textScale } from "../../../utils/responsiveStyle";
import { useDispatch, useSelector } from "react-redux";
import { getClinicProfileHit, SubmitClinicProfileHit, updateContactHit } from "../../../features/clinic/clinicSlice";
import { getStateCityHit, getClinicServicesHit, getClinicIssuesHit } from "../../../features/lookup/lookupSlice";
import { Dropdown } from "react-native-element-dropdown";
import { useIsFocused, useRoute } from "@react-navigation/native";
import { AppStorage } from "../../../utils/mmkvStorage";
import { BlurView } from "@react-native-community/blur";
import RightButton from "../../../components/RightButton/RightButton";
import CustomMessage from "../../../utils/CustomMessage";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { FIELD_UNDERLINE_WIDTH, getFieldUnderlineColor } from "../../../utils/fieldUnderline";
const ClinicProfile = ({ navigation }) => {
  const { colorScheme, headerColor, clinicServices, setClinicServices, clinicIssues, setClinicIssues } = useAppCommonDataProvider();
  const effectiveHeaderColor = headerColor || getTimeBasedHeaderColor();
  const dispatch = useDispatch();
  const { t } = useLocalization();
  const focused = useIsFocused();
  const route = useRoute();
  const [backgroundColor, setBackgroundColor] = useState(effectiveHeaderColor); // Dynamic header background color
  const [clinic, setClinic] = useState(0);
  const [clinicId, setClinicId] = useState(null);
  const [isFocus, setIsFocus] = useState(false);
  const [clinicTypeValue, setClinicTypeValue] = useState("");
  const [clinicTypeModalVisible, setClinicTypeModalVisible] = useState(false);
  const [isNonPractising, setIsNonPractising] = useState(false);
  const googlePlacesRef = useRef(null);
  const [altContacts, setAltContacts] = useState([""]);
  // Same phone rules as Personal Profile: primary number format + no repeated numbers
  const [primaryContactError, setPrimaryContactError] = useState("");
  const [altContactErrors, setAltContactErrors] = useState([]);
  // Green tick: the API says the clinic's primary number is verified.
  // Holds that verified number (10 digits) so editing to another number hides the tick.
  const [verifiedPrimaryNumber, setVerifiedPrimaryNumber] = useState("");
  const [stdCode, setStdCode] = useState("");
  const [landline, setLandline] = useState("");
  const [showLandline, setShowLandline] = useState(false);
  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState(false);

  const [clinicData, setClinicData] = useState({
    name: "",
    address: "",
    contact: "",
    altContact: "",
    services: [],
    issues: [],
    fee: "",
    avgpt: "",
    lat: "",
    lng: "",
  });
  const [selectedDays, setSelectedDays] = useState([]);

  const isClinicInitialized = useRef({});

  useEffect(() => {
    dispatch(getClinicProfileHit());
    dispatch(getStateCityHit());
    dispatch(getClinicServicesHit());
    dispatch(getClinicIssuesHit());
  }, [dispatch]);

  useEffect(() => {
    if (clinicServices !== null && Array.isArray(clinicServices)) {
      setIsSubmittedSuccess(false);
      setClinicData((prev) => ({ ...prev, services: clinicServices }));
    }
  }, [clinicServices]);

  useEffect(() => {
    if (clinicIssues !== null && Array.isArray(clinicIssues)) {
      setIsSubmittedSuccess(false);
      setClinicData((prev) => ({ ...prev, issues: clinicIssues }));
    }
  }, [clinicIssues]);

  const clinicProfileState = useSelector((itm) => itm?.clinic?.clinicProfile || itm?.getClinicProfile);

  const getProfileArray = (stateObj) => {
    if (!stateObj) return [];
    if (Array.isArray(stateObj)) return stateObj;
    if (Array.isArray(stateObj?.data)) return stateObj.data;
    if (Array.isArray(stateObj?.clinicProfile)) return stateObj.clinicProfile;
    if (Array.isArray(stateObj?.data?.data)) return stateObj.data.data;
    if (typeof stateObj === "object" && stateObj !== null && (stateObj.clinicName || stateObj.name || stateObj.id || stateObj._id)) {
      return [stateObj];
    }
    return [];
  };

  const profileArray = getProfileArray(clinicProfileState);

  useEffect(() => {
    if (isClinicInitialized.current[clinic]) return;

    console.log("🌐 Clinic Profile Screen Received profileArray:", JSON.stringify(profileArray, null, 2));
    if (profileArray.length > 0 && clinic < profileArray.length) {
      const selectedClinicData = profileArray[clinic];
      if (selectedClinicData) {
        // Keep { _id, name } when the server sent an id, so Submit can send the id back
        const keepIdAndName = (item, name) => {
          const idVal = item?._id || item?.id;
          return isObjectId(idVal) ? { _id: String(idVal), name } : name;
        };

        const extractServiceNames = (arr) => {
          if (!Array.isArray(arr)) return [];
          return arr
            .map((item) => {
              if (typeof item !== "object" || item === null) return String(item ?? "");
              const name = item?.name || item?.dropdownName || item?.dropdownValue || item?.clinicServices || item?.service || item?.label || "";
              return name ? keepIdAndName(item, name) : "";
            })
            .filter(Boolean);
        };

        const extractIssueNames = (arr) => {
          if (!Array.isArray(arr)) return [];
          return arr
            .map((item) => {
              if (typeof item !== "object" || item === null) return String(item ?? "");
              const name = item?.name || item?.dropdownName || item?.dropdownValue || item?.clinicIssue || item?.issue || item?.label || "";
              return name ? keepIdAndName(item, name) : "";
            })
            .filter(Boolean);
        };

        const rawServices = selectedClinicData?.clinicServicesDetails || selectedClinicData?.clinicServices || selectedClinicData?.services || [];
        const rawIssues = selectedClinicData?.clinicIssueDetails || selectedClinicData?.clinicIssue || selectedClinicData?.issues || [];

        const parsedServices = extractServiceNames(rawServices);
        const parsedIssues = extractIssueNames(rawIssues);

        const mobArray = selectedClinicData?.clinicContact?.mobile || (selectedClinicData?.contact ? [selectedClinicData.contact] : []);
        const primaryMob = mobArray?.[0] ? formatMobileNumber(String(mobArray[0])) : "";
        const primaryDigits = String(primaryMob).replace(/\D/g, "").slice(-10);
        setVerifiedPrimaryNumber(
          primaryDigits && isClinicMobileVerified(selectedClinicData, primaryDigits) ? primaryDigits : ""
        );

        const normalizeClinicType = (val) => {
          if (!val) return "Visiting";
          const lower = String(val).trim().toLowerCase();
          if (lower === "owned") return "Owned";
          if (lower === "on rent" || lower === "onrent" || lower === "rent") return "On Rent";
          if (lower === "visiting") return "Visiting";
          return String(val).charAt(0).toUpperCase() + String(val).slice(1);
        };

        const extractAddressString = (dataObj) => {
          if (!dataObj) return "";
          if (typeof dataObj?.clinicAddress === "string" && dataObj.clinicAddress.trim().length > 0) return dataObj.clinicAddress;
          if (typeof dataObj?.address === "string" && dataObj.address.trim().length > 0) return dataObj.address;
          if (typeof dataObj?.clinicAddress === "object" && dataObj?.clinicAddress !== null) {
            return (
              dataObj.clinicAddress.homeAddress ||
              dataObj.clinicAddress.fullAddress ||
              dataObj.clinicAddress.address ||
              ""
            );
          }
          if (typeof dataObj?.address === "object" && dataObj?.address !== null) {
            return (
              dataObj.address.homeAddress ||
              dataObj.address.fullAddress ||
              dataObj.address.address ||
              ""
            );
          }
          return "";
        };

        const loadedAddress = extractAddressString(selectedClinicData);
        setClinicTypeValue(normalizeClinicType(selectedClinicData?.clinicType || selectedClinicData?.type));
        setClinicData((prev) => ({
          name: selectedClinicData?.clinicName || selectedClinicData?.name || "",
          address: loadedAddress,
          contact: primaryMob,
          altContact: mobArray?.[1] ? formatMobileNumber(String(mobArray[1])) : "",
          services: (Array.isArray(clinicServices) && clinicServices.length > 0) ? clinicServices : parsedServices,
          issues: (Array.isArray(clinicIssues) && clinicIssues.length > 0) ? clinicIssues : parsedIssues,
          fee: selectedClinicData?.consultationFee != null ? String(selectedClinicData.consultationFee) : (selectedClinicData?.fee != null ? String(selectedClinicData.fee) : ""),
          avgpt: selectedClinicData?.averagePatientsPerDay != null ? String(selectedClinicData.averagePatientsPerDay) : "",
          lat: selectedClinicData?.coordinates?.latitude || "",
          lng: selectedClinicData?.coordinates?.longitude || "",
        }));

        if (googlePlacesRef.current) {
          googlePlacesRef.current.setAddressText(loadedAddress);
        }

        let holidaysStr = "";
        if (Array.isArray(selectedClinicData?.holidays)) {
          holidaysStr = selectedClinicData.holidays.join(",");
        } else if (typeof selectedClinicData?.holidays === "string") {
          holidaysStr = selectedClinicData.holidays;
        }
        setSelectedDays(holidaysStr);

        setClinicId(selectedClinicData?.clinicId || selectedClinicData?._id || selectedClinicData?.id || selectedClinicData?.clinic_id || null);
        setIsNonPractising(Boolean(selectedClinicData?.isNonPractising || selectedClinicData?.nonPracticing));

        if (Array.isArray(mobArray) && mobArray.length > 1) {
          const secondaryMobiles = mobArray.slice(1).map((num) => formatMobileNumber(String(num)));
          setAltContacts(secondaryMobiles);
        } else {
          setAltContacts([""]);
        }
        setPrimaryContactError("");
        setAltContactErrors([]);

        const rawLandlineArr = selectedClinicData?.clinicContact?.landline;
        let rawLandlineStr = "";
        if (Array.isArray(rawLandlineArr) && rawLandlineArr.length > 0) {
          rawLandlineStr = String(rawLandlineArr[0]);
        } else if (typeof selectedClinicData?.landline === "string") {
          rawLandlineStr = selectedClinicData.landline;
        }

        if (rawLandlineStr) {
          const parts = rawLandlineStr.split(/[- ]/);
          if (parts.length > 1) {
            setStdCode(parts[0]);
            setLandline(parts.slice(1).join(""));
          } else {
            setStdCode("");
            setLandline(parts[0] || "");
          }
          setShowLandline(true);
        } else {
          setStdCode("");
          setLandline("");
          setShowLandline(false);
        }
        isClinicInitialized.current[clinic] = true;
        const hasAllReq = Boolean(
          selectedClinicData?.clinicName &&
          loadedAddress &&
          primaryMob &&
          parsedServices.length > 0 &&
          parsedIssues.length > 0 &&
          (selectedClinicData?.consultationFee != null || selectedClinicData?.fee != null) &&
          holidaysStr &&
          selectedClinicData?.averagePatientsPerDay != null
        );
        setIsSubmittedSuccess(hasAllReq);
      }
    } else if (!clinicProfileState?.isLoading && (profileArray.length === 0 || clinic >= profileArray.length)) {
      // Reset form for fresh/empty clinic tab (e.g. Clinic 2)
      setClinicTypeValue("");
      setClinicData({
        name: "",
        address: "",
        contact: "",
        altContact: "",
        services: [],
        issues: [],
        fee: "",
        avgpt: "",
        lat: "",
        lng: "",
      });
      setSelectedDays("");
      setClinicId(null);
      setIsNonPractising(false);
      setAltContacts([""]);
      setPrimaryContactError("");
      setAltContactErrors([]);
      setVerifiedPrimaryNumber("");
      setStdCode("");
      setLandline("");
      setShowLandline(false);
      if (googlePlacesRef.current) {
        googlePlacesRef.current.setAddressText("");
      }
      isClinicInitialized.current[clinic] = true;
    }
  }, [clinic, profileArray, clinicProfileState?.isLoading]);

  const data = [
    { label: "Visiting", value: "Visiting" },
    { label: "Owned", value: "Owned" },
    { label: "On Rent", value: "On Rent" },
  ];

  const handleSwitchClinic = (targetIndex) => {
    if (clinic === targetIndex) return;

    const targetName = targetIndex === 0 ? "Clinic 1" : "Clinic 2";

    Alert.alert(
      "Switch Clinic",
      `Are you sure you want to switch to ${targetName}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Yes",
          onPress: () => {
            if (setClinicServices) setClinicServices(null);
            if (setClinicIssues) setClinicIssues(null);
            delete isClinicInitialized.current[targetIndex];
            setClinic(targetIndex);
            setClinicId(
              profileArray?.[targetIndex]?.id ||
              profileArray?.[targetIndex]?._id ||
              null
            );
          },
        },
      ],
      { cancelable: true }
    );
  };

  const formatMobileNumber = (value) => {
    if (!value || typeof value !== "string") return "";
    let trimmed = value.trim();
    if (!trimmed) return "";

    if (trimmed.startsWith("+")) {
      trimmed = trimmed.replace(/^\+9?1?\s*/, "");
    }

    let rawDigits = trimmed.replace(/\D/g, "");
    if (!rawDigits) return "";

    if (rawDigits.startsWith("0")) {
      rawDigits = rawDigits.substring(1);
    }

    if (rawDigits.startsWith("91") && rawDigits.length > 10) {
      rawDigits = rawDigits.substring(2);
    }

    const userDigits = rawDigits.substring(0, 10);
    if (!userDigits) return "";
    return `+91 ${userDigits}`;
  };

  const handleFeeChange = (inputText) => {
    if (!inputText || inputText.trim() === "") return "";
    const digits = inputText.replace(/[^0-9]/g, "");
    return digits;
  };

  const formatFeeDisplay = (feeVal) => {
    if (feeVal == null || feeVal === undefined) return "";
    const str = String(feeVal).trim();
    if (!str) return "";
    const digits = str.replace(/[^0-9]/g, "");
    if (!digits) return "";
    return `₹ ${digits}`;
  };

  const lookupServicesRaw = useSelector((itm) => itm?.lookup?.clinicServices?.data);
  const lookupIssuesRaw = useSelector((itm) => itm?.lookup?.clinicIssues?.data);

  const getEntryName = (entry) =>
    typeof entry === "object" && entry !== null
      ? (entry?.name || entry?.dropdownName || entry?.dropdownValue || entry?.clinicServices ||
         entry?.clinicIssue || entry?.service || entry?.issue || entry?.label || entry?.value || "")
      : String(entry ?? "");

  /**
   * Turns a selected service / issue (object, id or name) into a Mongo ObjectId.
   * Returns null when no id can be found: the server only accepts ids, and
   * sending a name is what caused "Cast to [ObjectId] failed".
   */
  const resolveToObjectId = (item, lookupList) => {
    if (!item) return null;
    if (typeof item === "object") {
      const idVal = item?._id || item?.id;
      if (isObjectId(idVal)) return String(idVal);
    } else if (isObjectId(item)) {
      return String(item);
    }
    const strVal = getEntryName(item).trim().toLowerCase();
    if (!strVal) return null;

    const matched = toList(lookupList).find(
      (entry) => getEntryName(entry).trim().toLowerCase() === strVal
    );
    const matchId = matched?._id || matched?.id;
    return isObjectId(matchId) ? String(matchId) : null;
  };

  // 10-digit Indian mobile, or "" if the value isn't a full number
  const toTenDigit = (num) => {
    let d = String(num ?? "").replace(/\D/g, "");
    if (d.startsWith("91") && d.length === 12) d = d.substring(2);
    return d.length === 10 ? d : "";
  };

  const DUPLICATE_PRIMARY_MSG = "This number is already the clinic contact number";
  const DUPLICATE_CONTACT_MSG = "This number is already added";
  const getContactDuplicateError = (list, index, primaryNumber) => {
    const current = toTenDigit(list?.[index]);
    if (!current) return "";
    if (current === toTenDigit(primaryNumber)) return DUPLICATE_PRIMARY_MSG;
    const repeated = (list || []).some((v, i) => i < index && toTenDigit(v) === current);
    return repeated ? DUPLICATE_CONTACT_MSG : "";
  };
  const getAllContactDuplicateErrors = (list, primaryNumber) =>
    (list || []).map((_, i) => getContactDuplicateError(list, i, primaryNumber));

  const getPrimaryContactError = (value) => {
    const digits = String(value || "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
    if (!digits) return "";
    if (digits.length !== 10) return "Invalid format. Use +91 followed by 10 digits";
    if (!/^[6-9]\d{9}$/.test(digits)) return "Please enter a valid Indian mobile number";
    return "";
  };

  // Same as Personal Profile: an empty / half-typed row goes right away,
  // a full number asks first (it's removed from the server on Submit).
  // Mobile digits as the API takes them (no +91)
  const toApiMobile = (val) => {
    let digits = String(val ?? "").replace(/\D/g, "");
    if (digits.length > 10 && digits.startsWith("91")) digits = digits.substring(2);
    return digits.substring(0, 10);
  };

  const getCurrentClinicId = () => {
    const obj = profileArray?.[clinic];
    return obj?.clinicId || obj?._id || obj?.id || obj?.clinic_id || clinicId || null;
  };

  const [isDeletingContact, setIsDeletingContact] = useState(false);

  // Same as Personal Profile: an empty row goes right away; a typed number asks
  // first and is removed on the server at once through update-contact.
  const deleteAltContact = (index) => {
    if (isDeletingContact) return;
    const current = (altContacts && altContacts.length > 0) ? altContacts : [""];
    if (index < 0 || index >= current.length) return;
    const removed = current[index];
    const remaining = current.filter((_, i) => i !== index);
    const nextList = remaining.length > 0 ? remaining : [""];

    const applyLocal = () => {
      setAltContacts(nextList);
      setAltContactErrors(getAllContactDuplicateErrors(nextList, clinicData?.contact));
    };

    const targetClinicId = getCurrentClinicId();
    if (!toApiMobile(removed) || !targetClinicId) {
      // Nothing saved on the server for this row (or clinic not created yet)
      markModified();
      applyLocal();
      return;
    }

    Alert.alert(
      t("translation.deleteContact") || "Delete contact",
      `${t("translation.deleteContactConfirm") || "Remove this number?"}\n${removed}`,
      [
        { text: t("translation.cancel") || "Cancel", style: "cancel" },
        {
          text: t("translation.delete") || "Delete",
          style: "destructive",
          onPress: () => {
            const primary = toApiMobile(clinicData?.contact);
            const values = [
              ...(primary ? [primary] : []),
              ...remaining.map(toApiMobile).filter((n) => n && n !== primary),
            ];
            setIsDeletingContact(true);
            dispatch(updateContactHit({
              type: "clinicMobile",
              clinicId: targetClinicId,
              values: [...new Set(values)],
              silent: true,
            }))
              .unwrap()
              .then(() => {
                applyLocal();
                CustomMessage("Contact number deleted", "success", "Deleted");
              })
              .catch((err) => {
                Alert.alert(t("translation.error") || "Error", String(err || "Failed to delete contact"));
              })
              .finally(() => setIsDeletingContact(false));
          },
        },
      ]
    );
  };

  const deleteLandline = () => {
    if (isDeletingContact) return;
    const targetClinicId = getCurrentClinicId();
    const savedLandline = profileArray?.[clinic]?.clinicContact?.landline;
    const hasSaved = Array.isArray(savedLandline) ? savedLandline.some(Boolean) : Boolean(savedLandline);
    if (!targetClinicId || !hasSaved) {
      markModified();
      setStdCode("");
      setLandline("");
      return;
    }
    Alert.alert(
      t("translation.deleteContact") || "Delete contact",
      `${t("translation.deleteContactConfirm") || "Remove this number?"}\n${stdCode ? stdCode + " - " : ""}${landline}`,
      [
        { text: t("translation.cancel") || "Cancel", style: "cancel" },
        {
          text: t("translation.delete") || "Delete",
          style: "destructive",
          onPress: () => {
            setIsDeletingContact(true);
            dispatch(updateContactHit({
              type: "clinicLandline",
              clinicId: targetClinicId,
              values: [],
              silent: true,
            }))
              .unwrap()
              .then(() => {
                setStdCode("");
                setLandline("");
                CustomMessage("Landline number deleted", "success", "Deleted");
              })
              .catch((err) => {
                Alert.alert(t("translation.error") || "Error", String(err || "Failed to delete landline"));
              })
              .finally(() => setIsDeletingContact(false));
          },
        },
      ]
    );
  };

  const handleClinicProfile = async () => {
    const targetClinicObj = profileArray?.[clinic];

    // Block submit on a bad primary number or repeated numbers
    const primaryErr = getPrimaryContactError(clinicData?.contact);
    const dupErrors = getAllContactDuplicateErrors(altContacts, clinicData?.contact);
    setPrimaryContactError(primaryErr);
    setAltContactErrors(dupErrors);
    if (primaryErr || dupErrors.some(Boolean)) {
      Alert.alert(
        t("translation.error") || "Error",
        primaryErr || dupErrors.find(Boolean)
      );
      return;
    }

    const cleanMobileDigits = (val) => {
      if (!val) return "";
      let digits = String(val).replace(/\D/g, "");
      if (digits.length > 10 && digits.startsWith("91")) {
        digits = digits.substring(2);
      }
      return digits.substring(0, 10);
    };

    const primaryClean = cleanMobileDigits(clinicData?.contact);
    const cleanedAltMobiles = altContacts
      .map((val) => cleanMobileDigits(val))
      .filter((digits) => digits.length > 0);

    const allMobiles = [
      ...(primaryClean ? [primaryClean] : []),
      ...cleanedAltMobiles,
    ];

    // Lists of all services / issues (with ids). Fetch them now if they never loaded.
    let servicesList = toList(lookupServicesRaw);
    let issuesList = toList(lookupIssuesRaw);
    try {
      if (servicesList.length === 0) servicesList = toList(await dispatch(getClinicServicesHit()).unwrap());
      if (issuesList.length === 0) issuesList = toList(await dispatch(getClinicIssuesHit()).unwrap());
    } catch (e) {
      console.log("Could not load services / issues list:", e);
    }

    const selectedServices = Array.isArray(clinicData?.services) ? clinicData.services : [];
    const selectedIssues = Array.isArray(clinicData?.issues) ? clinicData.issues : [];
    const resolvedServices = selectedServices.map((s) => resolveToObjectId(s, servicesList));
    const resolvedIssues = selectedIssues.map((i) => resolveToObjectId(i, issuesList));

    // Any item without an id: tell the user instead of sending a name the server rejects
    const unmatched = [
      ...selectedServices.filter((_, idx) => !resolvedServices[idx]),
      ...selectedIssues.filter((_, idx) => !resolvedIssues[idx]),
    ].map(getEntryName).filter(Boolean);
    if (unmatched.length > 0) {
      Alert.alert(
        t("translation.error") || "Error",
        `Please select these again from the list:\n\n${unmatched.join("\n")}`
      );
      return;
    }

    let holidaysArray = [];
    if (Array.isArray(selectedDays)) {
      holidaysArray = selectedDays.map((d) => String(d).trim().toLowerCase()).filter(Boolean);
    } else if (typeof selectedDays === "string" && selectedDays.trim().length > 0) {
      holidaysArray = selectedDays.split(",").map((d) => d.trim().toLowerCase()).filter(Boolean);
    }

    const parsedAvgPt = parseInt(String(clinicData?.avgpt || "").replace(/\D/g, ""), 10);
    const averagePatientsPerDay = isNaN(parsedAvgPt) ? 0 : parsedAvgPt;

    const parsedFee = parseFloat(String(clinicData?.fee || "").replace(/[^0-9.]/g, ""));
    const consultationFee = isNaN(parsedFee) ? 0 : parsedFee;

    const targetClinicId =
      targetClinicObj?.clinicId ||
      targetClinicObj?._id ||
      targetClinicObj?.id ||
      targetClinicObj?.clinic_id ||
      clinicId;

    const latitude = parseFloat(clinicData?.lat) || parseFloat(targetClinicObj?.coordinates?.latitude) || 0;
    const longitude = parseFloat(clinicData?.lng) || parseFloat(targetClinicObj?.coordinates?.longitude) || 0;

    // Empty STD + landline means the landline was removed: send [] (falling back to the
    // saved landline here is why a deleted landline kept coming back)
    const landlineEntry = (stdCode || landline)
      ? [`${stdCode ? stdCode.trim() + "-" : ""}${landline.trim()}`]
      : [];

    const payload = {
      ...(targetClinicObj || {}),
      ...(targetClinicId ? { clinicId: targetClinicId, _id: targetClinicId, id: targetClinicId } : {}),
      clinicType: String(clinicTypeValue || "").toLowerCase(),
      clinicName: clinicData?.name || "",
      address: clinicData?.address || "",
      clinicAddress: clinicData?.address || "",
      coordinates: {
        latitude: latitude,
        longitude: longitude,
      },
      clinicContact: {
        mobile: allMobiles,
        landline: landlineEntry,
      },
      landline: landlineEntry[0] || "",
      contact: allMobiles[0] || "",
      mobileNumber: allMobiles[0] || "",
      clinicServices: resolvedServices,
      clinicIssue: resolvedIssues,
      consultationFee: consultationFee,
      fee: consultationFee,
      holidays: holidaysArray,
      averagePatientsPerDay: averagePatientsPerDay,
      isNonPractising: isNonPractising,
      nonPracticing: isNonPractising,
    };

    console.log("🌐 Submit Clinic Profile Payload (Pure Dynamic):", payload);

    if (targetClinicId) {
      // Background contact sync: silent, so only the Submit result shows an alert
      // (these used to pop their own "success" alerts too)
      dispatch(updateContactHit({
        type: "clinicMobile",
        clinicId: targetClinicId,
        values: allMobiles || [],
        silent: true,
      }));

      const cleanLandlines = (stdCode || landline)
        ? [`${stdCode ? stdCode.trim() : ""}${landline.trim()}`.replace(/\D/g, "")]
        : [];

      dispatch(updateContactHit({
        type: "clinicLandline",
        clinicId: targetClinicId,
        values: cleanLandlines,
        silent: true,
      }));
    }

    dispatch(SubmitClinicProfileHit(payload)).then((result) => {
      // Failed submit already showed its error; keep the form editable
      if (result?.meta?.requestStatus !== "fulfilled") return;
      if (setClinicServices) setClinicServices(null);
      if (setClinicIssues) setClinicIssues(null);
      delete isClinicInitialized.current[clinic];
      dispatch(getClinicProfileHit({ showGlobalLoader: false }));
      setIsSubmittedSuccess(true);
    });
  };

  const markModified = () => {
    setIsSubmittedSuccess(false);
  };

  useEffect(() => {
    const syncAddressFromStorage = async () => {
      try {
        const address = (await AppStorage.getAddress()) || (await AppStorage.getKey("address"));
        if (address) {
          const addressParse = typeof address === "string" ? JSON.parse(address) : address;
          if (addressParse) {
            const mainAddr = addressParse?.homeAddress || addressParse?.address || "";
            const city = addressParse?.city || "";
            const state = addressParse?.state || "";
            const pincode = addressParse?.zipCode || addressParse?.pincode || "";

            const parts = [mainAddr];
            if (city && !mainAddr.includes(city)) parts.push(city);
            if (state && !mainAddr.includes(state)) parts.push(state);
            if (pincode && !mainAddr.includes(pincode)) parts.push(pincode);

            const formattedAddr = parts.filter(Boolean).join(", ");

            if (formattedAddr && formattedAddr !== clinicData.address) {
              markModified();
              setClinicData((prev) => ({
                ...prev,
                address: formattedAddr,
                lat: addressParse?.latitude || prev.lat,
                lng: addressParse?.longitude || prev.lng,
              }));
            }
          }
        }
      } catch (err) {
        console.log("Error syncing address from AppStorage in ClinicProfile:", err);
      }
    };

    if (focused) {
      syncAddressFromStorage();
    }
  }, [focused]);

  const updateSelectedDays = (days) => {
    markModified();
    if (Array.isArray(days)) {
      setSelectedDays(days.join(","));
    } else {
      setSelectedDays(days || "");
    }
  };

  const openGoogleMaps = () => {
    const addressText = clinicData?.address;
    const lat = clinicData?.lat;
    const lng = clinicData?.lng;

    let url = "";
    if (lat && lng && Number(lat) !== 0 && Number(lng) !== 0) {
      url =
        Platform.OS === "ios"
          ? `https://maps.apple.com/?ll=${lat},${lng}&q=${encodeURIComponent(addressText || "Clinic Location")}`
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

  const isAllClinicFieldsFilled = () => {
    const isValidStr = (str) =>
      Boolean(str && String(str).trim().length > 0 && !String(str).toLowerCase().includes("select"));

    const isValidArrOrStr = (val) => {
      if (Array.isArray(val)) return val.length > 0;
      return isValidStr(val);
    };

    const hasType = isValidStr(clinicTypeValue);
    const hasName = isValidStr(clinicData?.name);
    const hasAddress = isValidStr(clinicData?.address);
    const hasContact = isValidStr(clinicData?.contact);
    const hasServices = isValidArrOrStr(clinicData?.services);
    const hasIssues = isValidArrOrStr(clinicData?.issues);
    const hasFee = Boolean(clinicData?.fee != null && String(clinicData.fee).trim().length > 0);
    const hasHolidays = isValidStr(selectedDays);
    const hasAvgpt = isValidStr(clinicData?.avgpt);

    return (
      hasType &&
      hasName &&
      hasAddress &&
      hasContact &&
      hasServices &&
      hasIssues &&
      hasFee &&
      hasHolidays &&
      hasAvgpt
    );
  };

  const getClinicProgress = () => {
    const fields = [
      Boolean(clinicTypeValue && String(clinicTypeValue).trim().length > 0),
      Boolean(clinicData?.name && String(clinicData.name).trim().length > 0),
      Boolean(clinicData?.address && String(clinicData.address).trim().length > 0),
      Boolean(clinicData?.contact && String(clinicData.contact).trim().length > 0),
      Boolean(Array.isArray(clinicData?.services) && clinicData.services.length > 0),
      Boolean(Array.isArray(clinicData?.issues) && clinicData.issues.length > 0),
      Boolean(selectedDays && selectedDays.toString().trim().length > 0),
      Boolean(clinicData?.avgpt && String(clinicData.avgpt).trim().length > 0),
    ];

    const filledCount = fields.filter(Boolean).length;
    return Math.round((filledCount / fields.length) * 100);
  };

  return (
    <ScreenWrapper statusBarColor={effectiveHeaderColor}>
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        bounces={true}
        enableOnAndroid={true}
        keyboardShouldPersistTaps="handled"
        resetScrollToPreviousPosition={false}
        enableResetScrollToPreviousPosition={false}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 160 }}
        style={{
          flex: 1,
          backgroundColor:
            colorScheme === "light" ? appColors?.white : appColors?.black,
        }}
      >
        {/* Top overscroll bounce background container matching header color */}
        <View
          style={{
            position: "absolute",
            top: -1000,
            left: 0,
            right: 0,
            height: 1000,
            backgroundColor: effectiveHeaderColor,
          }}
        />
        <View style={{ backgroundColor: effectiveHeaderColor }}>
          <CommonHeader
            navigation={navigation}
            text={t("translation.Clinic Profile") || "Clinic Profile"}
            showProgress={true}
            progressValue={getClinicProgress()}
            onBackPress={() => {
              if (navigation?.canGoBack()) {
                navigation.goBack();
              } else {
                navigation?.navigate("TabNavigator", { screen: "Profile" });
              }
            }}
          />
        </View>

        <View
          style={{
            paddingHorizontal: "20%",
            paddingTop: 15,
            paddingBottom: 10,
            flexDirection: "row",
            justifyContent: "space-around",
            alignItems: "center",
            backgroundColor:
              colorScheme === "light" ? appColors?.white : appColors?.black,
          }}
        >
          <TouchableOpacity
            onPress={() => handleSwitchClinic(0)}
            style={
              clinic === 0
                ? colorScheme === "light"
                  ? {
                    paddingVertical: 6,
                    paddingHorizontal: 16,
                    backgroundColor: "#3787FF",
                    borderRadius: 10,
                    alignItems: "center",
                    justifyContent: "center",
                  }
                  : {
                    paddingVertical: 6,
                    paddingHorizontal: 16,
                    backgroundColor: "#212121",
                    borderWidth: 1,
                    borderColor: "#FFFFFF",
                    borderRadius: 10,
                    alignItems: "center",
                    justifyContent: "center",
                  }
                : {
                  paddingVertical: 6,
                  paddingHorizontal: 16,
                  backgroundColor: "transparent",
                  alignItems: "center",
                  justifyContent: "center",
                }
            }
          >
            <Text
              style={{
                fontSize: textScale(16),
                fontWeight: "600",
                color:
                  clinic === 0
                    ? "#FFFFFF"
                    : colorScheme === "light"
                      ? "#000000"
                      : "#FFFFFF",
              }}
            >
              Clinic 1
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleSwitchClinic(1)}
            style={
              clinic === 1
                ? colorScheme === "light"
                  ? {
                    paddingVertical: 6,
                    paddingHorizontal: 16,
                    backgroundColor: "#3787FF",
                    borderRadius: 10,
                    alignItems: "center",
                    justifyContent: "center",
                  }
                  : {
                    paddingVertical: 6,
                    paddingHorizontal: 16,
                    backgroundColor: "#212121",
                    borderWidth: 1,
                    borderColor: "#FFFFFF",
                    borderRadius: 10,
                    alignItems: "center",
                    justifyContent: "center",
                  }
                : {
                  paddingVertical: 6,
                  paddingHorizontal: 16,
                  backgroundColor: "transparent",
                  alignItems: "center",
                  justifyContent: "center",
                }
            }
          >
            <Text
              style={{
                fontSize: textScale(16),
                fontWeight: "600",
                color:
                  clinic === 1
                    ? "#FFFFFF"
                    : colorScheme === "light"
                      ? "#000000"
                      : "#FFFFFF",
              }}
            >
              Clinic 2
            </Text>
          </TouchableOpacity>
        </View>

        <View
          style={{
            paddingHorizontal: 30,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              width: "100%",
              justifyContent: "space-between",
              alignItems: "center",
              paddingHorizontal: 20,
              paddingVertical: 10,
              borderWidth: 1,
              borderColor: "#F5A623",
              borderRadius: 10,
              marginTop: 10,
            }}
          >
            <Text
              style={{
                fontSize: textScale(16),
                fontWeight: "600",
                color: colorScheme === "light" ? "black" : "#9E9E9E",
              }}
            >
              Non - Practising
            </Text>
            <Switch
              trackColor={{ false: "#D1D1D6", true: "#3787FF" }}
              thumbColor="#FFF"
              value={isNonPractising}
              onValueChange={(val) => setIsNonPractising(val)}
            />
          </View>
        </View>

        <View style={{ flex: 1, paddingHorizontal: 30, marginTop: 20 }}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setClinicTypeModalVisible(true)}
            style={{ marginBottom: 18, marginTop: 10 }}
          >
            <Text
              style={{
                color: colorScheme === "light" ? "#94A3B8" : "#A0A0A0",
                fontSize: textScale(12),
                fontWeight: "500",
                marginBottom: 2,
              }}
            >
              Clinic Type*
            </Text>
            <View
              style={{
                borderBottomWidth: FIELD_UNDERLINE_WIDTH,
                borderBottomColor:
                  getFieldUnderlineColor(colorScheme),
                paddingBottom: 4,
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                minHeight: 32,
              }}
            >
              <Text
                style={{
                  color:
                    colorScheme === "light"
                      ? "#0F172A"
                      : "#FFFFFF",
                  fontSize: textScale(16),
                  fontWeight: "600",
                }}
              >
                {clinicTypeValue || data[0]?.value || "Select Clinic Type"}
              </Text>
              <Svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke={colorScheme === "light" ? "#111827" : "#FFFFFF"}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <Polyline points="6 9 12 15 18 9" />
              </Svg>
            </View>
          </TouchableOpacity>

          {/* Clinic Type Selection Popup Modal */}
          <Modal
            animationType="fade"
            transparent={true}
            visible={clinicTypeModalVisible}
            onRequestClose={() => setClinicTypeModalVisible(false)}
          >
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "rgba(0, 0, 0, 0.5)",
                justifyContent: "center",
                alignItems: "center",
                padding: 20,
              }}
              activeOpacity={1}
              onPress={() => setClinicTypeModalVisible(false)}
            >
              <TouchableOpacity
                activeOpacity={1}
                style={{
                  width: "90%",
                  backgroundColor:
                    colorScheme === "light" ? "#FFFFFF" : "#2C2C2C",
                  borderRadius: 14,
                  padding: 20,
                  elevation: 5,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.2,
                  shadowRadius: 8,
                }}
                onPress={(e) => e.stopPropagation()}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingBottom: 12,
                    borderBottomWidth: 1,
                    borderBottomColor:
                      colorScheme === "light" ? "#E2E8F0" : "#3A3A3A",
                    marginBottom: 8,
                  }}
                >
                  <Text
                    style={{
                      fontSize: textScale(18),
                      fontWeight: "700",
                      color:
                        colorScheme === "light" ? "#0F172A" : "#FFFFFF",
                    }}
                  >
                    Select Clinic Type
                  </Text>
                  <TouchableOpacity
                    onPress={() => setClinicTypeModalVisible(false)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text
                      style={{
                        fontSize: 20,
                        fontWeight: "600",
                        color:
                          colorScheme === "light" ? "#64748B" : "#A0A0A0",
                      }}
                    >
                      ✕
                    </Text>
                  </TouchableOpacity>
                </View>

                {data.map((item) => {
                  const isSelected =
                    (clinicTypeValue || data[0]?.value) === item.value;
                  return (
                    <TouchableOpacity
                      key={item.value}
                      activeOpacity={0.7}
                      onPress={() => {
                        markModified();
                        setClinicTypeValue(item.value);
                        setClinicTypeModalVisible(false);
                      }}
                      style={{
                        paddingVertical: 14,
                        paddingHorizontal: 8,
                        borderBottomWidth: 1,
                        borderBottomColor:
                          colorScheme === "light" ? "#F1F5F9" : "#3A3A3A",
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: textScale(16),
                          fontWeight: isSelected ? "700" : "400",
                          color: isSelected
                            ? "#0A84FF"
                            : colorScheme === "light"
                              ? "#0F172A"
                              : "#FFFFFF",
                        }}
                      >
                        {item.label}
                      </Text>
                      {isSelected && (
                        <Text
                          style={{
                            color: "#0A84FF",
                            fontSize: 18,
                            fontWeight: "bold",
                          }}
                        >
                          ✓
                        </Text>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </TouchableOpacity>
            </TouchableOpacity>
          </Modal>

          <CommonInputBox
            label={"Clinic Name*"}
            onChangeText={(e) => {
              markModified();
              setClinicData((prev) => ({ ...prev, name: e }));
            }}
            value={clinicData.name}
          />

          <View style={{ width: '100%', marginTop: 10, marginBottom: 10 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
              <Text style={{ color: colorScheme === "light" ? "#94A3B8" : "#A0A0A0", fontSize: textScale(12), fontWeight: "500" }}>
                Clinic Address*
              </Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={openGoogleMaps}
                style={{ flexDirection: "row", alignItems: "center", paddingVertical: 2, paddingHorizontal: 6 }}
              >
                <Svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EA4335" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 4 }}>
                  <Path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <Circle cx="12" cy="10" r="3" fill="#EA4335" />
                </Svg>
                <Text style={{ color: "#EA4335", fontSize: textScale(13), fontWeight: "600" }}>
                  Google Map
                </Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => navigation.navigate("WriteAddress", { address: { homeAddress: clinicData?.address || "" } })}
              style={{
                width: '100%',
                borderBottomWidth: FIELD_UNDERLINE_WIDTH,
                borderBottomColor: getFieldUnderlineColor(colorScheme),
                paddingBottom: 6,
                paddingTop: 2,
                minHeight: 36,
                justifyContent: 'center',
              }}
            >
              <Text
                style={{
                  fontSize: textScale(16),
                  fontWeight: "600",
                  paddingLeft: 3,
                  color: clinicData?.address
                    ? (colorScheme === 'light' ? '#0F172A' : '#FFFFFF')
                    : (colorScheme === 'light' ? '#9CA3AF' : '#888888'),
                }}
                numberOfLines={3}
              >
                {clinicData?.address || "Search Clinic Address"}
              </Text>
            </TouchableOpacity>
          </View>
            {/* Clinic Contact Number Section (Matching PersonalProfile exact font size, font weight & layout) */}
            <View style={{ marginBottom: 18, marginTop: 10 }}>
              <Text
                style={{
                  fontSize: textScale(12),
                  fontWeight: "500",
                  color: colorScheme === "light" ? "#94A3B8" : "#A0A0A0",
                  marginBottom: 2,
                }}
              >
                Clinic contact number*
              </Text>

              {/* Primary Contact Number (Full Width) */}
              <View
                style={{
                  borderBottomWidth: FIELD_UNDERLINE_WIDTH,
                  borderBottomColor: getFieldUnderlineColor(colorScheme),
                  paddingBottom: 4,
                  marginTop: 4,
                  minHeight: 36,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <TextInput
                  inputAccessoryViewID="appKeyboardToolbar"
                  style={{
                    fontSize: textScale(16),
                    color: colorScheme === "light" ? "#0F172A" : "#FFFFFF",
                    fontWeight: "600",
                    paddingLeft: 3,
                    paddingVertical: 0,
                    margin: 0,
                    includeFontPadding: false,
                    flex: 1,
                  }}
                  value={clinicData?.contact || ""}
                  onChangeText={(e) => {
                    markModified();
                    const formatted = formatMobileNumber(e);
                    setClinicData((prev) => ({ ...prev, contact: formatted }));
                    setPrimaryContactError(getPrimaryContactError(formatted));
                    setAltContactErrors(getAllContactDuplicateErrors(altContacts, formatted));
                  }}
                  placeholder="Clinic Mobile Number"
                  placeholderTextColor="#9E9E9E"
                  keyboardType="phone-pad"
                  maxLength={15}
                  returnKeyType="done"
                />
                {/* Same green tick as the verified email on Personal Profile */}
                {Boolean(verifiedPrimaryNumber) &&
                  String(clinicData?.contact || "").replace(/\D/g, "").slice(-10) === verifiedPrimaryNumber && (
                  <View
                    accessibilityLabel="Clinic number verified"
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 12,
                      backgroundColor: "#22C55E",
                      alignItems: "center",
                      justifyContent: "center",
                      marginLeft: 8,
                    }}
                  >
                    <Svg width={14} height={14} viewBox="0 0 24 24">
                      <Path
                        d="M5 12.5l4.5 4.5L19 7.5"
                        stroke="#FFF"
                        strokeWidth={3}
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </Svg>
                  </View>
                )}
              </View>
              {primaryContactError ? (
                <Text style={{ color: "#FF3B30", fontSize: textScale(12), marginTop: 4 }}>
                  {primaryContactError}
                </Text>
              ) : null}

              {/* Dynamic Alternate Mobile Contacts (Matching PersonalProfile exact font size, weight & 65% width) */}
              {(() => {
                const contacts = (altContacts && altContacts.length > 0) ? altContacts : [""];

                return contacts.map((contactValue, index) => {
                  const isLastRow = index === contacts.length - 1;
                  const canAddMore = contacts.length < 3;

                  return (
                    <React.Fragment key={index}>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        marginTop: index === 0 ? 16 : 14,
                      }}
                    >
                      {isLastRow && canAddMore ? (
                        <TouchableOpacity
                          activeOpacity={0.7}
                          onPress={() => {
                            let list = [...contacts];
                            if (list.length >= 3) return;
                            if (!toTenDigit(list[list.length - 1])) {
                              Alert.alert(
                                "Add contact",
                                "Please enter a valid number before adding another contact."
                              );
                              return;
                            }
                            const dupErrors = getAllContactDuplicateErrors(list, clinicData?.contact);
                            if (dupErrors.some(Boolean)) {
                              setAltContactErrors(dupErrors);
                              return;
                            }
                            markModified();
                            list.push("");
                            setAltContacts(list);
                          }}
                          style={{
                            marginRight: 16,
                            padding: 4,
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 24,
                              fontWeight: "bold",
                              color: colorScheme === "light" ? "#000000" : "#FFFFFF",
                              includeFontPadding: false,
                              lineHeight: 26,
                            }}
                          >
                            +
                          </Text>
                        </TouchableOpacity>
                      ) : (
                        <View style={{ width: 32 }} />
                      )}

                      <View
                        style={{
                          width: "65%",
                          borderBottomWidth: FIELD_UNDERLINE_WIDTH,
                          borderBottomColor: getFieldUnderlineColor(colorScheme),
                          paddingBottom: 4,
                          minHeight: 36,
                          justifyContent: "center",
                        }}
                      >
                        <TextInput
                          inputAccessoryViewID="appKeyboardToolbar"
                          style={{
                            fontSize: textScale(16),
                            color: colorScheme === "light" ? "#0F172A" : "#FFFFFF",
                            fontWeight: "600",
                            paddingLeft: 3,
                            paddingVertical: 0,
                            margin: 0,
                            includeFontPadding: false,
                          }}
                          value={contactValue || ""}
                          onChangeText={(value) => {
                            markModified();
                            const formatted = formatMobileNumber(value);
                            let list = [...contacts];
                            list[index] = formatted;
                            setAltContacts(list);
                            setAltContactErrors(getAllContactDuplicateErrors(list, clinicData?.contact));
                          }}
                          placeholder={index === 0 ? "+91 Contact Number" : `+91 Contact ${index + 1}`}
                          placeholderTextColor="#9E9E9E"
                          returnKeyType="done"
                          keyboardType="phone-pad"
                          maxLength={15}
                        />
                      </View>

                      {index > 0 || (contactValue && String(contactValue).trim()) ? (
                        <TouchableOpacity
                          activeOpacity={0.7}
                          hitSlop={8}
                          onPress={() => deleteAltContact(index)}
                          style={{
                            marginLeft: 10,
                            padding: 4,
                          }}
                        >
                          <Svg
                            width={20}
                            height={20}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#FF3B30"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <Path d="M3 6h18" />
                            <Path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            <Line x1="10" y1="11" x2="10" y2="17" />
                            <Line x1="14" y1="11" x2="14" y2="17" />
                          </Svg>
                        </TouchableOpacity>
                      ) : (
                        <View style={{ width: 32 }} />
                      )}
                    </View>
                    {altContactErrors?.[index] ? (
                      <Text
                        style={{
                          color: "#FF3B30",
                          fontSize: textScale(12),
                          marginTop: 4,
                          width: "65%",
                          alignSelf: "flex-end",
                          marginRight: 32,
                        }}
                      >
                        {altContactErrors[index]}
                      </Text>
                    ) : null}
                    </React.Fragment>
                  );
                });
              })()}

              {/* Landline Section: STD — Landline (Matching PersonalProfile exact font size, weight & 65% width) */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  marginTop: 14,
                }}
              >
                <View
                  style={{
                    width: "65%",
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  {/* STD Code */}
                  <View
                    style={{
                      width: 60,
                      borderBottomWidth: FIELD_UNDERLINE_WIDTH,
                      borderBottomColor: getFieldUnderlineColor(colorScheme),
                      paddingBottom: 4,
                      minHeight: 36,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <TextInput
                      inputAccessoryViewID="appKeyboardToolbar"
                      style={{
                        fontSize: textScale(16),
                        color: colorScheme === "light" ? "#0F172A" : "#FFFFFF",
                        fontWeight: "600",
                        textAlign: "center",
                        width: "100%",
                        paddingVertical: 0,
                        margin: 0,
                        includeFontPadding: false,
                      }}
                      value={stdCode}
                      onChangeText={(val) => {
                        markModified();
                        const clean = val.replace(/\D/g, "").substring(0, 5);
                        setStdCode(clean);
                      }}
                      placeholder="STD"
                      placeholderTextColor="#9E9E9E"
                      keyboardType="number-pad"
                      maxLength={5}
                      returnKeyType="done"
                    />
                  </View>

                  {/* Dash separator */}
                  <Text
                    style={{
                      fontSize: textScale(18),
                      fontWeight: "400",
                      color: colorScheme === "light" ? "#64748B" : "#A0A0A0",
                      marginHorizontal: 8,
                      includeFontPadding: false,
                    }}
                  >
                    —
                  </Text>

                  {/* Landline number input */}
                  <View
                    style={{
                      flex: 1,
                      borderBottomWidth: FIELD_UNDERLINE_WIDTH,
                      borderBottomColor: getFieldUnderlineColor(colorScheme),
                      paddingBottom: 4,
                      minHeight: 36,
                      justifyContent: "center",
                    }}
                  >
                    <TextInput
                      inputAccessoryViewID="appKeyboardToolbar"
                      style={{
                        fontSize: textScale(16),
                        color: colorScheme === "light" ? "#0F172A" : "#FFFFFF",
                        fontWeight: "600",
                        textAlign: "left",
                        paddingLeft: 3,
                        width: "100%",
                        paddingVertical: 0,
                        margin: 0,
                        includeFontPadding: false,
                      }}
                      value={landline}
                      onChangeText={(val) => {
                        markModified();
                        const clean = val.replace(/\D/g, "").substring(0, 8);
                        setLandline(clean);
                      }}
                      placeholder="Landline"
                      placeholderTextColor="#9E9E9E"
                      keyboardType="number-pad"
                      maxLength={8}
                      returnKeyType="done"
                    />
                  </View>
                </View>

                {/* Delete Trash Icon Button for Landline */}
                {(Boolean(stdCode) || Boolean(landline)) ? (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    disabled={isDeletingContact}
                    hitSlop={8}
                    onPress={deleteLandline}
                    style={{
                      marginLeft: 10,
                      padding: 4,
                    }}
                  >
                    <Svg
                      width={20}
                      height={20}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#FF3B30"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <Path d="M3 6h18" />
                      <Path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      <Line x1="10" y1="11" x2="10" y2="17" />
                      <Line x1="14" y1="11" x2="14" y2="17" />
                    </Svg>
                  </TouchableOpacity>
                ) : (
                  <View style={{ width: 32 }} />
                )}
              </View>
            </View>
          <CommonInputBox
            label={"Clinic Services*"}
            onPress={() => {
              const currentServices = Array.isArray(clinicServices) ? clinicServices : (clinicData?.services || []);
              if (setClinicServices) {
                setClinicServices(currentServices);
              }
              navigation?.navigate("ClinicService");
            }}
            value={getList(clinicData?.services)}
          />
          <CommonInputBox
            label={"Clinic Issues*"}
            onPress={() => {
              const currentIssues = Array.isArray(clinicIssues) ? clinicIssues : (clinicData?.issues || []);
              if (setClinicIssues) {
                setClinicIssues(currentIssues);
              }
              navigation?.navigate("ClinicIssue");
            }}
            value={getIssuesList(clinicData?.issues)}
          />
          <CommonInputBox
            label={"Consultation Fees*"}
            placeholder="e.g. ₹ 300"
            keyboardType="number-pad"
            onChangeText={(e) => {
              markModified();
              const updatedFee = handleFeeChange(e);
              setClinicData((prev) => ({ ...prev, fee: updatedFee }));
            }}
            value={formatFeeDisplay(clinicData?.fee)}
          />
          <CommonInputBox
            label={"Holidays*"}
            onPress={() => {
              navigation?.navigate("HolidaySelector", {
                goBack: updateSelectedDays,
                selectedDaysss: selectedDays,
                clinic: clinic,
              });
            }}
            value={selectedDays?.toString()}
          />
          <CommonInputBox
            label={"Average pt. per day*"}
            keyboardType="number-pad"
            onChangeText={(e) => {
              markModified();
              setClinicData((prev) => ({ ...prev, avgpt: e }));
            }}
            value={clinicData.avgpt}
          />

        </View>
      </KeyboardAwareScrollView>

      {!isSubmittedSuccess && (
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
              blurType={colorScheme === "dark" || colorScheme === "justDark" ? "dark" : "light"}
              blurAmount={8}
              reducedTransparencyFallbackColor="transparent"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
              }}
            />
          ) : (
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor:
                  colorScheme === "dark" || colorScheme === "justDark"
                    ? "rgba(15, 23, 42, 0.45)"
                    : "rgba(248, 250, 252, 0.45)",
              }}
            />
          )}

          <RightButton
            title="Submit"
            backgroundColor="#16A34A"
            onPress={() => {
              if (isAllClinicFieldsFilled()) {
                handleClinicProfile();
              }
            }}
            disabled={!isAllClinicFieldsFilled()}
          />
        </View>
      )}
      <KeyboardToolbar />
    </ScreenWrapper>
  );
};

// 24-char hex Mongo ObjectId
const isObjectId = (val) => /^[0-9a-fA-F]{24}$/.test(String(val ?? ""));

// The dropdown API may return the array directly or wrapped in an object
const toList = (data) => {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    const inner = data.dropdownData || data.dropdownValues || data.data;
    if (Array.isArray(inner)) return inner;
    if (inner && typeof inner === "object") return toList(inner);
  }
  return [];
};

const getList = (array) => {
  if (!array) return "";
  if (typeof array === "string") return array;
  if (Array.isArray(array)) {
    if (array.length === 0) return "";
    const items = array
      .map((item) =>
        typeof item === "object"
          ? (item?.dropdownName || item?.dropdownValue || item?.clinicServices || item?.name || item?.service || item?.label || item?.value || "")
          : String(item)
      )
      .filter(Boolean);
    return items.join(" - ");
  }
  return String(array);
};

const getIssuesList = (array) => {
  if (!array) return "";
  if (typeof array === "string") return array;
  if (Array.isArray(array)) {
    if (array.length === 0) return "";
    const items = array
      .map((item) =>
        typeof item === "object"
          ? (item?.dropdownName || item?.dropdownValue || item?.clinicIssue || item?.name || item?.issue || item?.label || item?.value || "")
          : String(item)
      )
      .filter(Boolean);
    return items.join(" - ");
  }
  return String(array);
};
export default ClinicProfile;

const styles = StyleSheet.create({});

// True when the clinic data from the API marks this mobile (10 digits) as verified.
// Accepts a clinic-level flag or a per-number list, whichever the API sends.
const isClinicMobileVerified = (clinicObj, tenDigit) => {
  if (!clinicObj || !tenDigit) return false;
  const contact = clinicObj?.clinicContact || {};
  const flags = [
    contact?.isMobileVerified,
    contact?.mobileVerified,
    contact?.isVerified,
    contact?.verified?.mobile,
    contact?.verified === true ? true : undefined,
    clinicObj?.isMobileVerified,
    clinicObj?.mobileVerified,
    clinicObj?.isContactVerified,
    clinicObj?.contactVerified,
    clinicObj?.verified?.mobile,
  ];
  if (flags.some((v) => v === true || v === "true")) return true;

  // Per-number form, e.g. clinicContact.mobile: [{ number, isVerified }] or verifiedMobiles: ["98..."]
  const toDigits = (v) => String(v ?? "").replace(/\D/g, "").slice(-10);
  const entries = Array.isArray(contact?.mobile) ? contact.mobile : [];
  const entryVerified = entries.some(
    (m) =>
      m && typeof m === "object" &&
      toDigits(m?.number ?? m?.mobile ?? m?.value) === tenDigit &&
      (m?.isVerified === true || m?.verified === true)
  );
  if (entryVerified) return true;
  const verifiedList = contact?.verifiedMobiles || clinicObj?.verifiedMobiles;
  return Array.isArray(verifiedList) && verifiedList.some((n) => toDigits(n) === tenDigit);
};
