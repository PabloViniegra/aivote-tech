import type { MetadataRoute } from "next";
import { FEATURED_POLLS } from "@/lib/featured";
import { LOCALES } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", ...FEATURED_POLLS.map((p) => `/p/${p.id}`)];

  return paths.flatMap((path) =>
    LOCALES.map((locale) => ({
      url: `${SITE_URL}/${locale}${path}`,
      alternates: {
        languages: {
          en: `${SITE_URL}/en${path}`,
          es: `${SITE_URL}/es${path}`,
        },
      },
    })),
  );
}
