/* @refresh reset */
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Platform,
  Alert,
  Linking,
  NativeModules,
  Share as RNShare,
  ActivityIndicator,
} from "react-native";
import Svg, { Path, Rect, Circle } from "react-native-svg";
import Share from "react-native-share";
import { useAppCommonDataProvider } from "../../navigation/AppCommonDataProvider";
import {
  fetchDoctorCalendarEvents,
  generateIcsContent,
  writeIcsFile,
  saveCalendarSyncMetadata,
} from "../../services/calendarSyncService";

const { CalendarManager } = NativeModules;

// ─── SVG Icons ─────────────────────────────────────────────
const CalendarIcon = ({ size = 20, color = "#2563EB" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="3" y="4" width="18" height="18" rx="4" stroke={color} strokeWidth="2" />
    <Path d="M16 2V6M8 2V6M3 10H21" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

const CloseIcon = ({ size = 18, color = "#475569" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M18 6L6 18M6 6L18 18" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
  </Svg>
);

const ChevronIcon = ({ size = 18, color = "#94A3B8" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M9 18L15 12L9 6" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const DownloadIcon = ({ size = 20, color = "#FFFFFF" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 3V15M12 15L7 10M12 15L17 10M4 19H20"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ShareIcon = ({ size = 20, color = "#FFFFFF" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="18" cy="5" r="3" stroke={color} strokeWidth="2" />
    <Circle cx="6" cy="12" r="3" stroke={color} strokeWidth="2" />
    <Circle cx="18" cy="19" r="3" stroke={color} strokeWidth="2" />
    <Path d="M8.59 13.51L15.42 17.49M15.41 6.51L8.59 10.49" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

const InfoIcon = ({ size = 16, color = "#2563EB" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
    <Path d="M12 16V12M12 8H12.01" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
  </Svg>
);

const AppleIcon = ({ size = 22, color = "#FFFFFF" }) => (
  <Svg width={size} height={size} viewBox="0 0 170 170">
    <Path
      fill={color}
      d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.7-3.04-7.69-7.79-11.97-14.24-5.87-8.8-10.43-18.7-13.68-29.7-3.26-11-4.89-21.75-4.89-32.25 0-14.12 3.59-25.75 10.77-34.88 7.18-9.13 16.3-13.82 27.35-14.07 4.56 0 9.8 1.25 15.72 3.75 5.92 2.5 9.8 3.8 11.64 3.91 1.52-.11 5.54-1.46 12.06-4.04 6.52-2.58 11.96-3.75 16.32-3.52 12.39.65 22.38 5.16 29.97 13.53-10.87 6.52-16.19 15.65-15.97 27.38.22 9.13 3.75 16.95 10.6 23.47 6.85 6.52 15 10.21 24.45 11.08-2.17 6.52-4.89 13.04-8.15 19.56zM119.22 31.8c0-7.17 2.61-13.8 7.82-19.9 5.22-6.09 11.74-9.9 19.56-11.41.22 1.3.33 2.5.33 3.59 0 7.17-2.67 13.91-8.01 20.21-5.34 6.3-11.92 10.16-19.7 11.58-.11-1.3-.11-2.4-.11-3.69z"
    />
  </Svg>
);

const GoogleIcon = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Path fill="#4285F4" d="M38 4H10C6.69 4 4 6.69 4 10v28c0 3.31 2.69 6 6 6h28c3.31 0 6-2.69 6-6V10c0-3.31-2.69-6-6-6z" />
    <Path fill="#FFF" d="M35 15H13v20h22V15z" />
    <Path fill="#EA4335" d="M38 4H10C6.69 4 4 6.69 4 10v4h40v-4c0-3.31-2.69-6-6-6z" />
    <Circle fill="#FBBC05" cx="12" cy="9" r="2" />
    <Circle fill="#34A853" cx="36" cy="9" r="2" />
    <Path
      fill="#4285F4"
      d="M21.5 28.5c-.83 0-1.5-.67-1.5-1.5v-6c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v6c0 .83-.67 1.5-1.5 1.5z"
    />
    <Path
      fill="#4285F4"
      d="M27.5 32.5c-.83 0-1.5-.67-1.5-1.5v-10c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v10c0 .83-.67 1.5-1.5 1.5z"
    />
  </Svg>
);

// ─── Component ─────────────────────────────────────────────
const CalendarSyncModal = ({
  visible,
  onClose,
  doctorId,
  doctorName,
  events: propEvents = [],
}) => {
  const { colorScheme } = useAppCommonDataProvider();
  const isDarkMode = colorScheme === "dark" || colorScheme === "justDark";
  const [syncingType, setSyncingType] = useState(null);
  const isSyncing = Boolean(syncingType);
  const isAndroid = Platform.OS === "android";

  const getEvents = async () => {
    if (propEvents && propEvents.length > 0) {
      return propEvents;
    }
    return await fetchDoctorCalendarEvents();
  };

  const handleSyncApple = async () => {
    try {
      setSyncingType("apple");

      // 1. Request native Calendar permission so iOS shows the Full Access prompt
      if (CalendarManager && typeof CalendarManager.requestCalendarPermission === "function") {
        try {
          const granted = await CalendarManager.requestCalendarPermission();
          if (!granted) {
            Alert.alert(
              "Calendar Permission Required",
              "Please allow MePay Doctor full access to Calendars in iPhone Settings to sync your appointments.",
              [
                { text: "Cancel", style: "cancel" },
                { text: "Open Settings", onPress: () => Linking.openSettings() },
              ]
            );
            return;
          }
        } catch (permErr) {
          console.log("[CalendarSyncModal] requestCalendarPermission error:", permErr);
        }
      }

      const events = await getEvents();

      // 2. Try native CalendarManager (EventKit) to directly sync events
      if (CalendarManager && typeof CalendarManager.syncEventsToCalendar === "function") {
        try {
          const result = await CalendarManager.syncEventsToCalendar(events || []);
          const count = result?.syncedCount ?? (events?.length || 0);

          await saveCalendarSyncMetadata({
            provider: "apple",
            lastSyncedAt: new Date().toISOString(),
            eventsCount: count,
          });

          Alert.alert(
            "Calendar Sync Successful! 📅",
            `${count} doctor consultations and clinic sessions have been synchronized directly to your Apple Calendar!`,
            [
              { text: "Done", style: "cancel", onPress: onClose },
              {
                text: "Open Apple Calendar",
                onPress: () => {
                  onClose();
                  Linking.openURL("calshow:").catch(() => {});
                },
              },
            ]
          );
          return;
        } catch (nativeErr) {
          console.log("[CalendarSyncModal] Native sync fallback to .ics:", nativeErr);
        }
      }

      // 3. Fallback: Export and open Apple Calendar import sheet via Share
      if (events && events.length > 0) {
        const filePath = await writeIcsFile(events);
        onClose();
        await Share.open({
          url: `file://${filePath}`,
          type: "text/calendar",
          subject: "Sync to Apple Calendar",
          failOnCancel: false,
        });

        await saveCalendarSyncMetadata({
          provider: "apple",
          lastSyncedAt: new Date().toISOString(),
          eventsCount: events.length,
        });
      } else {
        Alert.alert(
          "Calendar Sync",
          "No upcoming doctor appointments or clinic sessions found to sync."
        );
      }
    } catch (err) {
      console.log("handleSyncApple error:", err);
      Alert.alert("Apple Calendar", err?.message || "Failed to sync with Apple Calendar.");
    } finally {
      setSyncingType(null);
    }
  };

  const handleSyncGoogle = async () => {
    try {
      setSyncingType("google");
      const events = await getEvents();
      if (!events || events.length === 0) {
        Alert.alert(
          "Calendar Sync",
          "No upcoming doctor appointments or clinic sessions found to sync."
        );
        return;
      }

      const filePath = await writeIcsFile(events);
      onClose();
      try {
        await Share.open({
          url: `file://${filePath}`,
          type: "text/calendar",
          title: "Import to Google Calendar",
          failOnCancel: false,
        });
      } catch {
        Linking.openURL("https://calendar.google.com/calendar/r").catch(() => {});
      }

      await saveCalendarSyncMetadata({
        provider: "google",
        lastSyncedAt: new Date().toISOString(),
        eventsCount: events.length,
      });
    } catch (err) {
      console.log("handleSyncGoogle error:", err);
      Alert.alert("Google Calendar", err?.message || "Could not sync with Google Calendar.");
    } finally {
      setSyncingType(null);
    }
  };

  const handleSyncNativeCalendar = async () => {
    if (isAndroid) {
      await handleSyncGoogle();
    } else {
      await handleSyncApple();
    }
  };

  const handleExportICS = async () => {
    try {
      setSyncingType("ics");
      const events = await getEvents();
      if (!events || events.length === 0) {
        Alert.alert("Calendar Export", "No appointments or sessions found to export.");
        return;
      }

      const icsString = generateIcsContent(events);
      if (CalendarManager && typeof CalendarManager.exportICSToFiles === "function") {
        onClose();
        await CalendarManager.exportICSToFiles(icsString, "MePay_Doctor_Schedule.ics");
        return;
      }

      const filePath = await writeIcsFile(events);
      onClose();
      await Share.open({
        url: `file://${filePath}`,
        type: "text/calendar",
        title: "Export Schedule File (.ics)",
        subject: "MePay Doctor Schedule",
        failOnCancel: false,
      });
    } catch (err) {
      console.log("handleExportICS error:", err);
      Alert.alert("Export Error", err?.message || "Could not export calendar file.");
    } finally {
      setSyncingType(null);
    }
  };

  const handleShare = async () => {
    try {
      const events = await getEvents();
      const count = events?.length || 0;
      onClose();
      await RNShare.share({
        title: "MePay Doctor Calendar Sync",
        message: `📅 MePay Doctor Calendar Sync\n\n${count} scheduled doctor consultations & clinic sessions are synchronized.\n\nKeep your appointments up-to-date with Apple Calendar & Google Calendar on MePay Doctor.`,
      });
    } catch (err) {
      console.log("handleShare error:", err);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop}>
          <TouchableWithoutFeedback>
            <View
              style={[
                styles.modalCard,
                {
                  backgroundColor: isDarkMode ? "#1E293B" : "#FFFFFF",
                  borderColor: isDarkMode
                    ? "rgba(255, 255, 255, 0.12)"
                    : "rgba(0, 0, 0, 0.08)",
                },
              ]}
            >
              {/* Header */}
              <View style={styles.headerRow}>
                <View style={styles.headerTitleRow}>
                  <View
                    style={[
                      styles.iconCircle,
                      { backgroundColor: isDarkMode ? "#1E3A8A" : "#EFF6FF" },
                    ]}
                  >
                    <CalendarIcon size={20} color="#2563EB" />
                  </View>
                  <View style={styles.headerTextWrapper}>
                    <Text
                      style={[
                        styles.modalTitle,
                        { color: isDarkMode ? "#FFFFFF" : "#0F172A" },
                      ]}
                    >
                      Calendar Sync
                    </Text>
                    <Text
                      style={[
                        styles.modalSubtitle,
                        { color: isDarkMode ? "#94A3B8" : "#64748B" },
                      ]}
                      numberOfLines={2}
                    >
                      Keep all appointments & events automatically synced
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  onPress={onClose}
                  hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                  style={[
                    styles.closeBtn,
                    {
                      backgroundColor: isDarkMode
                        ? "rgba(255, 255, 255, 0.08)"
                        : "#F1F5F9",
                    },
                  ]}
                >
                  <CloseIcon size={16} color={isDarkMode ? "#CBD5E1" : "#475569"} />
                </TouchableOpacity>
              </View>

              {/* Status Badge */}
              <View
                style={[
                  styles.syncBadge,
                  {
                    backgroundColor: isDarkMode
                      ? "rgba(16, 185, 129, 0.15)"
                      : "rgba(16, 185, 129, 0.08)",
                    borderColor: isDarkMode
                      ? "rgba(16, 185, 129, 0.3)"
                      : "rgba(16, 185, 129, 0.2)",
                  },
                ]}
              >
                <View style={styles.syncPulseDot} />
                <Text style={styles.syncBadgeText}>
                  {isAndroid
                    ? "Live Calendar Sync Protocol (Google & Phone)"
                    : "Live Calendar Sync Protocol (Apple & Google)"}
                </Text>
              </View>

              {/* Primary Native Calendar Option */}
              {isAndroid ? (
                /* Android Option 1: Google / Phone Calendar */
                <TouchableOpacity
                  style={[
                    styles.syncOptionCard,
                    {
                      backgroundColor: isDarkMode
                        ? "rgba(255, 255, 255, 0.04)"
                        : "#F8FAFC",
                      borderColor: isDarkMode
                        ? "rgba(255, 255, 255, 0.08)"
                        : "#E2E8F0",
                    },
                  ]}
                  onPress={handleSyncNativeCalendar}
                  activeOpacity={0.75}
                  disabled={isSyncing}
                >
                  <View
                    style={[
                      styles.platformIconCircle,
                      { backgroundColor: "#EA4335" },
                    ]}
                  >
                    <GoogleIcon size={20} />
                  </View>
                  <View style={styles.optionTextContainer}>
                    <View style={styles.optionTitleRow}>
                      <Text
                        style={[
                          styles.optionTitle,
                          { color: isDarkMode ? "#F8FAFC" : "#0F172A" },
                        ]}
                      >
                        Google / Phone Calendar
                      </Text>
                      <View style={styles.nativeBadge}>
                        <Text style={styles.nativeBadgeText}>1-Tap</Text>
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.optionDesc,
                        { color: isDarkMode ? "#94A3B8" : "#64748B" },
                      ]}
                    >
                      Sync appointments & schedule directly to your Android calendar
                    </Text>
                  </View>
                  {syncingType === "google" ? (
                    <ActivityIndicator size="small" color="#EA4335" />
                  ) : (
                    <ChevronIcon size={18} color={isDarkMode ? "#64748B" : "#94A3B8"} />
                  )}
                </TouchableOpacity>
              ) : (
                /* iOS Option 1: Apple Calendar (iOS) */
                <TouchableOpacity
                  style={[
                    styles.syncOptionCard,
                    {
                      backgroundColor: isDarkMode
                        ? "rgba(255, 255, 255, 0.04)"
                        : "#F8FAFC",
                      borderColor: isDarkMode
                        ? "rgba(255, 255, 255, 0.08)"
                        : "#E2E8F0",
                    },
                  ]}
                  onPress={handleSyncApple}
                  activeOpacity={0.75}
                  disabled={isSyncing}
                >
                  <View
                    style={[
                      styles.platformIconCircle,
                      { backgroundColor: "#000000" },
                    ]}
                  >
                    <AppleIcon size={22} color="#FFFFFF" />
                  </View>
                  <View style={styles.optionTextContainer}>
                    <View style={styles.optionTitleRow}>
                      <Text
                        style={[
                          styles.optionTitle,
                          { color: isDarkMode ? "#F8FAFC" : "#0F172A" },
                        ]}
                      >
                        Apple Calendar (iOS)
                      </Text>
                      <View style={styles.nativeBadge}>
                        <Text style={styles.nativeBadgeText}>1-Tap</Text>
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.optionDesc,
                        { color: isDarkMode ? "#94A3B8" : "#64748B" },
                      ]}
                    >
                      Sync doctor appointments & clinic sessions on iOS
                    </Text>
                  </View>
                  {syncingType === "apple" ? (
                    <ActivityIndicator size="small" color="#000000" />
                  ) : (
                    <ChevronIcon size={18} color={isDarkMode ? "#64748B" : "#94A3B8"} />
                  )}
                </TouchableOpacity>
              )}

              {/* Option 2: Export Schedule File (.ics) */}
              <TouchableOpacity
                style={[
                  styles.syncOptionCard,
                  {
                    backgroundColor: isDarkMode
                      ? "rgba(255, 255, 255, 0.04)"
                      : "#F8FAFC",
                    borderColor: isDarkMode
                      ? "rgba(255, 255, 255, 0.08)"
                      : "#E2E8F0",
                  },
                ]}
                onPress={handleExportICS}
                activeOpacity={0.75}
                disabled={isSyncing}
              >
                <View
                  style={[
                    styles.platformIconCircle,
                    { backgroundColor: "#059669" },
                  ]}
                >
                  <DownloadIcon size={20} color="#FFFFFF" />
                </View>
                <View style={styles.optionTextContainer}>
                  <Text
                    style={[
                      styles.optionTitle,
                      { color: isDarkMode ? "#F8FAFC" : "#0F172A" },
                    ]}
                  >
                    Export Schedule File (.ics)
                  </Text>
                  <Text
                    style={[
                      styles.optionDesc,
                      { color: isDarkMode ? "#94A3B8" : "#64748B" },
                    ]}
                  >
                    Open with Google Calendar, Outlook, Apple Calendar or share
                  </Text>
                </View>
                {syncingType === "ics" ? (
                  <ActivityIndicator size="small" color="#059669" />
                ) : (
                  <ChevronIcon size={18} color={isDarkMode ? "#64748B" : "#94A3B8"} />
                )}
              </TouchableOpacity>

              {/* Option 3: Additional Platform / Share */}
              {isAndroid ? (
                /* Android Option 3: Share Link / Schedule */
                <TouchableOpacity
                  style={[
                    styles.syncOptionCard,
                    {
                      backgroundColor: isDarkMode
                        ? "rgba(255, 255, 255, 0.04)"
                        : "#F8FAFC",
                      borderColor: isDarkMode
                        ? "rgba(255, 255, 255, 0.08)"
                        : "#E2E8F0",
                    },
                  ]}
                  onPress={handleShare}
                  activeOpacity={0.75}
                  disabled={isSyncing}
                >
                  <View
                    style={[
                      styles.platformIconCircle,
                      { backgroundColor: "#2563EB" },
                    ]}
                  >
                    <ShareIcon size={20} color="#FFFFFF" />
                  </View>
                  <View style={styles.optionTextContainer}>
                    <Text
                      style={[
                        styles.optionTitle,
                        { color: isDarkMode ? "#F8FAFC" : "#0F172A" },
                      ]}
                    >
                      Share Calendar Link
                    </Text>
                    <Text
                      style={[
                        styles.optionDesc,
                        { color: isDarkMode ? "#94A3B8" : "#64748B" },
                      ]}
                    >
                      Share calendar schedule details via WhatsApp, SMS or Email
                    </Text>
                  </View>
                  <ChevronIcon size={18} color={isDarkMode ? "#64748B" : "#94A3B8"} />
                </TouchableOpacity>
              ) : (
                /* iOS Option 3: Google Calendar */
                <TouchableOpacity
                  style={[
                    styles.syncOptionCard,
                    {
                      backgroundColor: isDarkMode
                        ? "rgba(255, 255, 255, 0.04)"
                        : "#F8FAFC",
                      borderColor: isDarkMode
                        ? "rgba(255, 255, 255, 0.08)"
                        : "#E2E8F0",
                    },
                  ]}
                  onPress={handleSyncGoogle}
                  activeOpacity={0.75}
                  disabled={isSyncing}
                >
                  <View
                    style={[
                      styles.platformIconCircle,
                      { backgroundColor: "#EA4335" },
                    ]}
                  >
                    <GoogleIcon size={20} />
                  </View>
                  <View style={styles.optionTextContainer}>
                    <Text
                      style={[
                        styles.optionTitle,
                        { color: isDarkMode ? "#F8FAFC" : "#0F172A" },
                      ]}
                    >
                      Google Calendar
                    </Text>
                    <Text
                      style={[
                        styles.optionDesc,
                        { color: isDarkMode ? "#94A3B8" : "#64748B" },
                      ]}
                    >
                      Sync appointments & schedule on Google Calendar & Web
                    </Text>
                  </View>
                  {syncingType === "google" ? (
                    <ActivityIndicator size="small" color="#EA4335" />
                  ) : (
                    <ChevronIcon size={18} color={isDarkMode ? "#64748B" : "#94A3B8"} />
                  )}
                </TouchableOpacity>
              )}

              {/* Info Footer */}
              <View
                style={[
                  styles.infoFooter,
                  {
                    backgroundColor: isDarkMode
                      ? "rgba(37, 99, 235, 0.12)"
                      : "#F0F7FF",
                    borderColor: isDarkMode
                      ? "rgba(96, 165, 250, 0.2)"
                      : "#DBEAFE",
                  },
                ]}
              >
                <View style={styles.infoIconWrapper}>
                  <InfoIcon size={16} color={isDarkMode ? "#60A5FA" : "#2563EB"} />
                </View>
                <Text
                  style={[
                    styles.infoFooterText,
                    {
                      color: isDarkMode ? "#93C5FD" : "#1E40AF",
                    },
                  ]}
                >
                  All doctor appointments, clinic consultations, and schedule events in MePay Doctor will synchronize directly with your calendar.
                </Text>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    flex: 1,
  },
  headerTextWrapper: {
    marginLeft: 12,
    flex: 1,
    paddingRight: 6,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  modalSubtitle: {
    fontSize: 12,
    fontWeight: "400",
    lineHeight: 16,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
    marginTop: 2,
  },
  syncBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginBottom: 16,
  },
  syncPulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
    marginRight: 8,
  },
  syncBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#10B981",
  },
  syncOptionCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  platformIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  optionTextContainer: {
    flex: 1,
    marginLeft: 12,
    marginRight: 6,
  },
  optionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  optionDesc: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  nativeBadge: {
    backgroundColor: "#10B981",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    marginLeft: 6,
  },
  nativeBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
  infoFooter: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    marginTop: 4,
  },
  infoIconWrapper: {
    marginTop: 1,
  },
  infoFooterText: {
    fontSize: 11.5,
    lineHeight: 16.5,
    flex: 1,
    marginLeft: 8,
  },
});

export default CalendarSyncModal;
