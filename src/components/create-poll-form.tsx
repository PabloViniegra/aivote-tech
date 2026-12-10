"use client";

import { useActionState, useState } from "react";
import { createPoll } from "@/app/actions/polls";

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 10;
const LETTERS = "ABCDEFGHIJ";

export function CreatePollForm() {
  const [state, action, pending] = useActionState(createPoll, null);

  const [rows, setRows] = useState(() =>
    Array.from({ length: MIN_OPTIONS }, (_, i) => i),
  );

  return (
    <form action={action} className="flex flex-col gap-8">
      <div className="flex flex-col gap-1.5 text-sm">
        <label htmlFor="question" className="font-medium">
          Question
        </label>
        <textarea
          id="question"
          name="question"
          required
          maxLength={200}
          rows={2}
          placeholder="How often do you use an AI assistant while coding?"
          className="field resize-none text-lg"
        />
        <p className="text-xs text-muted">Up to 200 characters.</p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-sm font-medium">
          Options{" "}
          <span className="font-normal text-muted">
            ({MIN_OPTIONS}–{MAX_OPTIONS}, unique)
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
              aria-label={`Option ${i + 1}`}
              className="field"
            />
            {rows.length > MIN_OPTIONS && (
              <button
                type="button"
                onClick={() => setRows((r) => r.filter((x) => x !== id))}
                aria-label={`Remove option ${i + 1}`}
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
            Add option
          </button>
        )}
      </fieldset>

      {state && !state.ok && (
        <p
          role="alert"
          className="rounded-control border border-alert/40 px-4 py-3 text-sm text-alert"
        >
          {state.message}
        </p>
      )}

      <div className="flex items-center gap-4 border-t border-border pt-6">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Creating…" : "Create draft"}
        </button>
        <p className="text-sm text-muted">
          You can publish it on the next step.
        </p>
      </div>
    </form>
  );
}
