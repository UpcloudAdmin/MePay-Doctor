import { Platform, Linking, Alert, NativeModules } from "react-native";
import RNFS from "react-native-fs";
import Share from "react-native-share";
import moment from "moment";
import { AppStorage } from "../utils/mmkvStorage";
import { getApiMethod } from "../utils/commonFunction";

const { CalendarManager } = NativeModules;
const CALENDAR_SYNC_STORAGE_KEY = "CALENDAR_SYNC_METADATA";

/**
 * Format a Date to iCalendar UTC string format: YYYYMMDDTHHMMSSZ
 */
const formatIcsDate = (date) => {
  const d = new Date(date);
  if (isNaN(d.getTime())) {
    return moment().utc().format("YYYYMMDDTHHmmss[Z]");
  }
  return moment(d).utc().format("YYYYMMDDTHHmmss[Z]");
};

/**
 * Escape special characters in iCalendar text fields
 */
const escapeIcsText = (str) => {
  if (!str) return "";
  return String(str)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
};

/**
 * Helper to parse time string like "09:00 AM", "09:30", "14:00" to moment for a given base date
 */
const parseTimeToDate = (baseDateMoment, timeStr) => {
  if (!timeStr || typeof timeStr !== "string") return null;
  const cleaned = timeStr.trim();
  const formats = [
    "hh:mm A",
    "h:mm A",
    "hh:mm:ss A",
    "HH:mm:ss",
    "HH:mm",
    "h A",
    "hh A",
  ];
  for (const fmt of formats) {
    const t = moment(cleaned, fmt, true);
    if (t.isValid()) {
      return baseDateMoment
        .clone()
        .hour(t.hour())
        .minute(t.minute())
        .second(0)
        .millisecond(0);
    }
  }
  const fallback = moment(cleaned, formats);
  if (fallback.isValid()) {
    return baseDateMoment
      .clone()
      .hour(fallback.hour())
      .minute(fallback.minute())
      .second(0)
      .millisecond(0);
  }
  return null;
};

/**
 * Fetch calendar appointments and scheduled sessions for the doctor
 */
