// Single source of truth for the line under text fields across the app,
// so every input has the same thickness and colour.
export const FIELD_UNDERLINE_WIDTH = 1;

export const getFieldUnderlineColor = (colorScheme) =>
  colorScheme === "dark" || colorScheme === "justDark" ? "#4B5563" : "#CBD5E1";
