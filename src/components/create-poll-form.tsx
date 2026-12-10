"use client";

import { useActionState, useState } from "react";
import { createPoll } from "@/app/actions/polls";
import { FormError } from "@/components/form-error";
import { useLocale } from "@/components/locale-provider";
import { messages } from "@/lib/i18n";

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 10;
const LETTERS = "ABCDEFGHIJ";

export function CreatePollForm() {
  const locale = useLocale();
  const t = messages(locale);

  const [state, action, pending] = useActionState(
    createPoll.bind(null, locale),
    null,
  );

  const [rows, setRows] = useState(() =>
    Array.from({ length: MIN_OPTIONS }, (_, i) => i),
  );

  return (
    <form action={action} className="flex flex-col gap-8">
      <div className="flex flex-col gap-1.5 text-sm">
        <label htmlFor="question" className="font-medium">
          {t.question}
        </label>
        <textarea
          id="question"
          name="question"
          required
          maxLength={200}
          rows={2}
          placeholder={t.exampleQuestion}
          className="field resize-none text-lg"
        />
        <p className="text-xs text-muted">{t.questionLimit}</p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-sm font-medium">
          {t.options}{" "}
          <span className="font-normal text-muted">
            ({MIN_OPTIONS}–{MAX_OPTIONS}, {t.unique})
          </span>
        </legend>
        {rows.map((id, i) => (
          <div key={id} className="flex items-center gap-3">
            <span
              aria-hidden
              className="grid size-9 shrink-0 place-items-center rounded-control border border-border font-mono text-xs text-muted"
            >
              {LETTERS[i]}
            </span>
            <input
              name="option"
              required={i < MIN_OPTIONS}
              maxLength={100}
              aria-label={`${t.option} ${i + 1}`}
              className="field"
            />
            {rows.length > MIN_OPTIONS && (
              <button
                type="button"
                onClick={() => setRows((r) => r.filter((x) => x !== id))}
                aria-label={`${t.removeOption} ${i + 1}`}
                className="grid size-9 shrink-0 place-items-center rounded-control text-muted hover:bg-track hover:text-foreground"
              >
                <span aria-hidden>×</span>
              </button>
            )}
          </div>
        ))}
        {rows.length < MAX_OPTIONS && (
          <button
            type="button"
            onClick={() => setRows((r) => [...r, Math.max(...r) + 1])}
            className="mt-1 flex items-center gap-3 self-start rounded-control text-sm text-muted hover:text-foreground"
          >
            <span
              aria-hidden
              className="grid size-9 place-items-center rounded-control border border-dashed border-border"
            >
              +
            </span>
            {t.addOption}
          </button>
        )}
      </fieldset>

      {state && !state.ok && <FormError message={state.message} />}

      <div className="flex items-center gap-4 border-t border-border pt-6">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? t.creating : t.createDraft}
        </button>
        <p className="text-sm text-muted">{t.publishNext}</p>
      </div>
    </form>
  );
}