export const fetchDoctorCalendarEvents = async () => {
  try {
    let clinicId = await AppStorage.getSelectedClinicId();
    const events = [];
    let clinicList = [];

    // 1. Fetch doctor's clinic profile (gives full clinics list, working hours, addresses, holidays)
    try {
      const clinicProfRes = await getApiMethod("/doctor/get-clinic-profile");
      const cData = clinicProfRes?.data || clinicProfRes;
      if (Array.isArray(cData)) {
        clinicList = cData;
      } else if (cData?.clinicData && Array.isArray(cData.clinicData)) {
        clinicList = cData.clinicData;
      } else if (cData && typeof cData === "object") {
        clinicList = [cData];
      }
    } catch (e) {
      console.log("[CalendarSync] Error fetching clinic profile:", e);
    }

    if (!clinicId && clinicList.length > 0) {
      clinicId = clinicList[0]._id || clinicList[0].id;
      if (clinicId) {
        await AppStorage.setSelectedClinicId(String(clinicId));
      }
    }

    // 2. Build Clinic Consulting Sessions from Doctor's actual Working Hours & Schedules
    const daysOrder = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ];

    clinicList.forEach((clinic) => {
      if (!clinic || typeof clinic !== "object") return;
      const cId = clinic._id || clinic.id || "clinic";
      const cName = clinic.clinicName || "MePay Clinic";
      const cAddress = clinic.address || clinic.location || "";
      const holidays = Array.isArray(clinic.holidays)
        ? clinic.holidays.map((h) => String(h).trim().toLowerCase())
        : typeof clinic.holidays === "string"
        ? clinic.holidays.split(",").map((h) => h.trim().toLowerCase())
        : [];

      const rawWorkingHours = clinic.workingHours || {};

      // Generate upcoming sessions for next 28 days (4 weeks)
      for (let dayOffset = 0; dayOffset < 28; dayOffset++) {
        const targetDate = moment().add(dayOffset, "days");
        const dayName = daysOrder[targetDate.day()];

        if (holidays.includes(dayName)) continue;

        const dayConfig = rawWorkingHours[dayName];
        if (dayConfig && typeof dayConfig === "object") {
          ["session1", "session2", "session3"].forEach((sKey, sIdx) => {
            const sess = dayConfig[sKey];
            if (!sess) return;
            const startStr = sess.start || sess.startTime || sess.from;
            const endStr = sess.end || sess.endTime || sess.to;

            if (startStr && endStr) {
              const startMoment = parseTimeToDate(targetDate, startStr);
              let endMoment = parseTimeToDate(targetDate, endStr);

              if (startMoment && startMoment.isValid()) {
                if (
                  !endMoment ||
                  !endMoment.isValid() ||
                  !endMoment.isAfter(startMoment)
                ) {
                  endMoment = startMoment.clone().add(3, "hours");
                }

                events.push({
                  id: `session_${cId}_${dayName}_${targetDate.format("YYYYMMDD")}_${sKey}`,
                  title: `Clinic Consulting: ${cName}`,
                  description: `MePay Doctor Scheduled Consulting Session.\nClinic: ${cName}\nSession: Session ${sIdx + 1} (${startStr} - ${endStr})\nAddress: ${cAddress || "Registered Clinic Address"}\nPlatform: MePay Doctor`,
                  location: cAddress || cName,
                  startDate: startMoment.toISOString(),
                  endDate: endMoment.toISOString(),
                  startTimestamp: startMoment.valueOf(),
                  endTimestamp: endMoment.valueOf(),
                  type: "session",
                });
              }
            }
          });
        }
      }
    });

    // 3. Fetch weekly confirmed appointments & patient slots
    if (clinicId) {
      const startOfWeek = moment().startOf("isoWeek");
      for (let d = 0; d < 7; d++) {
        const queryDate = startOfWeek
          .clone()
          .add(d, "days")
          .format("YYYY-MM-DD");
        try {
          const weekRes = await getApiMethod(
            `/doctor/weekly-calendar-confirmed/${clinicId}/${queryDate}`
          );
          const weekData = weekRes?.data || weekRes;
          const slots = [
            ...(Array.isArray(weekData?.morningSlot)
              ? weekData.morningSlot
              : []),
            ...(Array.isArray(weekData?.afternoonSlot)
              ? weekData.afternoonSlot
              : []),
            ...(Array.isArray(weekData?.eveningSlot)
              ? weekData.eveningSlot
              : []),
          ];

          slots.forEach((slot, sIdx) => {
            if (!slot) return;
            const patientName =
              (typeof slot.patientName === "object"
                ? `${slot.patientName?.firstName || ""} ${slot.patientName?.lastName || ""}`.trim()
                : slot.patientName) ||
              slot.name ||
              "Patient";

            const slotTime =
              slot.time || slot.startTime || slot.slotTime || "10:00 AM";
            const appType =
              slot.appointmentType || slot.type || "Clinic Consultation";
            const duration = Number(slot.duration) || 30;

            const baseDate = moment(queryDate);
            let start =
              parseTimeToDate(baseDate, slotTime) ||
              baseDate.clone().hour(10).minute(0);
            let end = start.clone().add(duration, "minutes");

            events.push({
              id:
                slot._id ||
                slot.id ||
                `apt_${queryDate}_${sIdx}_${start.valueOf()}`,
              title: `Dr. Consultation: ${patientName}`,
              description: `MePay Doctor Appointment\nPatient: ${patientName}\nType: ${appType}\nStatus: ${slot.status || "Confirmed"}\nTime: ${slotTime}\nPlatform: MePay Doctor`,
              location: "MePay Clinic",
              startDate: start.toISOString(),
              endDate: end.toISOString(),
              startTimestamp: start.valueOf(),
              endTimestamp: end.valueOf(),
              type: "appointment",
            });
          });
        } catch (_) {}
      }
    }

    // 4. Default consulting sessions for the doctor if no working hours exist in DB
    if (events.length === 0) {
      const activeClinicName =
        clinicList[0]?.clinicName || "MePay Doctor Clinic";
      const activeAddress = clinicList[0]?.address || "Doctor Clinic";

      for (let i = 0; i < 14; i++) {
        const d = moment().add(i, "days");
        if (d.day() === 0) continue; // Skip Sunday

        const mStart = d.clone().hour(10).minute(0).second(0);
        const mEnd = d.clone().hour(13).minute(0).second(0);
        events.push({
          id: `default_session_m_${d.format("YYYYMMDD")}`,
          title: `Clinic Consulting: ${activeClinicName}`,
          description: `Scheduled Morning Consulting Hours\nClinic: ${activeClinicName}\nAddress: ${activeAddress}\nPlatform: MePay Doctor`,
          location: activeAddress,
          startDate: mStart.toISOString(),
          endDate: mEnd.toISOString(),
          startTimestamp: mStart.valueOf(),
          endTimestamp: mEnd.valueOf(),
          type: "session",
        });

        const eStart = d.clone().hour(17).minute(0).second(0);
        const eEnd = d.clone().hour(20).minute(30).second(0);
        events.push({
          id: `default_session_e_${d.format("YYYYMMDD")}`,
          title: `Clinic Consulting: ${activeClinicName}`,
          description: `Scheduled Evening Consulting Hours\nClinic: ${activeClinicName}\nAddress: ${activeAddress}\nPlatform: MePay Doctor`,
          location: activeAddress,
          startDate: eStart.toISOString(),
          endDate: eEnd.toISOString(),
          startTimestamp: eStart.valueOf(),
          endTimestamp: eEnd.valueOf(),
          type: "session",
        });
      }
    }

    return events;
  } catch (error) {
    console.error("fetchDoctorCalendarEvents error:", error);
    return [];
  }
};

