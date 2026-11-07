export function getCurrentDateISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0"); // Months are zero‑based
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`; // e.g. "2024-07-25"
}

// Function to localize date strings like "26 Sun, Apr 26", "23 Wed, Jan 25", "September - Sun 26", "September", "Week 1", etc.
export function localizeDateString(str, t) {
  if (!str || typeof str !== "string" || !t) return str;

  const wordMap = {
    // Days
    sunday: "sunday",
    monday: "monday",
    tuesday: "tuesday",
    wednesday: "wednesday",
    thursday: "thursday",
    friday: "friday",
    saturday: "saturday",
    sun: "sun",
    mon: "mon",
    tue: "tue",
    wed: "wed",
    thu: "thu",
    fri: "fri",
    sat: "sat",

    // Months
    january: "january",
    february: "february",
    march: "march",
    april: "april",
    may: "may",
    june: "june",
    july: "july",
    august: "august",
    september: "september",
    october: "october",
    november: "november",
    december: "december",
    jan: "jan",
    feb: "feb",
    mar: "mar",
    apr: "apr",
    jun: "jun",
    jul: "jul",
    aug: "aug",
    sep: "sep",
    sept: "sept",
    oct: "oct",
    nov: "nov",
    dec: "dec",

    // Week & emergency
    week: "week",
    emergency: "emergency",
  };

  return str.replace(/\b([A-Za-z]+)\b/g, (match) => {
    const key = wordMap[match.toLowerCase()];
    if (key) {
      const translated = t(`translation.${key}`);
      if (translated && translated !== `translation.${key}`) {
        return translated;
      }
    }
    return match;
  });
}

// Function to localize status tags like "Not on Target", "Not Using", "On Target", "Best Performer", etc.
export function localizeStatusTag(tag, t) {
  if (!tag || !t || typeof tag !== "string") return tag;
  const lower = tag.trim().toLowerCase();
  if (lower === "not using") return t("translation.notUsing") || tag;
  if (lower === "not on target") return t("translation.notOnTarget") || tag;
  if (lower === "on target") return t("translation.onTarget") || tag;
  if (lower === "best performer") return t("translation.bestPerformer") || tag;
  if (lower.includes("miss fee applied")) return t("translation.missFeeApplied") || tag;
  if (lower.includes("miss fee reset")) return t("translation.missFeeReset") || tag;
  return tag;
}

// Function to localize filters
export function localizeFilter(filter, t) {
  if (!filter || !t || typeof filter !== "string") return filter;
  const lower = filter.trim().toLowerCase();
  if (lower === "all") return t("translation.all") || filter;
  if (lower === "1/2 day") return t("translation.halfDay") || filter;
  if (lower === "full day holiday") return t("translation.fullDayHoliday") || filter;
  if (lower === "emergency") return t("translation.emergency") || filter;
  return filter;
}

