import { AppStorage } from "./mmkvStorage";
import { getApiMethod } from "./commonFunction";

const isValidId = (id) =>
  id !== undefined && id !== null && String(id).trim() !== "" && id !== "null" && id !== "undefined";

let pendingLookup = null;

/**
 * Returns the selected clinicId. If none is stored yet (e.g. a dashboard screen is opened
 * before Home has resolved it), falls back to the first clinic from /doctor/clinic/profile
 * and stores it. Concurrent callers share one lookup request.
 */
export const resolveClinicId = async () => {
  const stored = await AppStorage.getSelectedClinicId();
  if (isValidId(stored)) return String(stored);

  if (!pendingLookup) {
    pendingLookup = (async () => {
      try {
        const profileRes = await getApiMethod("/doctor/clinic/profile", { showGlobalLoader: false });
        const clinicData = profileRes?.data?.[0] || profileRes?.data || profileRes?.[0];
        const foundId = clinicData?.clinicId || clinicData?._id || clinicData?.id;
        if (isValidId(foundId)) {
          await AppStorage.setSelectedClinicId(String(foundId));
          return String(foundId);
        }
      } catch (err) {
        console.log("Error resolving clinic ID:", err);
      }
      return null;
    })().finally(() => {
      pendingLookup = null;
    });
  }
  return pendingLookup;
};

/** Picks the date-of-joining value from a dashboard API response (top level or under data). */
export const pickJoiningDate = (res) => {
  const d = res?.data && typeof res.data === "object" ? res.data : {};
  return (
    res?.dateOfJoiningDisplay ||
    d?.dateOfJoiningDisplay ||
    res?.dateOfJoining ||
    d?.dateOfJoining ||
    res?.joiningDate ||
    d?.joiningDate ||
    res?.doj ||
    d?.doj ||
    null
  );
};
