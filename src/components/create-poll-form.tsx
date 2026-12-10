"use client";

import {
  type KeyboardEvent,
  startTransition,
  useActionState,
  useRef,
  useState,
} from "react";
import { createPoll } from "@/app/actions/polls";
import { FormError } from "@/components/form-error";
import { useLocale } from "@/components/locale-provider";
import { LETTERS } from "@/components/vote-poll";
import { messages } from "@/lib/i18n";
import { parsePollDraft } from "@/lib/poll-input";

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 10;

export function CreatePollForm() {
  const locale = useLocale();
  const t = messages(locale);

  const [state, action, pending] = useActionState(
    createPoll.bind(null, locale),
    null,
  );

  const [clientError, setClientError] = useState<string | null>(null);
  const error = clientError ?? (state && !state.ok ? state.message : null);

  const [rows, setRows] = useState(() =>
    Array.from({ length: MIN_OPTIONS }, (_, i) => i),
  );

  const focusRow = useRef<number | null>(null);

  const addRow = () => {
    const id = Math.max(...rows) + 1;

    focusRow.current = id;
    setRows([...rows, id]);
  };

  const submitOnModEnter = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey)) return false;

    e.preventDefault();
    e.currentTarget.closest("form")?.requestSubmit();

    return true;
  };

  const onOptionKeyDown = (e: KeyboardEvent<HTMLInputElement>, i: number) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing || submitOnModEnter(e))
      return;

    e.preventDefault();

    const inputs =
      e.currentTarget.form?.querySelectorAll<HTMLInputElement>(
        'input[name="option"]',
      ) ?? [];

    if (i + 1 < inputs.length) inputs[i + 1].focus();
    else if (rows.length < MAX_OPTIONS) addRow();
  };

  return (
    <form
      action={action}
      onSubmit={(e) => {
        // Submitting manually skips React's automatic form reset, so a rejected draft keeps its text.
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const draft = parsePollDraft(formData, locale);

        setClientError(draft.ok ? null : draft.message);

        if (draft.ok) startTransition(() => action(formData));
      }}
      className="flex flex-col gap-8"
    >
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
          onKeyDown={submitOnModEnter}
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
              onKeyDown={(e) => onOptionKeyDown(e, i)}
              ref={(el) => {
                if (el && focusRow.current === id) {
                  focusRow.current = null;
                  el.focus();
                }
              }}
              className="field"
            />
            {rows.length > MIN_OPTIONS && (
              <button
                type="button"
                onClick={() => setRows((r) => r.filter((x) => x !== id))}
                aria-label={`${t.removeOption} ${i + 1}`}
                className="grid size-9 shrink-0 place-items-center rounded-control text-muted hover:bg-track hover:text-foreground pointer-coarse:size-11"
              >
                <span aria-hidden>×</span>
              </button>
            )}
          </div>
        ))}
        {rows.length < MAX_OPTIONS && (
          <button
            type="button"
            onClick={addRow}
            className="mt-1 flex items-center gap-3 self-start rounded-control text-sm text-muted hover:text-foreground pointer-coarse:min-h-11"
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

      {error && <FormError message={error} />}

      <div className="flex items-center gap-4 border-t border-border pt-6">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? t.creating : t.createDraft}
        </button>
        <p className="text-sm text-muted">{t.publishNext}</p>
      </div>
    </form>
  );
}
