import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./en.json";
import mr from "./mr.json";
import hi from "./hi.json";

i18n
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources: {
      en: { translation: en },
      mr: { translation: mr },
      hi: { translation: hi },
    },
    lng: "en", // Default language
    fallbackLng: "en", // Fallback language if key is missing
    interpolation: {
      escapeValue: false, // React already does escaping
    },
  });

export default i18n;