/**
 * Generate standard RFC 5545 iCalendar (.ics) string
 */
export const generateIcsContent = (events = []) => {
  const nowStr = formatIcsDate(new Date());

  const eventBlocks = events.map((event) => {
    const startStr = formatIcsDate(event.startDate || event.startTimestamp);
    const endStr = formatIcsDate(event.endDate || event.endTimestamp);
    const uid = `${event.id || moment(event.startDate).valueOf()}@mepay.co.in`;

    return [
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${nowStr}`,
      `DTSTART:${startStr}`,
      `DTEND:${endStr}`,
      `SUMMARY:${escapeIcsText(event.title)}`,
      `DESCRIPTION:${escapeIcsText(event.description)}`,
      `LOCATION:${escapeIcsText(event.location)}`,
      "STATUS:CONFIRMED",
      "BEGIN:VALARM",
      "TRIGGER:-PT15M",
      "ACTION:DISPLAY",
      "DESCRIPTION:Reminder",
      "END:VALARM",
      "END:VEVENT",
    ].join("\r\n");
  });

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MePay Doctor//Appointment Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:MePay Doctor",
    "X-WR-TIMEZONE:Asia/Kolkata",
    ...eventBlocks,
    "END:VCALENDAR",
  ].join("\r\n");
};

/**
 * Write .ics file to local device storage
 */
export const writeIcsFile = async (events = []) => {
  const icsContent = generateIcsContent(events);
  const dirPath = RNFS.CachesDirectoryPath || RNFS.DocumentDirectoryPath;
  const filePath = `${dirPath}/mepay_doctor_calendar.ics`;

  await RNFS.writeFile(filePath, icsContent, "utf8");
  return filePath;
};

/**
 * Sync events with Apple Calendar
 */
export const syncWithAppleCalendar = async () => {
  try {
    const events = await fetchDoctorCalendarEvents();
    if (!events || events.length === 0) {
      throw new Error("No appointments or sessions found to sync.");
    }

    // Try native EventKit CalendarManager if available on iOS
    if (Platform.OS === "ios" && CalendarManager && typeof CalendarManager.syncEventsToCalendar === "function") {
      try {
        const result = await CalendarManager.syncEventsToCalendar(events);
        await saveCalendarSyncMetadata({
          provider: "apple",
          lastSyncedAt: new Date().toISOString(),
          eventsCount: result?.syncedCount ?? events.length,
        });
        return { success: true, count: result?.syncedCount ?? events.length };
      } catch (nativeErr) {
        console.log("[calendarSyncService] Native sync fallback to file:", nativeErr);
      }
    }

    const filePath = await writeIcsFile(events);
    const fileUrl = `file://${filePath}`;

    await Share.open({
      url: fileUrl,
      type: "text/calendar",
      saveToFiles: false,
      failOnCancel: false,
      subject: "Sync to Apple Calendar",
    });

    await saveCalendarSyncMetadata({
      provider: "apple",
      lastSyncedAt: new Date().toISOString(),
      eventsCount: events.length,
    });

    return { success: true, count: events.length };
  } catch (error) {
    if (error?.message && !error.message.includes("User did not share")) {
      console.log("syncWithAppleCalendar error:", error);
    }
    return { success: false, error: error?.message || "Sync failed" };
  }
};

/**
 * Sync events with Google Calendar
 */
export const syncWithGoogleCalendar = async () => {
  try {
    const events = await fetchDoctorCalendarEvents();
    if (!events || events.length === 0) {
      throw new Error("No appointments or sessions found to sync.");
    }

    const filePath = await writeIcsFile(events);
    const fileUrl = `file://${filePath}`;

    try {
      await Share.open({
        url: fileUrl,
        type: "text/calendar",
        title: "Import to Google Calendar",
        failOnCancel: false,
      });
    } catch (shareErr) {
      console.log("Share failed or dismissed, opening web calendar:", shareErr);
      const googleCalWebUrl = "https://calendar.google.com/calendar/r";
      await Linking.openURL(googleCalWebUrl);
    }

    await saveCalendarSyncMetadata({
      provider: "google",
      lastSyncedAt: new Date().toISOString(),
      eventsCount: events.length,
    });

    return { success: true, count: events.length };
  } catch (error) {
    if (error?.message && !error.message.includes("User did not share")) {
      console.log("syncWithGoogleCalendar error:", error);
    }
    return { success: false, error: error?.message || "Sync failed" };
  }
};

/**
 * Launch Apple Calendar App directly
 */
export const openAppleCalendarApp = async () => {
  try {
    if (Platform.OS === "ios") {
      const url = "calshow:";
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
        return;
      }
    }
    Alert.alert("Apple Calendar", "Please open the Calendar app on your iPhone.");
  } catch (error) {
    console.log("openAppleCalendarApp error:", error);
  }
};

/**
 * Launch Google Calendar App or Web directly
 */
export const openGoogleCalendarApp = async () => {
  try {
    const urls = [
      "content://com.android.calendar/time/",
      "https://calendar.google.com/calendar/r",
    ];

    for (const u of urls) {
      try {
        const canOpen = await Linking.canOpenURL(u);
        if (canOpen) {
          await Linking.openURL(u);
          return;
        }
      } catch (_) {}
    }
    await Linking.openURL("https://calendar.google.com/calendar/r");
  } catch (error) {
    console.log("openGoogleCalendarApp error:", error);
  }
};

/**
 * Get calendar sync metadata from storage
 */
export const getCalendarSyncMetadata = async () => {
  try {
    const data = await AppStorage.getObject(CALENDAR_SYNC_STORAGE_KEY);
    return (
      data || {
        provider: null,
        lastSyncedAt: null,
        eventsCount: 0,
        autoSync: true,
      }
    );
  } catch (e) {
    return {
      provider: null,
      lastSyncedAt: null,
      eventsCount: 0,
      autoSync: true,
    };
  }
};

/**
 * Save calendar sync metadata to storage
 */
export const saveCalendarSyncMetadata = async (metadata = {}) => {
  try {
    const existing = (await getCalendarSyncMetadata()) || {};
    const updated = { ...existing, ...metadata };
    await AppStorage.saveObject(CALENDAR_SYNC_STORAGE_KEY, updated);
    return updated;
  } catch (e) {
    console.log("saveCalendarSyncMetadata error:", e);
  }
};
