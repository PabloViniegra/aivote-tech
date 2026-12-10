"use client";

import { useActionState } from "react";
import { saveLanguage } from "@/app/actions/profile";
import { useLocale } from "@/components/locale-provider";
import { LANGUAGE_NAMES, LOCALES, type Locale, messages } from "@/lib/i18n";

export function LanguageForm({ preferred }: { preferred: Locale }) {
  const locale = useLocale();
  const t = messages(locale);

  const [state, action, pending] = useActionState(
    saveLanguage.bind(null, locale),
    null,
  );

  const savedLocale = state?.ok ? state.locale : preferred;

  return (
    <form action={action} className="flex flex-col gap-3">
      <label htmlFor="locale" className="font-medium">
        {t.language}
      </label>
      <p id="language-help" className="text-sm text-muted">
        {t.languageHelp}
      </p>
      <select
        key={savedLocale}
        id="locale"
        name="locale"
        defaultValue={savedLocale}
        disabled={pending}
        aria-describedby="language-help"
        className="field max-w-xs"
      >
        {LOCALES.map((option) => (
          <option key={option} value={option} lang={option}>
            {LANGUAGE_NAMES[option]}
          </option>
        ))}
      </select>
      <button
        type="submit"
        className="btn-primary self-start"
        disabled={pending}
      >
        {pending ? t.saving : t.save}
      </button>
      {state && (
        <p
          role={state.ok ? "status" : "alert"}
          className={state.ok ? "text-sm" : "text-sm text-alert"}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
