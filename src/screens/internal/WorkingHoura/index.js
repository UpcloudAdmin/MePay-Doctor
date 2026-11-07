/* @refresh reset */
import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  Alert,
  BackHandler,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import { BlurView } from "@react-native-community/blur";
import ScreenWrapper from "../../../components/ScreenWrapper";
import SessionModal from "./SessionModal";
import { appColors } from "../../../utils/appColors";
import { textScale } from "../../../utils/responsiveStyle";
import { imagePath } from "../../../utils/imagePath";
import { getClinicProfileHit } from "../../../features/clinic/clinicSlice";
import { getPostMethod, getApiMethod, openSupportEmail } from "../../../utils/commonFunction";
import CustomMessage from "../../../utils/CustomMessage";
import { Switch } from "react-native-switch";
import { AppStorage } from "../../../utils/mmkvStorage";
import { useLocalization } from "../../../providers/LocalizationProvider";
import { useAppCommonDataProvider } from "../../../navigation/AppCommonDataProvider";
import { getProfileImageSource } from "../../../utils/profileImageHelper";
import { getAppVersion, getAppVersionSync } from "../../../utils/appVersionHelper";
import { getTimeBasedHeaderColor } from "../../../utils/timeColorHelper";

const days = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

const weekdaysList = ["monday", "tuesday", "wednesday", "thursday", "friday"];

const capitalizeFirstLetter = (text) =>
  text ? text.charAt(0).toUpperCase() + text.slice(1) : "";

