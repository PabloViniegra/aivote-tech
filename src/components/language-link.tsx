"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { useLocale } from "@/components/locale-provider";
import { LANGUAGE_NAMES, localizedPath, messages } from "@/lib/i18n";

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);

  return () => window.removeEventListener("hashchange", onChange);
}

export function LanguageLink() {
  const locale = useLocale();
  const pathname = usePathname();
  const search = useSearchParams().toString();

  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash,
    () => "",
  );

  const other = locale === "en" ? "es" : "en";

  const href = localizedPath(
    other,
    `${pathname}${search ? `?${search}` : ""}${hash}`,
  );

  return (
    <nav aria-label={messages(locale).language}>
      <Link
        href={href}
        hrefLang={other}
        lang={other}
        className="inline-flex items-center underline underline-offset-4 pointer-coarse:min-h-11"
      >
        {LANGUAGE_NAMES[other]}
      </Link>
    </nav>
  );
}
