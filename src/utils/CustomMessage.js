import { Alert, DeviceEventEmitter } from "react-native";

export const SHOW_ALERT_EVENT = "SHOW_GLOBAL_ALERT";
export const HIDE_ALERT_EVENT = "HIDE_GLOBAL_ALERT";

const CustomMessage = (message, type = "info", customTitle, buttons) => {
  if (!message && !customTitle) return;

  let msgString =
    typeof message === "string"
      ? message
      : message?.message || (typeof message === "object" ? JSON.stringify(message) : "");

  let alertType = type;
  const lowerMsg = (msgString || "").toLowerCase();
  const lowerTitle = (customTitle || "").toLowerCase();

  if (lowerMsg.includes("success") || lowerTitle.includes("success") || msgString === "success") {
    alertType = "success";
  }

  if (msgString === "success") {
    msgString = "Clinic profile saved successfully!";
  }

  const title = customTitle || (alertType === "success" ? "Success" : alertType === "danger" || alertType === "error" ? "Error" : "Notice");

  if (buttons && Array.isArray(buttons) && buttons.length > 0) {
    Alert.alert(title, msgString, buttons);
  } else {
    Alert.alert(title, msgString);
  }
};

export default CustomMessage;
