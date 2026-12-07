import { getApiMethod, getPostMethod } from "../../../utils/commonFunction";

// get-profile only sends names for the profile-level degree / college
// (degreeDetails / collegeDetails), not for every education entry.
// These helpers look the missing names up from the dropdown APIs.

let collegeCache = null;
const degreeCache = {};

const idOf = (x) => String(x?.id || x?._id || "");

const fetchAllColleges = async () => {
  if (collegeCache) return collegeCache;
  // Without primaryKey the API returns every college
  const res = await getPostMethod(
    "/general/dropdown",
    { dropdownCode: "COLLEGE_LIST" },
    false,
    { showGlobalLoader: false }
  );
  const list = res?.data?.dropdownData || res?.dropdownData || (Array.isArray(res?.data) ? res.data : []);
  if (Array.isArray(list) && list.length > 0) collegeCache = list;
  return Array.isArray(list) ? list : [];
};

const fetchDegreesForStream = async (streamId) => {
  if (!streamId) return [];
  if (degreeCache[streamId]) return degreeCache[streamId];
  const res = await getApiMethod(`/dropdown/degree?streamId=${streamId}`, { showGlobalLoader: false });
  const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
  if (list.length > 0) degreeCache[streamId] = list;
  return list;
};

/**
 * Fill in missing degree / college names on education entries.
 * Degrees are looked up per stream: the preferred stream(s) first, then the rest.
 * Returns the updated list, or null when nothing changed.
 */
export const resolveEducationNames = async (list, preferredStreamIds = [], allStreamIds = []) => {
  if (!Array.isArray(list) || list.length === 0) return null;
  const next = list.map((e) => ({ ...e }));
  let changed = false;

  try {
    if (next.some((e) => e?.collegeId && !e?.name)) {
      const colleges = await fetchAllColleges();
      next.forEach((e) => {
        if (e?.collegeId && !e?.name) {
          const found = colleges.find((c) => idOf(c) === String(e.collegeId));
          if (found?.name) {
            e.name = found.name;
            changed = true;
          }
        }
      });
    }

    const streams = [...new Set([...preferredStreamIds, ...allStreamIds].filter(Boolean))];
    for (const streamId of streams) {
      if (!next.some((e) => e?.degreeId && !e?.degree)) break;
      const degrees = await fetchDegreesForStream(streamId);
      next.forEach((e) => {
        if (e?.degreeId && !e?.degree) {
          const found = degrees.find((d) => idOf(d) === String(e.degreeId));
          if (found?.name) {
            e.degree = found.name;
            changed = true;
          }
        }
      });
    }
  } catch (err) {
    console.log("Could not resolve education names:", err);
  }

  return changed ? next : null;
};
