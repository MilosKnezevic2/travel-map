import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import de from "./locales/de.json";
import en from "./locales/en.json";
import srLatn from "./locales/sr-Latn.json";

export const supportedLocales = ["en", "de", "sr-Latn"] as const;
export type SupportedLocale = (typeof supportedLocales)[number];

const localeStorageKey = "travel-map-locale";

function resolveInitialLocale(): SupportedLocale {
  try {
    const storedLocale = window.localStorage.getItem(localeStorageKey);
    if (supportedLocales.includes(storedLocale as SupportedLocale)) {
      return storedLocale as SupportedLocale;
    }
  } catch {
    // Fall through to the browser locale when local storage is unavailable.
  }

  const browserLocale = window.navigator.language.toLowerCase();
  if (browserLocale.startsWith("de")) {
    return "de";
  }
  if (browserLocale.startsWith("sr")) {
    return "sr-Latn";
  }
  return "en";
}

void i18n.use(initReactI18next).init({
  fallbackLng: "en",
  initAsync: false,
  interpolation: {
    escapeValue: false,
  },
  lng: resolveInitialLocale(),
  resources: {
    de: { translation: de },
    en: { translation: en },
    "sr-Latn": { translation: srLatn },
  },
  returnEmptyString: false,
  supportedLngs: supportedLocales,
});

export { i18n };
