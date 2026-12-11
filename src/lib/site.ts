import type { Locale } from "@/lib/i18n";

export const SITE_URL =
  process.env.SITE_URL ??
  "https://my-web-app--aivote-tech.europe-west4.hosted.app";

export function sharedOpenGraph(locale: Locale) {
  return {
    siteName: "AIVote",
    locale: locale === "es" ? "es_ES" : "en_US",
  };
}

export function localizedAlternates(locale: Locale, path: string) {
  return {
    canonical: `/${locale}${path}`,
    languages: {
      en: `/en${path}`,
      es: `/es${path}`,
      "x-default": `/en${path}`,
    },
  };
}
