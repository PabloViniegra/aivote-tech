import en from "./messages/en.ts";
import es from "./messages/es.ts";

export const LOCALES = ["en", "es"] as const;

export type Locale = (typeof LOCALES)[number];

export type Messages = typeof en;

const dictionaries: Record<Locale, Messages> = { en, es };

export const LANGUAGE_NAMES: Record<Locale, string> = {
  en: "English",
  es: "Español",
};

export function isLocale(value: string): value is Locale {
  return value === "en" || value === "es";
}

export function parseLocale(value: string): Locale {
  return isLocale(value) ? value : "en";
}

export function messages(locale: Locale) {
  return dictionaries[locale];
}

const numberFormats: Record<Locale, Intl.NumberFormat> = {
  en: new Intl.NumberFormat("en"),
  es: new Intl.NumberFormat("es"),
};

export function formatNumber(locale: Locale, value: number) {
  return numberFormats[locale].format(value);
}

export function localizedPath(locale: Locale, path: string) {
  const unprefixed = path.replace(/^\/(en|es)(?=\/|[?#]|$)/, "");

  return `/${locale}${unprefixed === "/" ? "" : unprefixed}`;
}

export function loginPath(locale: Locale, next: string) {
  return `${localizedPath(locale, "/login")}?next=${encodeURIComponent(next)}`;
}
