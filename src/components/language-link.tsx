"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type MouseEvent, useSyncExternalStore, useTransition } from "react";
import { rememberLanguage } from "@/app/actions/profile";
import { useLocale } from "@/components/locale-provider";
import { LANGUAGE_NAMES, localizedPath, messages } from "@/lib/i18n";

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);

  return () => window.removeEventListener("hashchange", onChange);
}

export function LanguageLink({ signedIn }: { signedIn: boolean }) {
  const locale = useLocale();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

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

  // Signed-in users keep the footer choice as their saved language; the write must land before the next page reads it.
  const switchLanguage = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      !signedIn ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;

    event.preventDefault();

    if (pending) return;

    startTransition(async () => {
      await rememberLanguage(other).catch(() => undefined);
      router.push(href);
    });
  };

  return (
    <nav aria-label={messages(locale).language}>
      <Link
        href={href}
        hrefLang={other}
        lang={other}
        onClick={switchLanguage}
        aria-busy={pending || undefined}
        className="inline-flex items-center underline underline-offset-4 pointer-coarse:min-h-11"
      >
        {LANGUAGE_NAMES[other]}
      </Link>
    </nav>
  );
}
