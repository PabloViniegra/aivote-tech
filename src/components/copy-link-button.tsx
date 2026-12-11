"use client";

import { useState } from "react";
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

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopy("copied");
      setTimeout(() => setCopy("idle"), 2000);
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
          {copy === "copied" ? t.copied : t.copyLink}
        </span>
      </button>
      <output className="sr-only">
        {copy === "copied" ? t.linkCopied : ""}
      </output>
      {copy === "failed" && (
        <p role="alert" className="basis-full text-sm text-alert">
          {t.copyFailed}
        </p>
      )}
    </>
  );
}
