"use client";

import { useLocale } from "@/components/locale-provider";
import { messages } from "@/lib/i18n";

export default function ErrorBoundary({ retry }: { retry: () => void }) {
  const t = messages(useLocale());

  return (
    <section className="mx-auto flex w-full max-w-page flex-col items-start gap-4 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">{t.errorTitle}</h1>
      <p className="text-pretty text-muted">{t.errorDescription}</p>
      <button type="button" className="btn-primary mt-2" onClick={retry}>
        {t.tryAgain}
      </button>
    </section>
  );
}
