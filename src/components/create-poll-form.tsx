"use client";

import { useActionState, useState } from "react";
import { createPoll } from "@/app/actions/polls";

const inputClass =
  "rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700";

export function CreatePollForm() {
  const [state, action, pending] = useActionState(createPoll, null);
  const [count, setCount] = useState(2);

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm">
        Question
        <input
          name="question"
          required
          maxLength={200}
          className={inputClass}
        />
      </label>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm">Options</legend>
        {Array.from({ length: count }, (_, i) => (
          <input
            // biome-ignore lint/suspicious/noArrayIndexKey: inputs are append-only
            key={i}
            name="option"
            required={i < 2}
            maxLength={100}
            aria-label={`Option ${i + 1}`}
            className={inputClass}
          />
        ))}
        {count < 10 && (
          <button
            type="button"
            onClick={() => setCount((c) => c + 1)}
            className="self-start text-sm underline"
          >
            Add option
          </button>
        )}
      </fieldset>
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-full bg-foreground px-5 py-2 text-background disabled:opacity-50"
      >
        {pending ? "Creating…" : "Create draft"}
      </button>
      {state && !state.ok && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">
          {state.message}
        </p>
      )}
    </form>
  );
}
