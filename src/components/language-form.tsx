"use client";

import { type FormEvent, useEffect, useState, useTransition } from "react";
import { saveLanguage } from "@/app/actions/profile";
import { ButtonLabel } from "@/components/button-label";
import { useLocale } from "@/components/locale-provider";
import { LANGUAGE_NAMES, LOCALES, type Locale, messages } from "@/lib/i18n";

export type LanguagePreference =
  | { status: "saved"; locale: Locale }
  | { status: "unset"; locale?: never }
  | { status: "unavailable"; locale?: never };

export function LanguageForm({
  preference,
  justSaved,
}: {
  preference: LanguagePreference;
  justSaved: boolean;
}) {
  const locale = useLocale();
  const t = messages(locale);

  const [pending, startTransition] = useTransition();

  const [state, setState] =
    useState<Awaited<ReturnType<typeof saveLanguage>>>(null);

  const savedLocale = state?.ok ? state.locale : preference.locale;
  const [selected, setSelected] = useState<Locale>(savedLocale ?? locale);
  const [submitted, setSubmitted] = useState<Locale | null>(null);
  const [arrivedSaved, setArrivedSaved] = useState(false);

  useEffect(() => {
    // Re-syncs form state when Next.js restores a cached [locale] route or preference updates.
    setSelected(preference.locale ?? locale);
    setSubmitted(null);
    setState((prev) =>
      prev?.ok && prev.locale === preference.locale ? prev : null,
    );

    return () => {
      setState(null);
      setSubmitted(null);
    };
  }, [preference.locale, locale]);

  useEffect(() => {
    if (!justSaved) {
      setArrivedSaved(false);

      return;
    }

    // Rendered after mount so the live region announces it; the flag is then dropped so a reload doesn't repeat it.
    setArrivedSaved(true);
    window.history.replaceState(null, "", window.location.pathname);

    return () => setArrivedSaved(false);
  }, [justSaved]);

  // A native form action resets the radios to their mount-time default after every submit, desyncing them from `selected`.
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(selected);

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      setState(await saveLanguage(locale, formData));
    });
  };

  const status =
    state && !state.ok && selected === submitted
      ? { ok: false, text: state.message }
      : (state?.ok || arrivedSaved) && selected === savedLocale
        ? { ok: true, text: t.saved }
        : null;

  const note =
    preference.status === "unavailable" && !state?.ok
      ? t.readPreferenceFailed
      : preference.status === "unset" && !state?.ok
        ? t.languageUnset
        : null;

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <fieldset
        className="flex flex-col gap-3"
        aria-describedby={
          note ? "language-help language-note" : "language-help"
        }
        disabled={pending}
      >
        <legend className="mb-1">
          <h2 className="text-lg font-semibold tracking-tight">{t.language}</h2>
        </legend>
        <p id="language-help" className="max-w-prose text-sm text-muted">
          {t.languageHelp}
        </p>
        {note && (
          <p
            id="language-note"
            className={`max-w-prose text-sm ${preference.status === "unavailable" ? "text-alert" : ""}`}
          >
            {note}
          </p>
        )}
        <div className="flex flex-col gap-2 sm:flex-row">
          {LOCALES.map((option) => (
            <label
              key={option}
              lang={option}
              className="group flex flex-1 cursor-pointer items-center gap-3 rounded-control border border-border px-4 py-3 transition-colors hover:border-muted has-checked:border-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground has-disabled:cursor-not-allowed has-disabled:opacity-60"
            >
              <input
                type="radio"
                name="locale"
                value={option}
                checked={selected === option}
                onChange={() => setSelected(option)}
                className="sr-only"
              />
              <span
                aria-hidden
                className="size-4 shrink-0 rounded-pill border border-control transition-[border] group-has-checked:border-5 group-has-checked:border-foreground"
              />
              <span className="flex-1">{LANGUAGE_NAMES[option]}</span>
              {option === savedLocale && (
                <span lang={locale} className="eyebrow">
                  {t.savedTag}
                </span>
              )}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="btn-primary"
          disabled={pending || selected === savedLocale}
        >
          <ButtonLabel idle={t.save} active={t.saving} pending={pending} />
        </button>
        <output className="text-sm">{status?.ok && status.text}</output>
        {status?.ok === false && (
          <p role="alert" className="text-sm text-alert">
            {status.text}
          </p>
        )}
      </div>
    </form>
  );
}
