import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  Platform,
  Alert,
  ActivityIndicator,
  Dimensions,
  ScrollView,
} from "react-native";

import { Switch } from "react-native-paper";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import ScreenWrapper from "../../../components/ScreenWrapper";
import {
  checkForUpdates,
  subscribeToUpdate,
  triggerUpdateFlow,
} from "../../../utils/appUpdateHelper";
import { appColors } from "../../../utils/appColors";
import { imagePath } from "../../../utils/imagePath";
import DeviceInfo from "react-native-device-info";
import RBSheet from "react-native-raw-bottom-sheet";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import moment from "moment";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import SessionModal from "../WorkingHoura/SessionModal";
import DatePicker from "react-native-date-picker";
import { moderateScale, textScale } from "../../../utils/responsiveStyle";
import { useDispatch, useSelector } from "react-redux";
import { getMonthlyCalHit } from "../../../features/calendar/calendarSlice";
import { useIsFocused, useRoute } from "@react-navigation/native";
import { getProfileHit } from "../../../features/profile/profileSlice";
import { useYearData } from "../../external/hooks";
import { getHomeCountHit } from "../../../features/home/homeSlice";
import { AppStorage } from "../../../utils/mmkvStorage";
import ClinicWorking from "./ClinicWorking";
import {
  getClinicNameHit,
  clearError,
  clinicWorking,
} from "../../../features/clinic/clinicSlice";
import ChangeClinic from "./ChangeClinic";
import CalendarView from "./CalendarView";
import SlotItems from "./SlotItems";
import { getPostMethod } from "../../../utils/commonFunction";
import CustomMessage from "../../../utils/CustomMessage";
import CustomLoader from "../../../components/customLoader";