const WorkingHours = (props) => {
  const { navigation, route } = props;
  const dispatch = useDispatch();
  const { t } = useLocalization();
  const { colorScheme, headerColor } = useAppCommonDataProvider();
  const isDark = colorScheme === "dark" || colorScheme === "justDark";
  const effectiveHeaderColor = headerColor || getTimeBasedHeaderColor() || "#7C5B3E";

  // Redux store selectors
  const profileState = useSelector(
    (store) => store?.profile?.profile || store?.getProfile || {}
  );
  const getClinicProfile = useSelector(
    (store) => store?.clinic?.clinicProfile || store?.getClinicProfile || {}
  );

  // Component States
  const [appVersion, setAppVersion] = useState(() => getAppVersionSync());
  const [activeClinicId, setActiveClinicId] = useState(
    () => route?.params?.clinicId || ""
  );
  const [isVisible, setVisible] = useState(false);
  const [workHours, setWorkHours] = useState({
    sunday: {},
    monday: {},
    tuesday: {},
    wednesday: {},
    thursday: {},
    friday: {},
    saturday: {},
  });
  const [daySelect, setDaySelect] = useState("");
  const [isSwitchOn, setIsSwitchOn] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null); // { day: 'monday', slot: 'session1' }
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [otherClinicsHours, setOtherClinicsHours] = useState({});

  // Memoized derivations
  const getProfileData = profileState?.data;
  const profileImageSource = useMemo(
    () => getProfileImageSource(getProfileData),
    [getProfileData]
  );

  const allClinics = getClinicProfile?.data || [];
  const clinicProfile = useMemo(() => {
    if (Array.isArray(allClinics)) {
      return (
        allClinics.find(
          (c) => c._id === activeClinicId || c.id === activeClinicId
        ) || allClinics[0]
      );
    }
    return allClinics || null;
  }, [allClinics, activeClinicId]);

  const otherClinics = useMemo(() => {
    return Array.isArray(allClinics)
      ? allClinics.filter((c) => (c._id || c.id) !== activeClinicId)
      : [];
  }, [allClinics, activeClinicId]);

  const holidaysList = useMemo(() => {
    if (!clinicProfile?.holidays) return [];
    if (Array.isArray(clinicProfile.holidays)) {
      return clinicProfile.holidays.map((d) => String(d).trim().toLowerCase());
    }
    if (typeof clinicProfile.holidays === "string") {
      return clinicProfile.holidays.split(",").map((d) => d.trim().toLowerCase());
    }
    return [];
  }, [clinicProfile?.holidays]);

  const workingDays = useMemo(() => {
    return days.filter((day) => !holidaysList.includes(day.toLowerCase()));
  }, [holidaysList]);

  // Helpers
  const parseTimeToMoment = (time) => {
    if (!time) return null;
    if (time instanceof Date) {
      return moment(time);
    } else if (typeof time === "string") {
      return moment(time, ["hh:mm A", "HH:mm:ss", "HH:mm", "h:mm A"]);
    }
    return null;
  };

  const formatTimeToAMPM = (time) => {
    if (!time) return "";
    let dateTime;
    if (time instanceof Date) {
      dateTime = moment(time);
    } else if (typeof time === "string") {
      dateTime = moment(time, ["hh:mm A", "HH:mm:ss", "HH:mm", "h:mm A"]);
    } else {
      return "";
    }
    if (!dateTime.isValid()) return time;
    return dateTime.format("h:mm A");
  };

  const formatToSubmitTime = (time) => {
    if (!time) return null;
    let dateTime;
    if (time instanceof Date) {
      dateTime = moment(time);
    } else if (typeof time === "string") {
      dateTime = moment(time, [
        "hh:mm A",
        "HH:mm:ss",
        "HH:mm",
        "h:mm A",
        "H:mm:ss",
      ]);
    } else {
      return null;
    }
    if (!dateTime.isValid()) return time;
    return dateTime.format("H:mm:ss");
  };

  const areSessionsSameOrOverlapping = (session1, session2) => {
    if (
      !session1 ||
      !session2 ||
      !session1.start ||
      !session1.end ||
      !session2.start ||
      !session2.end
    ) {
      return false;
    }

    const s1Start = parseTimeToMoment(session1.start);
    const s1End = parseTimeToMoment(session1.end);
    const s2Start = parseTimeToMoment(session2.start);
    const s2End = parseTimeToMoment(session2.end);

    if (
      !s1Start ||
      !s1End ||
      !s2Start ||
      !s2End ||
      !s1Start.isValid() ||
      !s1End.isValid() ||
      !s2Start.isValid() ||
      !s2End.isValid()
    ) {
      return false;
    }

    const baseDate = moment().startOf("day");
    const s1StartTime = baseDate
      .clone()
      .hour(s1Start.hour())
      .minute(s1Start.minute())
      .second(0);
    const s1EndTime = baseDate
      .clone()
      .hour(s1End.hour())
      .minute(s1End.minute())
      .second(0);
    const s2StartTime = baseDate
      .clone()
      .hour(s2Start.hour())
      .minute(s2Start.minute())
      .second(0);
    const s2EndTime = baseDate
      .clone()
      .hour(s2End.hour())
      .minute(s2End.minute())
      .second(0);

    if (
      s1StartTime.format("HH:mm") === s2StartTime.format("HH:mm") &&
      s1EndTime.format("HH:mm") === s2EndTime.format("HH:mm")
    ) {
      return true;
    }

    const overlaps =
      (s1StartTime.isSameOrAfter(s2StartTime) &&
        s1StartTime.isBefore(s2EndTime)) ||
      (s1EndTime.isAfter(s2StartTime) && s1EndTime.isSameOrBefore(s2EndTime)) ||
      (s1StartTime.isSameOrBefore(s2StartTime) &&
        s1EndTime.isSameOrAfter(s2EndTime)) ||
      (s2StartTime.isSameOrBefore(s1StartTime) &&
        s2EndTime.isSameOrAfter(s1EndTime));

    return overlaps;
  };

  // Cross-clinic overlap check (Edge Case 2)
  const checkCrossClinicConflict = useCallback(
    (targetDay, session) => {
      if (!session || !session.start || !session.end) return null;
      const dayLower = targetDay.toLowerCase();

      for (const ocId of Object.keys(otherClinicsHours)) {
        const otherClinic = otherClinicsHours[ocId];
        const otherDayData = otherClinic?.hours?.[dayLower];
        if (!otherDayData) continue;

        const slots = [
          { name: "Slot 1", data: otherDayData.session1 },
          { name: "Slot 2", data: otherDayData.session2 },
          { name: "Slot 3", data: otherDayData.session3 },
        ];

        for (const slot of slots) {
          if (slot.data && slot.data.start && slot.data.end) {
            if (areSessionsSameOrOverlapping(session, slot.data)) {
              return {
                conflict: true,
                clinicName: otherClinic.clinicName,
                slotName: slot.name,
                dayName: capitalizeFirstLetter(dayLower),
                timeRange: `${formatTimeToAMPM(slot.data.start)} - ${formatTimeToAMPM(slot.data.end)}`,
              };
            }
          }
        }
      }
      return null;
    },
    [otherClinicsHours]
  );

  // Internal conflict check across 3 slots on the same day
  const checkInternalConflict = (dayData, targetSlot, newSession) => {
    if (!newSession || !newSession.start || !newSession.end) return null;
    const allSlotKeys = ["session1", "session2", "session3"];
    const otherSlotKeys = allSlotKeys.filter((k) => k !== targetSlot);

    for (const key of otherSlotKeys) {
      const existingSlot = dayData[key];
      if (existingSlot && existingSlot.start && existingSlot.end) {
        if (areSessionsSameOrOverlapping(newSession, existingSlot)) {
          const slotLabel =
            key === "session1" ? "Slot 1" : key === "session2" ? "Slot 2" : "Slot 3";
          return {
            conflict: true,
            slotName: slotLabel,
            timeRange: `${formatTimeToAMPM(existingSlot.start)} - ${formatTimeToAMPM(existingSlot.end)}`,
          };
        }
      }
    }
    return null;
  };

  // Fetch hours of other clinics for cross-clinic validation
  const fetchOtherClinicsHours = useCallback(async () => {
    if (!otherClinics || otherClinics.length === 0) return;
    const hoursMap = {};
    for (const oc of otherClinics) {
      const ocId = oc._id || oc.id;
      if (!ocId) continue;
      try {
        const res = await getApiMethod(`/doctor/get-working-hours?clinicId=${ocId}`);
        let transformed = {};
        if (
          res &&
          (res.status === "success" || res.statusCode === 200 || res.data)
        ) {
          const rawData = res.data || res;
          const hoursObj =
            rawData.workingHours ||
            (typeof rawData === "object" && !Array.isArray(rawData)
              ? rawData
              : null);
          if (hoursObj && typeof hoursObj === "object") {
            days.forEach((d) => {
              const dLower = d.toLowerCase();
              if (hoursObj[dLower] || hoursObj[d]) {
                transformed[dLower] = hoursObj[dLower] || hoursObj[d];
              }
            });
          }
        }
        hoursMap[ocId] = {
          clinicName: oc.clinicName || oc.name || "Other Clinic",
          hours: transformed,
        };
      } catch (err) {
        console.log("Error fetching hours for other clinic:", ocId, err);
      }
    }
    setOtherClinicsHours(hoursMap);
  }, [otherClinics]);

  // Fetch working hours of active clinic
  const fetchWorkingHours = useCallback(async () => {
    try {
      const clinicId =
        route?.params?.clinicId ||
        activeClinicId ||
        (await AppStorage.getSelectedClinicId());
      if (!clinicId) return;

      const overallRes = await getApiMethod(
        `/doctor/get-working-hours?clinicId=${clinicId}`
      );
      let transformedData = {};

      if (
        overallRes &&
        (overallRes.status === "success" ||
          overallRes.statusCode === 200 ||
          overallRes.data)
      ) {
        const rawData = overallRes.data || overallRes;
        const hoursObj =
          rawData.workingHours ||
          (typeof rawData === "object" && !Array.isArray(rawData)
            ? rawData
            : null);

        if (hoursObj && typeof hoursObj === "object") {
          days.forEach((day) => {
            const dayLower = day.toLowerCase();
            if (hoursObj[dayLower] || hoursObj[day]) {
              transformedData[dayLower] = hoursObj[dayLower] || hoursObj[day];
            }
          });
        }
      }

      if (Object.keys(transformedData).length === 0) {
        const startOfWeek = moment().startOf("week");
        const fetchPromises = days.map((day, index) => {
          const dateStr = startOfWeek
            .clone()
            .add(index, "days")
            .format("YYYY-MM-DD");
          const apiUrl = `/doctor/get-working-hours?clinicId=${clinicId}&date=${dateStr}`;
          return getApiMethod(apiUrl).then((response) => ({ day, response }));
        });

        const results = await Promise.all(fetchPromises);

        results.forEach(({ day, response }) => {
          if (response && (response.status === "success" || response.data)) {
            const dayLower = day.toLowerCase();
            if (Array.isArray(response.data)) {
              transformedData[dayLower] = {};
              response.data.slice(0, 3).forEach((sessionData, index) => {
                const sessionKey = `session${index + 1}`;
                const sessionKeys = Object.keys(sessionData);
                if (sessionKeys.length > 0) {
                  const actualSessionKey = sessionKeys[0];
                  transformedData[dayLower][sessionKey] =
                    sessionData[actualSessionKey];
                }
              });
            } else if (response.data && typeof response.data === "object") {
              const dayHours = response.data.workingHours
                ? response.data.workingHours[dayLower]
                : response.data[dayLower];
              if (dayHours) {
                transformedData[dayLower] = dayHours;
              }
            }
          }
        });
      }

      setWorkHours((prevWorkHours) => ({
        ...prevWorkHours,
        ...transformedData,
      }));
      setHasUnsavedChanges(false);
    } catch (error) {
      console.error("Error fetching working hours:", error);
      Alert.alert(
        t("translation.error") || "Error",
        t("translation.failedToFetchWorkingHours") || "Failed to fetch working hours"
      );
    }
  }, [route?.params?.clinicId, activeClinicId, t]);

  // Save changes handler
  const onConfirm = async () => {
    const clinicId =
      route?.params?.clinicId ||
      activeClinicId ||
      (await AppStorage.getSelectedClinicId());

    if (!clinicId) {
      Alert.alert("Error", "No active clinic found.");
      return false;
    }

    // Sanity check across all working days for cross-clinic conflicts
    for (const day of workingDays) {
      const dayData = workHours[day] || {};
      const slots = [dayData.session1, dayData.session2, dayData.session3];
      for (const slot of slots) {
        if (slot?.start && slot?.end) {
          const cross = checkCrossClinicConflict(day, slot);
          if (cross) {
            Alert.alert(
              "Schedule Conflict",
              `Cannot save: ${cross.dayName} has a slot (${formatTimeToAMPM(slot.start)} - ${formatTimeToAMPM(slot.end)}) that conflicts with ${cross.slotName} (${cross.timeRange}) at "${cross.clinicName}".\n\nA doctor cannot be present at two clinics at the same time.`
            );
            return false;
          }
        }
      }
    }

    const submittedHours = {};
    days.forEach((day) => {
      const dayLower = day.toLowerCase();
      if (!holidaysList.includes(dayLower)) {
        const dayData = workHours[dayLower] || workHours[day] || {};

        const formatSession = (session) => {
          if (session && session.start && session.end) {
            return {
              start: formatToSubmitTime(session.start),
              end: formatToSubmitTime(session.end),
            };
          }
          return {
            start: null,
            end: null,
          };
        };

        submittedHours[dayLower] = {
          session1: formatSession(dayData.session1),
          session2: formatSession(dayData.session2),
          session3: formatSession(dayData.session3),
        };
      } else {
        submittedHours[dayLower] = {
          session1: { start: null, end: null },
          session2: { start: null, end: null },
          session3: { start: null, end: null },
        };
      }
    });

    const payload = {
      clinicId: clinicId,
      workingHours: submittedHours,
    };

    console.log("==========================================");
    console.log("🚀 API ENDPOINT: POST /doctor/submit-working-hours");
    console.log("📦 SUBMIT WORKING HOURS PAYLOAD:", JSON.stringify(payload, null, 2));
    console.log("==========================================");

    try {
      const res = await getPostMethod(
        "/doctor/submit-working-hours",
        payload,
        false
      );

      const isSuccess =
        (res?.status === "success" ||
          res?.statusCode === 200 ||
          res?.status === 200 ||
          res?.success === true) &&
        res?.statusCode !== 400 &&
        res?.statusCode !== 401 &&
        res?.statusCode !== 404 &&
        res?.statusCode !== 500;

      if (isSuccess) {
        CustomMessage(res?.message || "Working hours saved successfully!", "success");
        setHasUnsavedChanges(false);
        setIsEditMode(false);
        return true;
      } else {
        const errorMsg =
          res?.message ||
          res?.data?.message ||
          res?.error ||
          "Failed to save working hours";
        CustomMessage(errorMsg, "danger");
        return false;
      }
    } catch (e) {
      console.error("Save working hours error:", e);
      CustomMessage(e?.message || "An unexpected error occurred while saving.", "danger");
      return false;
    }
  };

  // Back button handler with unsaved changes prompt
  const handleBackPress = useCallback(() => {
    if (hasUnsavedChanges) {
      Alert.alert(
        "Unsaved Changes",
        "You have unsaved changes to your working hours. Would you like to save them before leaving?",
        [
          {
            text: "Discard",
            style: "destructive",
            onPress: () => {
              setHasUnsavedChanges(false);
              if (navigation?.canGoBack()) {
                navigation.goBack();
              } else {
                navigation?.navigate("WorkingHoursList");
              }
            },
          },
          {
            text: "Cancel",
            style: "cancel",
          },
          {
            text: "Save",
            onPress: async () => {
              const success = await onConfirm();
              if (success) {
                if (navigation?.canGoBack()) {
                  navigation.goBack();
                } else {
                  navigation?.navigate("WorkingHoursList");
                }
              }
            },
          },
        ]
      );
      return true;
    }

    if (navigation?.canGoBack()) {
      navigation.goBack();
    } else {
      navigation?.navigate("WorkingHoursList");
    }
    return true;
  }, [hasUnsavedChanges, navigation, onConfirm]);

  const translateDayName = useCallback(
    (dayStr) => {
      if (!dayStr) return "";
      const key = dayStr.trim().toLowerCase();
      const translated = t(`translation.${key}`);
      return translated && translated !== key
        ? translated
        : dayStr.charAt(0).toUpperCase() + dayStr.slice(1);
    },
    [t]
  );

  // Effects
  useEffect(() => {
    const initClinic = async () => {
      const cid =
        route?.params?.clinicId || (await AppStorage.getSelectedClinicId());
      if (cid) setActiveClinicId(cid);
    };
    initClinic();
  }, [route?.params?.clinicId]);

  useEffect(() => {
    getAppVersion().then(setAppVersion);
  }, []);

  useEffect(() => {
    dispatch(getClinicProfileHit());
    fetchWorkingHours();

    const unsubscribe = navigation?.addListener?.("focus", () => {
      dispatch(getClinicProfileHit());
      fetchWorkingHours();
    });
    return unsubscribe;
  }, [navigation, dispatch, fetchWorkingHours]);

  useEffect(() => {
    if (activeClinicId && otherClinics.length > 0) {
      fetchOtherClinicsHours();
    }
  }, [activeClinicId, otherClinics, fetchOtherClinicsHours]);

  useEffect(() => {
    const backAction = () => {
      if (hasUnsavedChanges) {
        handleBackPress();
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [hasUnsavedChanges, handleBackPress]);

  // "Same for weekdays" toggle handler
  const onToggleSwitch = () => {
    const nextState = !isSwitchOn;
    setIsSwitchOn(nextState);
    if (nextState) {
      applySameForWeekdays();
    }
  };

  const applySameForWeekdays = () => {
    const activeWeekdays = workingDays.filter((d) =>
      weekdaysList.includes(d.toLowerCase())
    );
    if (activeWeekdays.length === 0) return;

    // Pick first configured weekday or Monday
    const sourceDay =
      activeWeekdays.find((d) => {
        const dh = workHours[d] || {};
        return dh.session1?.start || dh.session2?.start || dh.session3?.start;
      }) || activeWeekdays[0];

    const sourceData = workHours[sourceDay] || {};

    // Validate that sourceData doesn't conflict with any other clinic on any active weekday
    for (const targetDay of activeWeekdays) {
      if (targetDay === sourceDay) continue;
      const slots = [
        sourceData.session1,
        sourceData.session2,
        sourceData.session3,
      ];
      for (const slot of slots) {
        if (slot?.start && slot?.end) {
          const cross = checkCrossClinicConflict(targetDay, slot);
          if (cross) {
            Alert.alert(
              "Sync Conflict",
              `Cannot sync to ${cross.dayName}: conflicts with ${cross.slotName} (${cross.timeRange}) at "${cross.clinicName}".`
            );
            setIsSwitchOn(false);
            return;
          }
        }
      }
    }

    setWorkHours((prev) => {
      const next = { ...prev };
      activeWeekdays.forEach((day) => {
        next[day] = {
          session1: sourceData.session1
            ? { ...sourceData.session1 }
            : { start: null, end: null },
          session2: sourceData.session2
            ? { ...sourceData.session2 }
            : { start: null, end: null },
          session3: sourceData.session3
            ? { ...sourceData.session3 }
            : { start: null, end: null },
        };
      });
      return next;
    });
    setHasUnsavedChanges(true);
  };

  const getGroupedWorkingDays = (daysList, workHoursData) => {
    if (!daysList || daysList.length === 0) return [];
    const groups = [];
    let currentGroup = [];

    const isSameData = (day1, day2) => {
      const d1 = workHoursData[day1] || {};
      const d2 = workHoursData[day2] || {};
      const s1_1 =
        d1.session1 && d1.session1.start && d1.session1.end
          ? `${d1.session1.start}-${d1.session1.end}`
          : "";
      const s1_2 =
        d1.session2 && d1.session2.start && d1.session2.end
          ? `${d1.session2.start}-${d1.session2.end}`
          : "";
      const s1_3 =
        d1.session3 && d1.session3.start && d1.session3.end
          ? `${d1.session3.start}-${d1.session3.end}`
          : "";
      const s2_1 =
        d2.session1 && d2.session1.start && d2.session1.end
          ? `${d2.session1.start}-${d2.session1.end}`
          : "";
      const s2_2 =
        d2.session2 && d2.session2.start && d2.session2.end
          ? `${d2.session2.start}-${d2.session2.end}`
          : "";
      const s2_3 =
        d2.session3 && d2.session3.start && d2.session3.end
          ? `${d2.session3.start}-${d2.session3.end}`
          : "";
      return s1_1 === s2_1 && s1_2 === s2_2 && s1_3 === s2_3;
    };

    daysList.forEach((day) => {
      if (currentGroup.length === 0) {
        currentGroup.push(day);
      } else {
        const prevDay = currentGroup[currentGroup.length - 1];
        if (isSameData(prevDay, day)) {
          currentGroup.push(day);
        } else {
          groups.push(currentGroup);
          currentGroup = [day];
        }
      }
    });
    if (currentGroup.length > 0) {
      groups.push(currentGroup);
    }

    return groups.map((g) => {
      const startDayName = translateDayName(g[0]);
      const endDayName = translateDayName(g[g.length - 1]);
      const title =
        g.length === 1 ? startDayName : `${startDayName} - ${endDayName}`;
      return {
        title,
        days: g,
        dayData: workHoursData[g[0]] || {},
        primaryDay: g[0],
      };
    });
  };

  const getSlotLabel = (slotKey) => {
    const keyMap = {
      session1: "slot1",
      session2: "slot2",
      session3: "slot3",
    };
    const defaultLabels = {
      session1: "Slot 1",
      session2: "Slot 2",
      session3: "Slot 3",
    };
    const transKey = keyMap[slotKey];
    if (transKey) {
      try {
        const trans = t(`translation.${transKey}`);
        if (
          trans &&
          typeof trans === "string" &&
          !trans.startsWith("translation.") &&
          trans !== `translation.${transKey}`
        ) {
          return trans;
        }
      } catch (e) {
        // fallback
      }
    }
    return defaultLabels[slotKey] || "Slot";
  };

  const renderGroupRow = (groupItem) => {
    const { title, primaryDay, dayData } = groupItem;
    const hasSlot1 =
      dayData?.session1 && dayData?.session1?.start && dayData?.session1?.end;
    const hasSlot2 =
      dayData?.session2 && dayData?.session2?.start && dayData?.session2?.end;
    const hasSlot3 =
      dayData?.session3 && dayData?.session3?.start && dayData?.session3?.end;
    const canAddSlot = !hasSlot1 || !hasSlot2 || !hasSlot3;

    return (
      <View key={title}>
        <View style={styles.workingDayText}>
          <Text
            style={[
              styles.dayTitle,
              { color: isDark ? appColors.white : "#212121" },
            ]}
          >
            {title}
          </Text>
          {renderShiftRow(
            getSlotLabel("session1"),
            dayData?.session1,
            primaryDay,
            "session1"
          )}
          {renderShiftRow(
            getSlotLabel("session2"),
            dayData?.session2,
            primaryDay,
            "session2"
          )}
          {renderShiftRow(
            getSlotLabel("session3"),
            dayData?.session3,
            primaryDay,
            "session3"
          )}

          {canAddSlot && (
            <TouchableOpacity
              onPress={() => {
                setDaySelect(primaryDay);
                setSelectedSlot(null);
                setVisible(true);
              }}
              style={{ marginTop: 8 }}
            >
              <Text style={styles.addSessionText}>
                {t("translation.addClinicSession") || "Add a Clinic Session"}
              </Text>
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.sectionLine} />
      </View>
    );
  };

  const renderShiftRow = (label, shiftData, day, sessionKey) => {
    if (!shiftData?.start || !shiftData?.end) {
      return null;
    }

    const startTime = formatTimeToAMPM(shiftData.start);
    const endTime = formatTimeToAMPM(shiftData.end);

    return (
      <View style={styles.shiftRow}>
        <Text
          style={[
            styles.slotStyle,
            isEditMode ? styles.slotStyleEdit : null,
            isDark && isEditMode ? { color: "#9CA3AF" } : null,
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
        <TouchableOpacity
          onPress={() => {
            if (isEditMode) {
              setSelectedSlot({ day, slot: sessionKey });
              setDaySelect(day);
              setVisible(true);
            }
          }}
          disabled={!isEditMode}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.shiftTimeText,
              { color: isDark ? appColors.white : "#212121" },
              isEditMode && styles.shiftTimeTextSelected,
            ]}
          >
            {startTime} - {endTime}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <ScreenWrapper statusBarColor={effectiveHeaderColor}>
      <View
        style={[
          styles.container,
          { backgroundColor: isDark ? appColors.black : appColors.white },
        ]}
      >
        {/* Top Banner Header (Theme header with visual symmetry) */}
        <View style={{ backgroundColor: effectiveHeaderColor }}>
          <View style={styles.headerTop}>
            <View style={styles.headerTitleContainer}>
              <TouchableOpacity
                onPress={handleBackPress}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.backButton}
              >
                <Image source={imagePath.back} style={styles.backIcon} />
              </TouchableOpacity>
              <Text style={styles.headerTitle} numberOfLines={1}>
                {route?.params?.clinicName ||
                  clinicProfile?.clinicName ||
                  clinicProfile?.name ||
                  "Working Hours"}
              </Text>
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={() => navigation?.navigate("SettingScreen")}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Image source={imagePath.settings} style={styles.settingsIcon} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() =>
                  navigation?.navigate("TabNavigator", {
                    screen: "Display Profile",
                  })
                }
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

          {/* Sub-header Band: Contact us via Mail */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => openSupportEmail()}
            style={{ width: "100%" }}
          >
            <View style={styles.contactUsBanner}>
              <View style={styles.contactInfo}>
                <Text style={styles.contactTitle}>
                  {t("translation.contactUs") ||
                    t("translation.Contact_us") ||
                    "Contact us"}
                </Text>
                <Text style={styles.versionText}>{appVersion}</Text>
              </View>
              <View style={styles.mailIcon}>
                <Image source={imagePath.mail} style={styles.mailImage} />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Switch Row Container: Same for weekdays */}
        <View style={styles.switchRowContainer}>
          <Text
            style={[
              styles.weekdaysText,
              { color: isSwitchOn ? "#EA580C" : "#007AFF" },
            ]}
          >
            {t("translation.sameForWeekdays") || "Same for weekdays"}
          </Text>
          <Switch
            value={isSwitchOn}
            onValueChange={onToggleSwitch}
            disabled={false}
            circleSize={28}
            barHeight={28}
            activeText={""}
            inActiveText={""}
            backgroundActive="#EA580C"
            backgroundInactive="#D1D5DB"
            circleActiveColor={"white"}
            circleInActiveColor={"white"}
            innerCircleStyle={styles.innerCircleStyle}
            switchBorderRadius={28}
          />
        </View>

        {/* Working Days Section Header with Edit / Save button */}
        <View style={styles.sectionHeader}>
          <Text
            style={[
              styles.sectionTitle,
              { color: isDark ? appColors.white : "#212121" },
            ]}
          >
            {t("translation.workingDays") || "Working Days"}
          </Text>
          <TouchableOpacity
            onPress={() => {
              if (isEditMode) {
                // In edit mode, clicking Save submits the update
                onConfirm();
              } else {
                setIsEditMode(true);
              }
            }}
          >
            <Text style={[styles.editText, isEditMode && styles.editTextActive]}>
              {isEditMode
                ? t("translation.save") || "Save"
                : t("translation.edit") || "Edit"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Scrollable Working Days List */}
        <ScrollView
          style={styles.workingDaysScrollView}
          contentContainerStyle={styles.workingDaysScrollContent}
          showsVerticalScrollIndicator={false}
        >
          {getGroupedWorkingDays(workingDays, workHours).map((groupItem) =>
            renderGroupRow(groupItem)
          )}
        </ScrollView>

        {/* Fixed Holidays Section at the Bottom */}
        <View
          style={[
            styles.bottomFixedHolidays,
            { backgroundColor: isDark ? appColors.black : appColors.white },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text
              style={[
                styles.sectionTitle,
                { color: isDark ? appColors.white : "#212121" },
              ]}
            >
              {t("translation.holidays") || "Holidays"}
            </Text>
          </View>
          <View style={styles.holidaysContainer}>
            {groupConsecutiveHolidays(holidaysList).length > 0 ? (
              groupConsecutiveHolidays(holidaysList).map((holidayLabel, idx) => (
                <View style={styles.holidayRow} key={idx}>
                  <Text
                    style={[
                      styles.holidayText,
                      { color: isDark ? appColors.white : "#212121" },
                    ]}
                  >
                    {translateDayName(holidayLabel)}
                  </Text>
                  <Text style={styles.closedText}>
                    {t("translation.closed") || "Closed"}
                  </Text>
                </View>
              ))
            ) : (
              <TouchableOpacity
                style={{ paddingVertical: 18, alignItems: "center" }}
                onPress={() =>
                  navigation.navigate("HolidaySelector", {
                    selectedDaysss: holidaysList,
                    clinicId: activeClinicId,
                    goBack: () => {
                      dispatch(getClinicProfileHit());
                    },
                  })
                }
                activeOpacity={0.7}
              >
                <Text style={styles.declareHolidayText}>
                  {t("translation.tapToDeclareHoliday") ||
                    "Tap to declare a holiday"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      {/* Session Time Picker Modal */}
      <SessionModal
        isVisible={isVisible}
        setVisible={() => {
          setVisible(false);
          setSelectedSlot(null);
        }}
        initialSession={
          isEditMode && selectedSlot
            ? workHours[selectedSlot.day]?.[selectedSlot.slot]
            : null
        }
        onDelete={() => {
          if (!selectedSlot) return;
          const targetDay = selectedSlot.day;
          const targetSlot = selectedSlot.slot;
          const isWeekday = weekdaysList.includes(targetDay.toLowerCase());

          setWorkHours((prev) => {
            const next = { ...prev };
            if (isSwitchOn && isWeekday) {
              const activeWeekdays = workingDays.filter((d) =>
                weekdaysList.includes(d.toLowerCase())
              );
              activeWeekdays.forEach((wd) => {
                const dayObj = { ...(next[wd] || {}) };
                dayObj[targetSlot] = { start: null, end: null };
                next[wd] = dayObj;
              });
            } else {
              const dayObj = { ...(next[targetDay] || {}) };
              dayObj[targetSlot] = { start: null, end: null };
              next[targetDay] = dayObj;
            }
            return next;
          });
          setHasUnsavedChanges(true);
        }}
        setTime={(session) => {
          const currentDayData = workHours[daySelect] || {};
          let targetSlot = null;

          if (isEditMode && selectedSlot && selectedSlot.day === daySelect) {
            targetSlot = selectedSlot.slot;
          } else {
            // Find next available slot up to 3 slots
            if (!currentDayData.session1 || !currentDayData.session1.start) {
              targetSlot = "session1";
            } else if (!currentDayData.session2 || !currentDayData.session2.start) {
              targetSlot = "session2";
            } else if (!currentDayData.session3 || !currentDayData.session3.start) {
              targetSlot = "session3";
            } else {
              Alert.alert(
                "Info",
                "Maximum 3 slots per day reached. Please edit or delete an existing slot."
              );
              return;
            }
          }

          // 1. Internal conflict check on same day
          const internalConflict = checkInternalConflict(
            currentDayData,
            targetSlot,
            session
          );
          if (internalConflict) {
            Alert.alert(
              "Validation Error",
              `This session time conflicts with ${internalConflict.slotName} (${internalConflict.timeRange}) on the same day. Please choose a different time.`
            );
            return;
          }

          // 2. Cross-clinic conflict check (Edge Case 2)
          const crossConflict = checkCrossClinicConflict(daySelect, session);
          if (crossConflict) {
            Alert.alert(
              "Schedule Conflict",
              `This session conflicts with ${crossConflict.slotName} (${crossConflict.timeRange}) at "${crossConflict.clinicName}" on ${crossConflict.dayName}.\n\nA doctor cannot be present at two clinics at the same time.`
            );
            return;
          }

          // 3. If "Same for weekdays" is on, check cross-clinic conflicts for all weekdays
          const isWeekday = weekdaysList.includes(daySelect.toLowerCase());
          if (isSwitchOn && isWeekday) {
            const activeWeekdays = workingDays.filter((d) =>
              weekdaysList.includes(d.toLowerCase())
            );
            for (const wd of activeWeekdays) {
              if (wd === daySelect.toLowerCase()) continue;
              const wdCross = checkCrossClinicConflict(wd, session);
              if (wdCross) {
                Alert.alert(
                  "Schedule Conflict",
                  `Cannot sync to ${wdCross.dayName}: conflicts with ${wdCross.slotName} (${wdCross.timeRange}) at "${wdCross.clinicName}".`
                );
                return;
              }
            }

            setWorkHours((prev) => {
              const next = { ...prev };
              activeWeekdays.forEach((wd) => {
                const dayObj = { ...(next[wd] || {}) };
                dayObj[targetSlot] = session;
                next[wd] = dayObj;
              });
              return next;
            });
          } else {
            setWorkHours((prev) => {
              const next = { ...prev };
              const dayObj = { ...(next[daySelect] || {}) };
              dayObj[targetSlot] = session;
              next[daySelect] = dayObj;
              return next;
            });
          }

          setHasUnsavedChanges(true);
          setVisible(false);
          setSelectedSlot(null);
        }}
      />
    </ScreenWrapper>
  );
};

const groupConsecutiveHolidays = (daysList) => {
  if (!daysList || daysList.length === 0) return [];
  const weekDays = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ];

  const indices = daysList
    .map((day) => weekDays.indexOf(day.toLowerCase()))
    .filter((idx) => idx !== -1)
    .sort((a, b) => a - b);

  if (indices.length === 0) return [];

  const groups = [];
  let currentGroup = [indices[0]];

  for (let i = 1; i < indices.length; i++) {
    const prev = currentGroup[currentGroup.length - 1];
    const curr = indices[i];
    if (curr === prev + 1) {
      currentGroup.push(curr);
    } else {
      groups.push(currentGroup);
      currentGroup = [curr];
    }
  }
  if (currentGroup.length > 0) {
    groups.push(currentGroup);
  }

  return groups.map((g) => {
    const startDay = capitalizeFirstLetter(weekDays[g[0]]);
    if (g.length === 1) {
      return startDay;
    }
    const endDay = capitalizeFirstLetter(weekDays[g[g.length - 1]]);
    return `${startDay} - ${endDay}`;
  });
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appColors.white,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 5,
    height: 64,
    paddingHorizontal: 16,
  },
  headerTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 10,
  },
  backButton: {
    padding: 4,
    marginRight: 6,
  },
  backIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
    tintColor: "#FFFFFF",
  },
  headerTitle: {
    fontSize: textScale(20),
    color: "#FFFFFF",
    fontWeight: "700",
    lineHeight: textScale(28),
    flex: 1,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginRight: 8,
  },
  settingsIcon: {
    width: 22,
    height: 22,
    resizeMode: "contain",
    tintColor: "#FFFFFF",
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
    borderColor: "#FFFFFF",
  },
  profileStatusIndicator: {
    position: "absolute",
    top: -2,
    left: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#22C55E",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  contactUsBanner: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    alignItems: "center",
    height: 56,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingHorizontal: 24,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: textScale(15),
  },
  versionText: {
    color: "rgba(255, 255, 255, 0.85)",
    fontWeight: "400",
    fontSize: textScale(11),
    marginTop: 2,
  },
  mailIcon: {
    width: 38,
    height: 38,
    justifyContent: "center",
    alignItems: "center",
  },
  mailImage: {
    width: 30,
    height: 30,
    resizeMode: "contain",
    tintColor: "#FFFFFF",
  },
  switchRowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 25,
    paddingVertical: 14,
  },
  weekdaysText: {
    color: "#EA580C",
    fontSize: textScale(16),
    fontWeight: "600",
  },
  innerCircleStyle: {
    alignItems: "center",
    justifyContent: "center",
  },
  sectionHeader: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    borderTopColor: "#E5E7EB",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 48,
    paddingHorizontal: 25,
  },
  sectionTitle: {
    fontSize: textScale(18),
    fontWeight: "700",
    color: "#212121",
  },
  editText: {
    fontSize: textScale(16),
    fontWeight: "600",
    color: "#007AFF",
  },
  editTextActive: {
    fontWeight: "700",
    color: "#10B981",
  },
  workingDayText: {
    paddingVertical: 18,
    paddingHorizontal: 25,
  },
  sectionLine: {
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    marginHorizontal: 25,
  },
  dayTitle: {
    fontSize: textScale(18),
    fontWeight: "700",
    color: "#212121",
    marginBottom: 2,
  },
  shiftRow: {
    flexDirection: "row",
    marginTop: 10,
    alignItems: "center",
    minHeight: 28,
  },
  slotStyle: {
    fontSize: textScale(16),
    fontWeight: "600",
    color: "#007AFF",
    width: 65,
  },
  slotStyleEdit: {
    color: "#212121",
  },
  shiftTimeText: {
    marginLeft: 24,
    fontSize: textScale(16),
    fontWeight: "600",
    color: "#212121",
  },
  shiftTimeTextSelected: {
    color: "#007AFF",
    textDecorationLine: "underline",
  },
  addSessionText: {
    paddingTop: 14,
    fontSize: textScale(16),
    fontWeight: "600",
    color: "#007AFF",
  },
  workingDaysScrollView: {
    flex: 1,
  },
  workingDaysScrollContent: {
    paddingBottom: 20,
  },
  bottomFixedHolidays: {
    paddingBottom: Platform.OS === "ios" ? 34 : 20,
    borderTopWidth: 0,
  },
  holidaysContainer: {
    paddingBottom: 10,
  },
  holidayRow: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 25,
  },
  holidayText: {
    fontSize: textScale(16),
    fontWeight: "600",
    color: "#212121",
  },
  closedText: {
    fontSize: textScale(16),
    fontWeight: "600",
    color: "#FF3B30",
  },
  declareHolidayText: {
    fontSize: textScale(16),
    color: "#007AFF",
    fontStyle: "italic",
    textDecorationLine: "underline",
    fontWeight: "600",
  },
});

export default WorkingHours;
