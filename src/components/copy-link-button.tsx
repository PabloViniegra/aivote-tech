"use client";

import { useEffect, useRef, useState } from "react";
import { ButtonLabel } from "@/components/button-label";
import { useLocale } from "@/components/locale-provider";
import { messages } from "@/lib/i18n";

export function CopyLinkButton({
  url,
  describedBy,
}: {
  url: string;
  describedBy?: string;
}) {
  const t = messages(useLocale());
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  const [repeat, setRepeat] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copyLink = async () => {
    clearTimeout(timer.current);

    try {
      await navigator.clipboard.writeText(url);

      if (copy === "copied") setRepeat((r) => !r);
      setCopy("copied");
      timer.current = setTimeout(() => setCopy("idle"), 2000);
    } catch {
      setCopy("failed");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={copyLink}
        aria-describedby={describedBy}
        className="btn-secondary text-sm"
      >
        <span className={copy === "copied" ? "animate-swap" : undefined}>
          <ButtonLabel
            idle={t.copyLink}
            active={t.copied}
            pending={copy === "copied"}
          />
        </span>
      </button>
      <output className="sr-only">
        {/* Screen readers skip an identical message, so a repeat copy alternates a no-break space. */}
        {copy === "copied" ? `${t.linkCopied}${repeat ? "\u00A0" : ""}` : ""}
      </output>
      {copy === "failed" && (
        <p role="alert" className="basis-full text-sm text-alert">
          {t.copyFailed}
        </p>
      )}
    </>
  );
}
