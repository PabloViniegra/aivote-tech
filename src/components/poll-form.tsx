"use client";

import Link from "next/link";
import {
  type KeyboardEvent,
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPoll, updatePoll } from "@/app/actions/polls";
import { ButtonLabel } from "@/components/button-label";
import { FormError } from "@/components/form-error";
import { useLocale } from "@/components/locale-provider";
import { LETTERS } from "@/components/option-letters";
import { localizedPath, messages } from "@/lib/i18n";
import { parsePollDraft } from "@/lib/poll-input";

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 10;
const MAX_QUESTION = 200;

type PollDraft = { question: string; labels: string[] };

type PollFormProps =
  | { pollId?: never; initial?: PollDraft }
  | { pollId: string; initial: PollDraft };

export function PollForm({ pollId, initial }: PollFormProps) {
  const locale = useLocale();
  const t = messages(locale);

  const [state, action, pending] = useActionState(
    pollId
      ? updatePoll.bind(null, locale, pollId)
      : createPoll.bind(null, locale),
    null,
  );

  const [publishing, setPublishing] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty || pending) return;

    const warn = (e: BeforeUnloadEvent) => e.preventDefault();

    window.addEventListener("beforeunload", warn);

    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, pending]);

  const [questionLength, setQuestionLength] = useState(
    initial?.question.length ?? 0,
  );

  const [clientError, setClientError] = useState<{
    field: "question" | "options";
    message: string;
  } | null>(null);

  const [duplicates, setDuplicates] = useState<number[]>([]);
  const serverError = state && !state.ok ? state.message : null;

  const questionError =
    clientError?.field === "question" ? clientError.message : null;

  const optionsError =
    clientError?.field === "options"
      ? clientError.message
      : duplicates.length
        ? t.optionUniqueError
        : null;

  const findDuplicates = (form: HTMLFormElement, removed?: number) => {
    const values = [
      ...form.querySelectorAll<HTMLInputElement>('input[name="option"]'),
    ].flatMap((input, i) =>
      i === removed ? [] : [input.value.trim().toLowerCase()],
    );

    setDuplicates(
      values.flatMap((v, i) =>
        v && values.indexOf(v) !== values.lastIndexOf(v) ? [i] : [],
      ),
    );
  };

  const [rows, setRows] = useState(() =>
    Array.from(
      { length: Math.max(MIN_OPTIONS, initial?.labels.length ?? 0) },
      (_, i) => i,
    ),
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

        const submitter =
          e.nativeEvent instanceof SubmitEvent ? e.nativeEvent.submitter : null;

        const formData = new FormData(e.currentTarget, submitter);
        const draft = parsePollDraft(formData, locale);

        setClientError(draft.ok ? null : draft);

        setPublishing(formData.get("intent") === "publish");

        if (draft.ok) startTransition(() => action(formData));
        else
          e.currentTarget
            .querySelector<HTMLElement>(
              draft.field === "question" ? "#question" : 'input[name="option"]',
            )
            ?.focus();
      }}
      onInput={(e) => {
        setDirty(true);
        setClientError(null);
        findDuplicates(e.currentTarget);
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
          maxLength={MAX_QUESTION}
          rows={2}
          autoComplete="off"
          defaultValue={initial?.question}
          placeholder={t.exampleQuestion}
          onKeyDown={submitOnModEnter}
          onInput={(e) => setQuestionLength(e.currentTarget.value.length)}
          aria-invalid={questionError ? true : undefined}
          aria-describedby="question-hint"
          className="field resize-none text-lg"
        />
        <p id="question-hint" className="flex min-h-8 gap-4 text-xs text-muted">
          {questionError && <span className="text-alert">{questionError}</span>}
          <span className="ms-auto min-w-[7ch] text-right font-mono tabular-nums">
            {questionLength}/{MAX_QUESTION}
          </span>
        </p>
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
              autoComplete="off"
              defaultValue={initial?.labels[id]}
              aria-label={`${t.option} ${i + 1}`}
              aria-invalid={duplicates.includes(i) ? true : undefined}
              aria-describedby={optionsError ? "options-error" : undefined}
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
                onClick={(e) => {
                  const form = e.currentTarget.form;

                  if (form) findDuplicates(form, i);

                  const inputs = form?.querySelectorAll<HTMLInputElement>(
                    'input[name="option"]',
                  );

                  inputs?.[i === inputs.length - 1 ? i - 1 : i + 1]?.focus();
                  setRows((r) => r.filter((x) => x !== id));
                }}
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
        <div className="min-h-5">
          {optionsError && (
            <p id="options-error" role="alert" className="text-sm text-alert">
              {optionsError}
            </p>
          )}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-6">
        {pollId ? (
          <>
            <button type="submit" disabled={pending} className="btn-primary">
              <ButtonLabel
                idle={t.saveChanges}
                active={t.saving}
                pending={pending}
              />
            </button>
            <Link
              href={localizedPath(locale, `/dashboard/${pollId}`)}
              className="btn-secondary"
            >
              {t.cancel}
            </Link>
          </>
        ) : (
          <>
            <button
              type="submit"
              name="intent"
              value="publish"
              disabled={pending}
              className="btn-primary"
            >
              <ButtonLabel
                idle={t.createAndPublish}
                active={t.publishing}
                pending={pending && publishing}
              />
            </button>
            <button type="submit" disabled={pending} className="btn-secondary">
              <ButtonLabel
                idle={t.saveAsDraft}
                active={t.creating}
                pending={pending && !publishing}
              />
            </button>
          </>
        )}
      </div>
      {serverError && <FormError message={serverError} />}
    </form>
  );
}