const CustomCalendar = ({ navigation }) => {
  // ─── 1. Navigation & Context Hooks ──────────────────────────
  const commonData = useAppCommonDataProvider() || {};
  const headerColor = commonData.headerColor;
  const dispatch = useDispatch();
  const focused = useIsFocused();
  const route = useRoute();
  const { MONTH, monthData } = useYearData();

  // ─── 2. State Hooks ─────────────────────────────────────────
  const [displayText, setDisplayText] = useState("");
  const [declareHoliday, setDeclareHoliday] = useState("");
  const [time, setTime] = useState("");
  const [date, setDate] = useState({
    date1: new Date(),
    date2: new Date(),
  });
  const [addIndex, setAddIndex] = useState("");
  const [addedSessionData, setAddedSessionData] = useState([]);
  const [switchValue, setSwitchValue] = useState(false);
  const [isEmergencyToday, setIsEmergencyToday] = useState(false);
  const [emergencyLoading, setEmergencyLoading] = useState(false);
  const [addSwitchButton, setAddSwitchButton] = useState(false);
  const [isHoliDay, setIsHoliDay] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  // Show the "Update Available" card when the store has a newer version.
  useEffect(() => subscribeToUpdate(setUpdateAvailable), []);
  useEffect(() => {
    if (focused) checkForUpdates();
  }, [focused]);
  const insets = useSafeAreaInsets();
  const { height: screenHeight, width: screenWidth } = Dimensions.get("window");
  const isCompactHeight = screenHeight <= 750;
  const isWideScreen = screenWidth >= 600;
  const [isViewVisible, setIsViewVisible] = useState(false);
  const backgroundColor = headerColor || appColors.brown;
  const [currentMonth_, setCurrentMonth_] = useState("");
  const [currentDate, setCurrentDate] = useState("");
  const [sessionStart, setSessionStart] = useState("");
  const [sessionEnd, setSessionEnd] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [visible, setVisible] = useState(false);
  const [workHours, setWorkHours] = useState({});
  const [sessionType, setSessionType] = useState("");
  const [isFullDay, setIsFullDay] = useState(false);
  const [clinicChangeItem, setClinicChangeItem] = useState("");
  const [isEditingSession, setIsEditingSession] = useState(false);
  const [openSessionStartPicker, setOpenSessionStartPicker] = useState(false);
  const [openSessionEndPicker, setOpenSessionEndPicker] = useState(false);
  const [sessionPickerDate, setSessionPickerDate] = useState({
    start: new Date(),
    end: new Date(new Date().getTime() + 30 * 60 * 1000),
  });
  const [apiLoading, setApiLoading] = useState(false);
  const [selIdx, setSelInx] = useState(-1);
  const [datePicker, setDatePicker] = useState(false);
  const [open, setOpen] = useState(false);
  const [openEndPicker, setOpenEndPicker] = useState(false);
  const [sessionData, setSessionData] = useState([]);

  // ─── 3. Ref Hooks ───────────────────────────────────────────
  const refData = useRef();
  const refDataCalender = useRef();
  const refDataEmergency = useRef();
  const refSession = useRef();
  const refAddSession = useRef();

  // ─── 4. Selector & Memo Hooks ───────────────────────────────
  const months = useMemo(() => route?.params?.item, [route]) ?? monthData;
  const homeCountData = useSelector((state) => state?.home?.count || state?.getHomeCount || {});
  const { data: homeData, isError, isLoading } = homeCountData || {};
  const getMonthlycalData = useSelector((state) => state?.calendar?.monthly || state?.getMonthlyCal || {});
  const profileState = useSelector((itm) => itm?.profile?.profile || itm?.getProfile || {});
  const getUserName = useSelector((state) => {
    const pData = state?.profile?.profile?.data || state?.getProfile?.data || [];
    const firstItem = Array.isArray(pData) ? pData[0] : pData;
    const firstName = firstItem?.name?.firstName || "";
    const lastName = firstItem?.name?.lastName || "";
    return `${firstName} ${lastName}`.trim();
  });
  const clinicDetails = useSelector((state) => state?.clinic?.clinicProfile || state?.ClinicDetails || {});
  const clinicNameState = useSelector((state) => state?.clinic?.clinicName || state?.GetclinicName || {});
  const {
    data: getClinicData,
    isError: getClinicError,
    isLoading: getClinicLoading,
    errorMessage: getClinicErrorMessage,
  } = clinicNameState || {};

  const formattedClinicData = useMemo(() => {
    if (!getClinicData) return [];
    if (Array.isArray(getClinicData)) {
      return getClinicData;
    }
    if (getClinicData.clinicData && Array.isArray(getClinicData.clinicData)) {
      return getClinicData.clinicData;
    }
    return [];
  }, [getClinicData]);

  const todayStr = useMemo(() => moment().format("YYYY-MM-DD"), []);

  const selectedDateStr = useMemo(() => {
    const yr = months?.year || new Date().getFullYear();
    const mo = months?.month || (new Date().getMonth() + 1);
    const dy = currentDate || new Date().getDate();
    return moment(`${yr}-${mo}-${dy}`, "YYYY-M-D").format("YYYY-MM-DD");
  }, [months?.year, months?.month, currentDate]);

  const isToday = useMemo(() => {
    return moment(selectedDateStr, "YYYY-MM-DD").isSame(moment(), "day");
  }, [selectedDateStr]);

  // Emergency is ONLY EVER active when today is selected and emergency is declared!
  const switchEmergency = useMemo(() => {
    return isToday && isEmergencyToday;
  }, [isToday, isEmergencyToday]);

  // ─── 5. Callback Hooks ──────────────────────────────────────
  const fetchData = useCallback(async () => {
    let clinicId = await AppStorage.getSelectedClinicId();
    const formattedMonth = `${months?.year}-${months?.month
      .toString()
      .padStart(2, "0")}`;
    dispatch(getMonthlyCalHit({ clinicId, month: formattedMonth }));
    dispatch(getHomeCountHit(clinicId));
  }, [dispatch, months?.year, months?.month]);

  const handleSwitchChange = useCallback(
    (status) => {
      setSwitchValue(status);

      if (isToday && isEmergencyToday) {
        if (!status) {
          handleToggleEmergency(false);
        } else {
          refDataEmergency?.current?.open();
        }
        return;
      }

      if (!status) return;

      if (isToday) {
        Alert.alert(
          "Declare Emergency",
          "Declaring an emergency will pause all bookings and mark leaves for the day. Stop Emergency will resume normal operations.",
          [
            {
              text: "No",
              style: "cancel",
              onPress: () => setSwitchValue(false),
            },
            {
              text: "Yes",
              onPress: () => {
                handleDeclareEmergency();
              },
            },
          ]
        );
        return;
      }

      if (declareHoliday === "Declare Working Day") {
        refAddSession?.current?.open();
      } else if (declareHoliday === "Declare Holiday") {
        refData?.current?.open();
      }
      setSwitchValue(false);
    },
    [isToday, isEmergencyToday, declareHoliday, handleDeclareEmergency, handleToggleEmergency]
  );

  // ─── 6. Effect Hooks ────────────────────────────────────────
  useEffect(() => {
    dispatch(getProfileHit());
  }, [focused, dispatch]);

  useEffect(() => {
    dispatch(getClinicNameHit());
  }, [dispatch]);

  useEffect(() => {
    if (focused) fetchData();
  }, [focused, fetchData]);

  useEffect(() => {
    const currentDateObject = new Date();
    const monthName = currentDateObject.toLocaleString("default", {
      month: "short",
    });
    setCurrentMonth_(monthName);
    const dayNum = currentDateObject.getDate();
    setCurrentDate(dayNum);
    setIsViewVisible(false);
  }, []);

  useEffect(() => {
    if (months?.month && months?.year) {
      const currentDateObject = new Date();
      const currentMonthIndex = currentDateObject.getMonth() + 1;
      const currentYear = currentDateObject.getFullYear();

      if (months.month === currentMonthIndex && months.year === currentYear) {
        setCurrentDate((prevDate) => prevDate || currentDateObject.getDate());
      } else {
        setCurrentDate(1);
      }
    }
  }, [months?.month, months?.year]);

  useEffect(() => {
    const updateDisplayText = () => {
      const currentHour = new Date().getHours();
      const currentMinutes = new Date().getMinutes();
      const currentTimeInMinutes = currentHour * 60 + currentMinutes;
      if (currentTimeInMinutes >= 20 * 60 + 30 && currentTimeInMinutes < 5) {
        setDisplayText(" It’s been Late ");
      } else if (
        currentTimeInMinutes >= 17 * 60 + 31 &&
        currentTimeInMinutes < 20 * 60 + 30
      ) {
        setDisplayText("Evening ");
      } else if (
        currentTimeInMinutes >= 12 * 60 &&
        currentTimeInMinutes < 17 * 60 + 30
      ) {
        setDisplayText("A very Good Afternoon to you ");
      } else if (
        currentTimeInMinutes >= 5 * 60 &&
        currentTimeInMinutes < 12 * 60
      ) {
        setDisplayText("A happy and a cheerful morning ");
      } else {
        setDisplayText("A happy and a cheerful morning");
      }
    };

    updateDisplayText();
    const interval = setInterval(() => {
      updateDisplayText();
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const setDefaultClinic = async () => {
      if (formattedClinicData && formattedClinicData.length > 0) {
        const defaultClinic = formattedClinicData.find(
          (clinic) => clinic.defaultClinic === true
        );
        if (defaultClinic) {
          const defaultIndex = formattedClinicData.findIndex(
            (clinic) => clinic.defaultClinic === true
          );
          setSelInx(defaultIndex);
          setClinicChangeItem(defaultClinic);
          try {
            await AppStorage.setSelectedClinicId(defaultClinic.id);
          } catch (error) {}
        } else {
          const firstClinic = formattedClinicData[0];
          setSelInx(0);
          setClinicChangeItem(firstClinic);
          try {
            await AppStorage.setSelectedClinicId(firstClinic.id);
          } catch (error) {}
        }
      }
    };

    setDefaultClinic();
  }, [formattedClinicData]);

  // ─── 7. Derived Values & Theme (After ALL Hooks) ───────────
  const colorScheme = commonData?.colorScheme || "light";
  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const isJustDark = colorScheme === "justDark";

  const theme = {
    background: isJustDark ? "#000000" : (isDark ? appColors.black : "#FFFFFF"),
    cardBackground: isJustDark ? "#121212" : (isDark ? "#2C2C2C" : "#FFFFFF"),
    text: isDark ? "#FFFFFF" : "#000000",
    textSecondary: isDark ? "#CCCCCC" : "#333333",
  };

  // ─── 6. Sync Emergency Status for Today ──────────────────
  useEffect(() => {
    let isCancelled = false;

    const checkEmergencyStatus = async () => {
      try {
        const clinicId =
          (await AppStorage.getSelectedClinicId()) ||
          clinicChangeItem?.id ||
          clinicChangeItem?._id;

        if (!clinicId) return;

        // 1. Check AppStorage
        const storedDate = await AppStorage.getKey(`EMERGENCY_${clinicId}`);
        if (storedDate === todayStr) {
          if (!isCancelled) setIsEmergencyToday(true);
          return;
        }

        // 2. Check getMonthlycalData for today
        if (getMonthlycalData?.data && Array.isArray(getMonthlycalData.data)) {
          const todayFormatted = moment(todayStr, "YYYY-MM-DD").format("MM/DD/YYYY");
          const todayItem = getMonthlycalData.data.find(
            (item) => moment(item?.date).format("MM/DD/YYYY") === todayFormatted
          );
          const isEm = !!(
            todayItem?.type === "Emergency" ||
            todayItem?.type === "EmergencyDeclared" ||
            todayItem?.dayType === "EmergencyDeclared" ||
            (typeof todayItem?.event === "string" &&
              todayItem.event.toLowerCase().includes("emergency")) ||
            (typeof todayItem?.note === "string" &&
              todayItem.note.toLowerCase().includes("emergency")) ||
            todayItem?.isEmergency === true
          );
          if (!isCancelled) {
            if (isEm) {
              setIsEmergencyToday(true);
              await AppStorage.saveKey(`EMERGENCY_${clinicId}`, todayStr);
            } else if (storedDate && storedDate !== todayStr) {
              await AppStorage.removeItemKey(`EMERGENCY_${clinicId}`);
              setIsEmergencyToday(false);
            }
          }
        }
      } catch (e) {
        console.log("Error checking emergency status:", e);
      }
    };

    checkEmergencyStatus();
    return () => {
      isCancelled = true;
    };
  }, [todayStr, clinicChangeItem, getMonthlycalData]);

  const handleSelectDay = useCallback(
    (day) => {
      if (!day || !day.day) return;

      const dayNum = Number(day.day);
      setCurrentDate(dayNum);

      const yr = months?.year || new Date().getFullYear();
      const mo = months?.month || (new Date().getMonth() + 1);
      const padZero = (n) => String(n).padStart(2, "0");
      const dateStr = `${yr}-${padZero(mo)}-${padZero(dayNum)}`;
      const dayMoment = moment(dateStr, "YYYY-MM-DD").startOf("day");
      const todayMoment = moment().startOf("day");
      const dayOfWeekName = dayMoment.format("dddd");

      const isCurrentDay = dayMoment.isSame(todayMoment);
      const isPast = dayMoment.isBefore(todayMoment);

      // Check clinic holidays
      const rawClinicHolidays =
        clinicChangeItem?.holidays || clinicDetails?.data?.holidays;
      const clinicHolidaysList = Array.isArray(rawClinicHolidays)
        ? rawClinicHolidays.map((d) => String(d).trim().toLowerCase())
        : typeof rawClinicHolidays === "string"
        ? rawClinicHolidays.split(",").map((d) => d.trim().toLowerCase())
        : [];

      const isClosedDay =
        dayOfWeekName === "Thursday" ||
        dayOfWeekName === "Saturday" ||
        clinicHolidaysList.includes(dayOfWeekName.toLowerCase());

      if (currentDate === dayNum) {
        setIsViewVisible((prev) => !prev);
      } else {
        setIsViewVisible(true);
      }

      if (isCurrentDay && isEmergencyToday) {
        setIsHoliDay(true);
        setDeclareHoliday("Emergency Mode Activated");
        setSwitchValue(true);
      } else if (isCurrentDay) {
        setIsHoliDay(true);
        setDeclareHoliday("Declare Holiday");
        setSwitchValue(false);
      } else if (isPast) {
        setIsHoliDay(false);
        setDeclareHoliday("Past Date");
        setSwitchValue(false);
      } else if (isClosedDay) {
        // Clinic is already closed on this day (Thursday, Saturday, or weekly holiday)
        setIsHoliDay(false);
        setDeclareHoliday("Declare Working Day");
        setSwitchValue(false);
      } else {
        // Normal open working day (Sun, Mon, Tue, Wed, Fri) -> Doctor can declare Holiday!
        setIsHoliDay(true);
        setDeclareHoliday("Declare Holiday");
        setSwitchValue(false);
      }
    },
    [months?.year, months?.month, clinicChangeItem, clinicDetails, isEmergencyToday, currentDate]
  );

  useEffect(() => {
    if (isToday) {
      if (isEmergencyToday) {
        setDeclareHoliday("Emergency Mode Activated");
        setSwitchValue(true);
      } else {
        setDeclareHoliday("Declare Holiday");
        setSwitchValue(false);
      }
    }
  }, [isEmergencyToday, isToday, selectedDateStr]);

  const toggleVisibility = (isHoliDay) => {
    setIsHoliDay(isHoliDay);
    setIsViewVisible(!isViewVisible);
    if (isHoliDay) {
      setDeclareHoliday("Declare Holiday");
    }
    if (isHoliDay === undefined || isHoliDay === false) {
      setDeclareHoliday("Declare Working Day");
    }
  };

  const handleAddSession = (value) => {
    setAddSwitchButton(value);
    refAddSession?.current?.open();
  };

  const handleDeclareEmergency = useCallback(async () => {
    if (emergencyLoading) return;

    setEmergencyLoading(true);
    try {
      const clinicId =
        (await AppStorage.getSelectedClinicId()) ||
        clinicChangeItem?.id ||
        clinicChangeItem?._id;

      if (!clinicId) {
        Alert.alert("Error", "Please select a clinic first.");
        setEmergencyLoading(false);
        return;
      }

      const todayDate = moment().format("YYYY-MM-DD");
      const payload = {
        clinicId: clinicId,
        dayType: "EmergencyDeclared",
        date: todayDate,
      };

      console.log(
        "🌐 Submitting /doctor/clinic-working-days EmergencyDeclared:",
        JSON.stringify(payload, null, 2)
      );

      await dispatch(clinicWorking({ data: payload })).unwrap();

      await AppStorage.saveKey(`EMERGENCY_${clinicId}`, todayDate);
      setIsEmergencyToday(true);
      CustomMessage("Emergency mode is activated", "success");

      setTimeout(() => {
        refDataEmergency?.current?.open();
      }, 350);

      fetchData();
    } catch (err) {
      console.log("Notice declaring emergency:", err);
      const errMsg =
        typeof err === "string"
          ? err
          : err?.message || "Failed to declare emergency";
      Alert.alert("Notice", errMsg);
    } finally {
      setEmergencyLoading(false);
    }
  }, [emergencyLoading, clinicChangeItem, dispatch, fetchData]);

  const handleToggleEmergency = useCallback(
    (newValue) => {
      if (emergencyLoading) return;

      if (!newValue) {
        Alert.alert(
          "Stop Emergency",
          "Are you sure you want to stop emergency mode?",
          [
            {
              text: "No",
              style: "cancel",
            },
            {
              text: "Yes",
              onPress: async () => {
                setEmergencyLoading(true);
                try {
                  const clinicId =
                    (await AppStorage.getSelectedClinicId()) ||
                    clinicChangeItem?.id ||
                    clinicChangeItem?._id;

                  if (!clinicId) {
                    Alert.alert("Error", "Please select a clinic first.");
                    setEmergencyLoading(false);
                    return;
                  }

                  const todayDate = moment().format("YYYY-MM-DD");
                  const payload = {
                    clinicId: clinicId,
                    dayType: "EmergencyStopped",
                    date: todayDate,
                  };

                  console.log(
                    "🌐 Submitting /doctor/clinic-working-days EmergencyStopped:",
                    JSON.stringify(payload, null, 2)
                  );

                  await dispatch(clinicWorking({ data: payload })).unwrap();

                  await AppStorage.removeItemKey(`EMERGENCY_${clinicId}`);
                  setIsEmergencyToday(false);
                  CustomMessage("Emergency mode is deactivated", "success");

                  setTimeout(() => {
                    refDataEmergency?.current?.close();
                  }, 400);

                  fetchData();
                } catch (err) {
                  console.log("Notice stopping emergency:", err);
                  const errMsg =
                    typeof err === "string"
                      ? err
                      : err?.message || "Failed to stop emergency";
                  Alert.alert("Notice", errMsg);
                } finally {
                  setEmergencyLoading(false);
                }
              },
            },
          ]
        );
      } else {
        handleDeclareEmergency();
      }
    },
    [emergencyLoading, clinicChangeItem, dispatch, fetchData, handleDeclareEmergency]
  );

  const formatTimeToSubmit = (item, key) => {
    if (!item) return null;
    const timeVal = key === "start" ? (item.rawStart || item.start) : (item.rawEnd || item.end);
    if (!timeVal) return null;
    if (timeVal instanceof Date) {
      return moment(timeVal).format("H:mm:ss");
    }
    if (typeof timeVal === "string") {
      const m = moment(timeVal, ["hh:mm A", "HH:mm:ss", "HH:mm", "h:mm A", "h:mm:ss"]);
      if (m.isValid()) return m.format("H:mm:ss");
      return timeVal;
    }
    return null;
  };

  const handleDeclareWorkingDaySubmit = async () => {
    if (!addedSessionData || addedSessionData.length === 0 || apiLoading) return;

    setApiLoading(true);
    try {
      const clinicId = (await AppStorage.getSelectedClinicId()) || clinicChangeItem?.id || clinicChangeItem?._id;
      const yr = months?.year || new Date().getFullYear();
      const mo = months?.month || (new Date().getMonth() + 1);
      const dy = currentDate || new Date().getDate();
      const selectedDateObj = moment(`${yr}-${mo}-${dy}`, "YYYY-M-D");
      const dayName = selectedDateObj.isValid() ? selectedDateObj.format("dddd").toLowerCase() : "monday";

      const s1 = addedSessionData[0];
      const s2 = addedSessionData[1];
      const s3 = addedSessionData[2];

      const rawAddress = clinicChangeItem?.clinicAddress;
      const rawCoords = clinicChangeItem?.coordinates || (typeof rawAddress === "object" ? rawAddress?.coordinates : null);

      let coordsArray = [77.2090, 28.6139];
      if (Array.isArray(rawCoords) && rawCoords.length === 2) {
        coordsArray = rawCoords;
      } else if (typeof rawCoords === "object" && rawCoords !== null) {
        if (Array.isArray(rawCoords.coordinates) && rawCoords.coordinates.length === 2) {
          coordsArray = rawCoords.coordinates;
        } else if (rawCoords.longitude && rawCoords.latitude) {
          coordsArray = [parseFloat(rawCoords.longitude), parseFloat(rawCoords.latitude)];
        }
      }

      let addressString = "Clinic Address";
      if (typeof rawAddress === "string" && rawAddress.trim().length > 0) {
        addressString = rawAddress;
      } else if (typeof rawAddress === "object" && rawAddress !== null) {
        addressString = rawAddress.address || rawAddress.fullAddress || rawAddress.homeAddress || "Clinic Address";
      }

      if (addressString === "Clinic Address" && (clinicChangeItem?.clinicName || clinicChangeItem?.name)) {
        addressString = clinicChangeItem.clinicName || clinicChangeItem.name;
      }

      const payload = {
        clinicId: clinicId,
        coordinates: {
          latitude: coordsArray[1] || 28.6139,
          longitude: coordsArray[0] || 77.2090,
        },
        clinicAddress: {
          address: addressString,
          coordinates: coordsArray,
        },
        workingHours: {
          [dayName]: {
            session1: {
              start: s1 ? formatTimeToSubmit(s1, "start") : null,
              end: s1 ? formatTimeToSubmit(s1, "end") : null,
            },
            session2: {
              start: s2 ? formatTimeToSubmit(s2, "start") : null,
              end: s2 ? formatTimeToSubmit(s2, "end") : null,
            },
            session3: {
              start: s3 ? formatTimeToSubmit(s3, "start") : null,
              end: s3 ? formatTimeToSubmit(s3, "end") : null,
            },
          },
        },
      };

      console.log("🌐 Submitting /doctor/submit-working-hours payload:", JSON.stringify(payload, null, 2));
      const res = await getPostMethod("/doctor/submit-working-hours", payload, false);
      console.log("🌐 /doctor/submit-working-hours response:", res);

      const isSuccess = res?.status === "success" || res?.statusCode === 200 || res?.status === 200;
      const responseMsg = res?.message || res?.data?.message || (isSuccess ? "Working day declared successfully!" : "Failed to declare working day");

      setApiLoading(false);
      refAddSession?.current?.close();

      setTimeout(() => {
        if (isSuccess) {
          Alert.alert("Success", responseMsg);
          fetchData();
        } else {
          Alert.alert("Error", responseMsg);
        }
      }, 350);
    } catch (error) {
      console.error("Error declaring working day:", error);
      const errText = error?.message || "An error occurred while declaring working day";
      setApiLoading(false);
      refAddSession?.current?.close();

      setTimeout(() => {
        Alert.alert("Error", errText);
      }, 350);
    }
  };

  const selectData = async (val, item) => {
    setSelInx(val);
    setClinicChangeItem(item);
    if (item && item.id) {
      try {
        await AppStorage.setSelectedClinicId(item.id);
      } catch (error) {}
    }
  };

  const getSelectDate = () => {
    setDatePicker(!datePicker);
  };

  const renderTopArea = () => {
    return (
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <TouchableOpacity
          style={{
            height: 20,
            width: 60,
          }}
        >
          <Text
            style={{
              fontWeight: "400",
              fontSize: textScale(17),
              color: "#FF3735",
            }}
          >
            {"Cancel"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => getSelectDate()}
          style={{
            height: 20,
            width: "auto",
          }}
        >
          <Text
            style={{
              fontWeight: "400",
              fontSize: textScale(17),
              color: "#0074DF",
            }}
          >
            {datePicker ? "Session 1" : "Add Session"}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderDoctorDetails = () => {
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => {
          refSession?.current?.close();
          setTimeout(() => {
            refDataCalender?.current?.open();
          }, 350);
        }}
        style={{
          height: "auto",
          width: 325,
          borderColor: "#6075BD",
          alignItems: "center",
          paddingVertical: 15,
          alignSelf: "center",
          marginTop: 20,
          borderRadius: 15,
          borderWidth: 0.4,
        }}
      >
        <Text
          style={{
            textAlign: "center",
            color: "#6075BD",
          }}
        >
          {clinicChangeItem?.clinicName || clinicChangeItem?.name || clinicChangeItem?.clinic_name || "Select Clinic"}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderNullDataText = () => {
    return (
      <View>
        <Text
          style={{
            width: 325,
            alignSelf: "center",
            textAlign: "center",
            color: "#0074DF",
          }}
        >
          {"Click on *Add session* to Create a Session for your working day."}
        </Text>
      </View>
    );
  };

  const setSessionDate = () => {
    const obj = {
      start: sessionStart,
      end: sessionEnd,
    };
    sessionData.push(obj);
    setDatePicker(false);
  };

  const renderBtn = () => {
    return (
      <View
        style={{
          height: 57,
          width: 325,
          alignSelf: "center",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 10,
          backgroundColor: datePicker ? "#65D24A" : "#C0C0C0",
        }}
      >
        <TouchableOpacity
          onPress={() => (datePicker ? setSessionDate() : null)}
        >
          <Text
            style={{
              fontSize: textScale(21),
              fontWeight: "700",
              color: "white",
            }}
          >
            {datePicker ? "Save Session 1" : "Declare Working Day"}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const getHoliDay = (day) => {
    return day === "Thursday" || day === "Saturday";
  };

  const checkPerviousDate = () => {
    const currentDate = moment(new Date());
    const previousDate = currentDate.subtract(1, "days");
    return previousDate.format("MM/DD/YYYY");
  };

  const onToggle = (status) => { };
  const calendarHeaderBg = backgroundColor;

  return (
    <ScreenWrapper statusBarColor={calendarHeaderBg}>
      {/* Light grey behind the calendar's rounded bottom corners, matching the slot area. */}
      <View style={{ flex: 1, backgroundColor: isDark ? theme.background : "#E8E8E8" }}>
        <View
          style={{
            backgroundColor: calendarHeaderBg,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            height: isCompactHeight ? 52 : 64,
            paddingLeft: Math.max(16, (insets?.left || 0) + 8),
            paddingRight: Math.max(28, (insets?.right || 0) + 20),
          }}
        >
          <TouchableOpacity
            onPress={() => navigation.navigate("YearCalendar")}
            style={{ flexDirection: "row", alignItems: "center", flex: 1, marginRight: 12 }}
          >
            <Image source={imagePath.back} style={{ width: 24, height: 24, resizeMode: "contain", marginRight: 8, tintColor: "#FFFFFF" }} />
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: textScale(24),
                fontWeight: "700",
              }}
              numberOfLines={1}
            >
              {currentDate ?? 1}
              {" " + MONTH[months?.month - 1]}
            </Text>
          </TouchableOpacity>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
            }}
          >
            <TouchableOpacity
              onPress={() => {
                refDataCalender?.current?.open();
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Image source={imagePath.triangleArrow} style={{ width: 20, height: 20, tintColor: "#FFFFFF" }} resizeMode="contain" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                navigation?.navigate("WeekelyCalendar");
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Image source={imagePath.circle} style={{ width: 20, height: 20, tintColor: "#FFFFFF" }} resizeMode="contain" />
            </TouchableOpacity>
            <Image source={imagePath.calendar} style={{ width: 20, height: 20, tintColor: "#FFFFFF" }} resizeMode="contain" />
          </View>
        </View>
        {updateAvailable && (
          <View style={[styles.updateWrapper, { backgroundColor: calendarHeaderBg }]}>
            <TouchableOpacity
              style={[
                styles.updateCardContent,
                {
                  backgroundColor: isDark ? "rgba(0, 0, 0, 0.25)" : "rgba(255, 255, 255, 0.15)",
                  borderColor: isDark ? "rgba(255, 255, 255, 0.18)" : "rgba(255, 255, 255, 0.3)",
                },
              ]}
              onPress={triggerUpdateFlow}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Update available. Tap to update the app."
            >
              <View
                style={[
                  styles.updateIconContainer,
                  { backgroundColor: isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(255, 255, 255, 0.25)" },
                ]}
              >
                <Text style={styles.updateIconText}>↓</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12, paddingRight: 8 }}>
                <Text style={styles.updateTitle}>Update Available</Text>
                <Text style={styles.updateSubtitle}>
                  A new version of the app is ready. Update now for the best experience.
                </Text>
              </View>
              <View style={[styles.updateBtn, { backgroundColor: isDark ? "#F2F2F2" : "#FFFFFF" }]}>
                <Text style={[styles.updateBtnText, { color: calendarHeaderBg }]}>Update</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
        <View
          style={{
            flex: 1,
            justifyContent: "space-between",
          }}
        >
          <View style={{ flexDirection: "column" }}>
            <View
              style={{
                backgroundColor: calendarHeaderBg,
                borderBottomRightRadius: 28,
                borderBottomLeftRadius: 28,
                zIndex: 9,
                shadowColor: "#000",
                shadowOpacity: 0.25,
                elevation: 8,
                shadowOffset: { height: 4 },
                paddingBottom: isCompactHeight ? 4 : 8,
                paddingHorizontal: 8,
              }}
            >
              <View
                style={{
                  backgroundColor: calendarHeaderBg,
                  marginBottom: isCompactHeight ? 4 : moderateScale(8),
                  paddingHorizontal: 6,
                }}
              >
                <Text
                  style={{
                    color: "rgba(255, 255, 255, 0.85)",
                    paddingLeft: 15,
                    fontSize: isCompactHeight ? textScale(14) : textScale(17),
                    fontWeight: "400",
                  }}
                  numberOfLines={1}
                >
                  {displayText.trim()}
                </Text>
                <Text
                  style={{
                    color: "#FFFFFF",
                    paddingLeft: 15,
                    fontSize: isCompactHeight ? textScale(18) : textScale(22),
                    fontWeight: "700",
                    marginTop: 2,
                  }}
                  numberOfLines={1}
                >
                  Dr. {getUserName} !
                </Text>
              </View>
              {isLoading && <CustomLoader visible={true} />}

              {getClinicError && (
                <View
                  style={{
                    backgroundColor: "#FFE6E6",
                    marginHorizontal: 20,
                    padding: 15,
                    borderRadius: 10,
                    borderLeftWidth: 4,
                    borderLeftColor: "#FF4444",
                  }}
                >
                  <Text
                    style={{
                      color: "#FF4444",
                      fontSize: textScale(14),
                      fontWeight: "500",
                      marginBottom: 10,
                    }}
                  >
                    ⚠️ Failed to load clinic data:{" "}
                    {getClinicErrorMessage || "Unknown error"}
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      dispatch(clearError());
                      dispatch(getClinicNameHit());
                    }}
                    style={{
                      backgroundColor: "#FF4444",
                      paddingHorizontal: 15,
                      paddingVertical: 8,
                      borderRadius: 5,
                      alignSelf: "flex-start",
                    }}
                  >
                    <Text
                      style={{
                        color: "white",
                        fontSize: textScale(12),
                        fontWeight: "600",
                      }}
                    >
                      Retry
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              <CalendarView
                months={months}
                getMonthlycalData={getMonthlycalData}
                isViewVisible={isViewVisible}
                backgroundColor={backgroundColor}
                declareHoliday={declareHoliday}
                switchValue={switchValue}
                addSwitchButton={addSwitchButton}
                toggleVisibility={toggleVisibility}
                setCurrentDate={setCurrentDate}
                checkPerviousDate={checkPerviousDate}
                getHoliDay={getHoliDay}
                handleSwitchChange={handleSwitchChange}
                handleAddSession={handleAddSession}
                setDeclareHoliday={setDeclareHoliday}
                isHoliDay={isHoliDay}
                onToggle={onToggle}
                currentDate={currentDate}
                onSelectDay={handleSelectDay}
                onToggleEmergencySheet={() => refDataEmergency?.current?.open()}
              />
            </View>

            <ClinicWorking
              refData={refData}
              refDataEmergency={refDataEmergency}
              refDataCalender={refDataCalender}
              clinicChangeItem={clinicChangeItem}
              selectedDate={selectedDateStr}
              onSuccess={fetchData}
              onDeclareEmergency={handleDeclareEmergency}
            />
          </View>
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              // Grey fills down to the tab bar; cards keep the design height and sit centred.
              backgroundColor: isJustDark ? "#000000" : isDark ? "#212121" : "#E8E8E8",
            }}
          >
            <SlotItems
              navigation={navigation}
              homeData={homeData}
              colorScheme={colorScheme}
            />
          </View>
        </View>
        <ChangeClinic
          refData={refData}
          refDataCalender={refDataCalender}
          refAddSession={refAddSession}
          refSession={refSession}
          selIdx={selIdx}
          selectData={selectData}
          getClinicData={formattedClinicData}
          refDataEmergency={refDataEmergency}
          clinicChangeItem={clinicChangeItem}
        />

        <RBSheet
          ref={refDataEmergency}
          height={Math.min(410, Math.round(screenHeight * 0.75))}
          openDuration={250}
          customStyles={{
            container: {
              justifyContent: "center",
              alignItems: "center",
              borderTopLeftRadius: 30,
              borderTopRightRadius: 30,
            },
          }}
        >
          <View style={{ flex: 1, marginTop: 20 }}>
            <TouchableOpacity
              onPress={() => refDataEmergency?.current?.close()}
              style={{
                justifyContent: "space-between",
                flexDirection: "row",
                marginHorizontal: 10,
              }}
            >
              <Text
                style={{
                  color: "red",
                  fontSize: textScale(17),
                  fontWeight: "400",
                }}
              >
                Cancel
              </Text>
            </TouchableOpacity>
            <View
              style={{
                borderWidth: 0.3,
                marginHorizontal: 20,
                alignSelf: "center",
                alignItems: "center",
                justifyContent: "center",
                paddingVertical: 5,
                borderRadius: 10,
                borderColor: "#7B7E7A",
                marginTop: 20,
                width: 325,
                height: 50,
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  refDataEmergency?.current?.close();
                  setTimeout(() => {
                    refDataCalender?.current?.open();
                  }, 350);
                }}
              >
                <Text
                  style={{
                    alignSelf: "center",
                    fontSize: textScale(15),
                    color: "#6075BD",
                    textAlign: "center",
                    fontWeight: "500",
                    width: 300,
                  }}
                >
                  {clinicChangeItem?.clinicName ||
                    clinicChangeItem?.name ||
                    clinicChangeItem?.clinic_name ||
                    "Select Clinic"}
                </Text>
              </TouchableOpacity>
            </View>
            <View>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginTop: 30,
                }}
              >
                <View>
                  <Text
                    style={{
                      fontSize: textScale(17),
                      color: "#454545",
                      fontWeight: "600",
                    }}
                  >
                    Emergency
                  </Text>
                  <Text
                    style={{
                      fontSize: textScale(13),
                      color: "#454545",
                      fontWeight: "400",
                    }}
                  >
                    {isEmergencyToday ? "Emergency Mode is Activated" : ""}
                  </Text>
                </View>

                <Switch
                  value={isEmergencyToday}
                  color="#D10000"
                  disabled={emergencyLoading}
                  onValueChange={handleToggleEmergency}
                />
              </View>
              <View
                style={{
                  alignItems: "center",
                  alignSelf: "center",
                  marginTop: 60,
                }}
              >
                <Image source={imagePath.emergency} />

                <Text
                  style={{
                    fontSize: textScale(21),
                    color: "#D10000",
                    fontWeight: "400",
                  }}
                >
                  {isEmergencyToday ? "Emergency Mode On" : "Emergency Mode Off"}
                </Text>
              </View>
            </View>
          </View>
        </RBSheet>

        <RBSheet
          ref={refSession}
          height={Math.min(410, Math.round(screenHeight * 0.75))}
          openDuration={250}
          customStyles={{
            container: {
              borderTopLeftRadius: 30,
              borderTopRightRadius: 30,
              padding: 30,
            },
          }}
        >
          <View style={{ flex: 1 }}>
            {renderTopArea()}
            <View style={{ flex: 1, justifyContent: "space-between" }}>
              {datePicker ? (
                <View
                  style={{
                    width: 300,
                    alignSelf: "center",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 10,
                    backgroundColor: "#78B0ED",
                    marginTop: 50,
                  }}
                >
                  <View
                    style={{
                      backgroundColor: appColors.white,
                      paddingHorizontal: 20,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                      }}
                    >
                      <Text style={{ fontSize: textScale(19) }}>FROM</Text>
                      <Text style={{ fontSize: textScale(19) }}>Till</Text>
                    </View>
                    <View
                      style={{
                        alignSelf: "center",
                        flexDirection: "row",
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => {
                          setOpen(true);
                        }}
                      >
                        <Text
                          style={{
                            textAlign: "center",
                            fontSize: textScale(16),
                          }}
                        >
                          {moment(date?.date1).format("HH:mm")}
                        </Text>
                      </TouchableOpacity>

                      <DatePicker
                        modal
                        open={open}
                        date={date?.date1}
                        mode="time"
                        minuteInterval={30}
                        onConfirm={(datesStart) => {
                          setOpen(false);
                          setSessionStart(datesStart);
                          setDate((prev) => ({
                            ...prev,
                            date1: datesStart,
                          }));
                        }}
                        onCancel={() => {
                          setOpen(false);
                        }}
                      />
                      <Text>-</Text>

                      <TouchableOpacity
                        onPress={() => {
                          setOpenEndPicker(true);
                        }}
                      >
                        <Text
                          style={{
                            textAlign: "center",
                            fontSize: textScale(16),
                          }}
                        >
                          {moment(date?.date2).format("HH:mm")}
                        </Text>
                      </TouchableOpacity>

                      <DatePicker
                        modal
                        open={openEndPicker}
                        date={date?.date2}
                        mode="time"
                        minuteInterval={30}
                        onConfirm={(datesEnd) => {
                          setOpenEndPicker(false);
                          setSessionEnd(datesEnd);
                          setDate((prev) => ({
                            ...prev,
                            date2: datesEnd,
                          }));
                        }}
                        onCancel={() => {
                          setOpenEndPicker(false);
                        }}
                      />
                    </View>
                    <View>
                      <TouchableOpacity
                        onPress={() => {
                          setTime(
                            `${moment(date?.date1).format(
                              "LT"
                            )}    -    ${moment(date?.date2).format("LT")}`
                          );
                        }}
                      />
                    </View>
                  </View>
                </View>
              ) : (
                <View
                  style={{
                    justifyContent: "space-between",
                    flex: 0.7,
                  }}
                >
                  {renderDoctorDetails()}
                  {sessionData.length === 0 ? (
                    renderNullDataText()
                  ) : (
                    <View
                      style={{
                        width: 200,
                        height: 70,
                      }}
                    >
                    </View>
                  )}
                </View>
              )}
              {renderBtn()}
            </View>
          </View>
        </RBSheet>
        <RBSheet
          ref={refAddSession}
          height={Math.min(420, Math.round(screenHeight * 0.75))}
          openDuration={250}
          onClose={() => {
            setAddSwitchButton(false);
            setAddIndex("");
            setAddedSessionData([]);
            setIsEditingSession(false);
          }}
          customStyles={{
            container: {
              borderTopLeftRadius: 30,
              borderTopRightRadius: 30,
              padding: 20,
              backgroundColor: "#FFFFFF",
            },
          }}
        >
          {isEditingSession ? (
            <View style={{ flex: 1, justifyContent: "space-between" }}>
              <View>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 20,
                  }}
                >
                  <TouchableOpacity onPress={() => setIsEditingSession(false)}>
                    <Text style={{ color: "#FF3735", fontWeight: "400", fontSize: 17 }}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <Text style={{ fontSize: 17, fontWeight: "500", color: "#0074DF" }}>
                    {`Session ${addedSessionData.length + 1}`}
                  </Text>
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    marginTop: 15,
                    paddingHorizontal: 20,
                    marginBottom: 10,
                  }}
                >
                  <Text style={{ fontSize: textScale(18), fontWeight: "600", color: "#454545" }}>
                    From
                  </Text>
                  <Text style={{ fontSize: textScale(18), fontWeight: "600", color: "#454545" }}>
                    Till
                  </Text>
                </View>

                <View
                  style={{
                    backgroundColor: "#F5F7FB",
                    borderRadius: 20,
                    paddingVertical: 18,
                    paddingHorizontal: 20,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginVertical: 10,
                    borderWidth: 1,
                    borderColor: "#E5E9F2",
                  }}
                >
                  <TouchableOpacity onPress={() => setOpenSessionStartPicker(true)}>
                    <Text style={{ fontSize: textScale(20), color: "#212121", fontWeight: "600" }}>
                      {moment(sessionPickerDate.start).format("hh : mm A")}
                    </Text>
                  </TouchableOpacity>

                  <Text style={{ fontSize: textScale(20), color: "#666", fontWeight: "400" }}>
                    -
                  </Text>

                  <TouchableOpacity onPress={() => setOpenSessionEndPicker(true)}>
                    <Text style={{ fontSize: textScale(20), color: "#212121", fontWeight: "600" }}>
                      {moment(sessionPickerDate.end).format("hh : mm A")}
                    </Text>
                  </TouchableOpacity>

                  <DatePicker
                    modal
                    open={openSessionStartPicker}
                    date={sessionPickerDate.start}
                    mode="time"
                    minuteInterval={15}
                    onConfirm={(d) => {
                      setOpenSessionStartPicker(false);
                      const newStart = d;
                      const endDiff = Math.round((sessionPickerDate.end - newStart) / (60 * 1000));
                      const newEnd = endDiff < 30 ? new Date(newStart.getTime() + 30 * 60 * 1000) : sessionPickerDate.end;
                      setSessionPickerDate({ start: newStart, end: newEnd });
                    }}
                    onCancel={() => setOpenSessionStartPicker(false)}
                  />

                  <DatePicker
                    modal
                    open={openSessionEndPicker}
                    date={sessionPickerDate.end}
                    mode="time"
                    minuteInterval={15}
                    onConfirm={(d) => {
                      setOpenSessionEndPicker(false);
                      const newEnd = d;
                      const startDiff = Math.round((newEnd - sessionPickerDate.start) / (60 * 1000));
                      if (startDiff < 30) {
                        CustomMessage("Session duration should be at least 30 minutes", "warning");
                        return;
                      }
                      setSessionPickerDate((prev) => ({ ...prev, end: newEnd }));
                    }}
                    onCancel={() => setOpenSessionEndPicker(false)}
                  />
                </View>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  const durationInMinutes = Math.round((sessionPickerDate.end - sessionPickerDate.start) / (60 * 1000));
                  if (durationInMinutes < 30) {
                    Alert.alert("Time Error", "End time must be at least 30 minutes after start time.");
                    return;
                  }
                  const formattedStart = moment(sessionPickerDate.start).format("hh:mm A");
                  const formattedEnd = moment(sessionPickerDate.end).format("hh:mm A");
                  setAddedSessionData((prev) => [
                    ...prev,
                    { start: formattedStart, end: formattedEnd, rawStart: sessionPickerDate.start, rawEnd: sessionPickerDate.end },
                  ]);
                  setIsEditingSession(false);
                  const nextStart = new Date(sessionPickerDate.end.getTime() + 30 * 60 * 1000);
                  const nextEnd = new Date(nextStart.getTime() + 30 * 60 * 1000);
                  setSessionPickerDate({ start: nextStart, end: nextEnd });
                }}
                style={{
                  backgroundColor: "#74DB74",
                  height: 55,
                  borderRadius: 12,
                  justifyContent: "center",
                  alignItems: "center",
                  marginBottom: 10,
                }}
              >
                <Text style={{ fontWeight: "700", fontSize: textScale(20), color: "#FFFFFF" }}>
                  {`Save Session ${addedSessionData.length + 1}`}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{ flex: 1, justifyContent: "space-between" }}>
              <View style={{ flex: 1 }}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 15,
                  }}
                >
                  <TouchableOpacity onPress={() => refAddSession?.current?.close()}>
                    <Text style={{ color: "#FF3735", fontWeight: "400", fontSize: 17 }}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  {addedSessionData?.length < 3 && (
                    <TouchableOpacity
                      onPress={() => {
                        let start = new Date();
                        let end = new Date();
                        if (addedSessionData.length === 0) {
                          start.setHours(9, 0, 0, 0);
                          end.setHours(12, 30, 0, 0);
                        } else if (addedSessionData.length === 1) {
                          start.setHours(16, 0, 0, 0);
                          end.setHours(21, 30, 0, 0);
                        } else {
                          start.setHours(21, 45, 0, 0);
                          end.setHours(22, 45, 0, 0);
                        }
                        setSessionPickerDate({ start, end });
                        setIsEditingSession(true);
                      }}
                    >
                      <Text style={{ fontSize: 17, fontWeight: "400", color: "#0074DF" }}>
                        {addedSessionData?.length > 0
                          ? `Add Session ${addedSessionData.length + 1}`
                          : "Add Session"}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    refAddSession?.current?.close();
                    setTimeout(() => {
                      refDataCalender?.current?.open();
                    }, 350);
                  }}
                  style={{
                    borderColor: "#7B7E7A",
                    borderWidth: 0.5,
                    paddingHorizontal: 15,
                    paddingVertical: 10,
                    borderRadius: 12,
                    marginVertical: 5,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      color: "#6075BD",
                      fontSize: 15,
                      fontWeight: "500",
                      textAlign: "center",
                    }}
                  >
                    {clinicChangeItem?.clinicName || clinicChangeItem?.name || clinicChangeItem?.clinic_name || "Select Clinic"}
                  </Text>
                </TouchableOpacity>

                {!addedSessionData || addedSessionData.length === 0 ? (
                  <View style={{ flex: 1, justifyContent: "center" }}>
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: "400",
                        color: "#0074DF",
                        paddingHorizontal: 15,
                        fontStyle: "italic",
                        textAlign: "center",
                      }}
                    >
                      Click on *Add session* to Create a Session for your working
                      day.
                    </Text>
                  </View>
                ) : (
                  <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={{ gap: 15, paddingVertical: 10 }}
                  >
                    {addedSessionData?.map((item, index) => {
                      const isEven = index % 2 === 0;
                      return (
                        <View
                          key={index}
                          style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginVertical: 6,
                          }}
                        >
                          {isEven ? (
                            <>
                              <View style={styles?.timeSlotsContainer}>
                                <View style={{ alignItems: "center" }}>
                                  <Text style={styles?.timeSlotHeader}>From</Text>
                                  <Text style={styles?.timeSlotData}>{item?.start}</Text>
                                </View>
                                <View style={{ alignItems: "center" }}>
                                  <Text style={styles?.timeSlotHeader}>Till</Text>
                                  <Text style={styles?.timeSlotData}>{item?.end}</Text>
                                </View>
                              </View>
                              <Text
                                style={{
                                  color: "#212121",
                                  fontSize: textScale(18),
                                  fontWeight: "600",
                                  marginLeft: 15,
                                  minWidth: 90,
                                  textAlign: "right",
                                }}
                              >
                                {`Session ${index + 1}`}
                              </Text>
                            </>
                          ) : (
                            <>
                              <Text
                                style={{
                                  color: "#212121",
                                  fontSize: textScale(18),
                                  fontWeight: "600",
                                  marginRight: 15,
                                  minWidth: 90,
                                  textAlign: "left",
                                }}
                              >
                                {`Session ${index + 1}`}
                              </Text>
                              <View style={styles?.timeSlotsContainer}>
                                <View style={{ alignItems: "center" }}>
                                  <Text style={styles?.timeSlotHeader}>From</Text>
                                  <Text style={styles?.timeSlotData}>{item?.start}</Text>
                                </View>
                                <View style={{ alignItems: "center" }}>
                                  <Text style={styles?.timeSlotHeader}>Till</Text>
                                  <Text style={styles?.timeSlotData}>{item?.end}</Text>
                                </View>
                              </View>
                            </>
                          )}
                        </View>
                      );
                    })}
                  </ScrollView>
                )}
              </View>

              <TouchableOpacity
                activeOpacity={addedSessionData?.length > 0 && !apiLoading ? 0.8 : 1}
                disabled={!addedSessionData || addedSessionData?.length === 0 || apiLoading}
                onPress={handleDeclareWorkingDaySubmit}
                style={{
                  backgroundColor: addedSessionData?.length > 0 ? "#74DB74" : "#C6F6D5",
                  height: 55,
                  borderRadius: 10,
                  justifyContent: "center",
                  alignItems: "center",
                  marginTop: 10,
                }}
              >
                {apiLoading ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    <ActivityIndicator size="small" color="#FFFFFF" />
                    <Text style={{ fontWeight: "700", fontSize: 18, color: "#fff" }}>
                      Saving working hours...
                    </Text>
                  </View>
                ) : (
                  <Text style={{ fontWeight: "700", fontSize: 20, color: "#fff" }}>
                    Declare working day
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </RBSheet>
        <SessionModal
          isVisible={isVisible}
          customCalendar={true}
          sessionNumber={addedSessionData?.length ? addedSessionData.length + 1 : 1}
          setVisible={() => {
            setIsVisible(false);
          }}
          setTime={(e) => {
            const formattedStart = moment(e.start).format("hh:mm A");
            const formattedEnd = moment(e.end).format("hh:mm A");
            setAddedSessionData((prev) => [
              ...prev,
              { start: formattedStart, end: formattedEnd, rawStart: e.start, rawEnd: e.end },
            ]);
            setAddIndex("Add");
            setIsVisible(false);
          }}
        />
        <CustomLoader visible={apiLoading} message="Saving working hours..." />
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  updateWrapper: {
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 6,
  },
  updateCardContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  updateIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  updateIconText: {
    color: "#FFFFFF",
    fontSize: textScale(20),
    fontWeight: "700",
  },
  updateTitle: {
    color: "#FFFFFF",
    fontSize: textScale(15),
    fontWeight: "700",
  },
  updateSubtitle: {
    color: "rgba(255, 255, 255, 0.85)",
    fontSize: textScale(12),
    marginTop: 2,
  },
  updateBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  updateBtnText: {
    fontSize: textScale(13),
    fontWeight: "700",
  },
  weekContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderBottomRightRadius: 30,
    borderBottomLeftRadius: 30,
    // backgroundColor: "red",
    marginBottom: moderateScale(23),
  },
  dayItem: {
    alignItems: "center",
    padding: 6,
    height: 40,
    width: 40,
    borderColor: "black",
  },
  offDay: {},
  header: {
    fontSize: textScale(18),
    fontWeight: "600",
    marginLeft: 8,
    marginTop: 10,
  },
  numberGiven: {
    marginRight: 12,
    marginBottom: 7,
    fontSize: textScale(29),
    fontWeight: "400",
    textAlign: "right",
  },
  grayView: {
    backgroundColor: "lightgray",
    borderRadius: 10,
    justifyContent: "space-between",
    shadowColor: "gray",
    shadowOpacity: 0.8,
    elevation: 3,
    shadowRadius: 8,
    shadowOffset: { width: 1, height: 3 },
  },

  currentDate: {
    borderColor: "white",
    borderWidth: 1,
    borderRadius: 10,
  },
  timeSlotsContainer: {
    flexDirection: "row",
    backgroundColor: "#DEEFFF",
    justifyContent: "space-around",
    borderRadius: 20,
    flex: 1,
    paddingHorizontal: 15,
    paddingVertical: 15,
  },
  timeSlotData: {
    fontSize: 18,
    fontWeight: "600",
    textDecorationLine: "underline",
    color: "#4083CC",
  },
  timeSlotHeader: { fontSize: 18, fontWeight: "600" },
});

export default CustomCalendar;
