"use client";

import { useActionState } from "react";
import { vote } from "@/app/actions/polls";
import { Distribution } from "@/components/results";
import type { PollOption } from "@/lib/types";
import { useAggregate } from "@/lib/use-aggregate";

export function VotePoll({
  pollId,
  options,
}: {
  pollId: string;
  options: PollOption[];
}) {
  const agg = useAggregate(pollId);
  const [state, action, pending] = useActionState(
    vote.bind(null, pollId),
    null,
  );

  if (agg.kind === "loading") return <p aria-busy>Loading…</p>;
  if (agg.kind === "error")
    return <p role="alert">Could not load live results.</p>;
  if (agg.kind === "missing") return <p>This poll is not published yet.</p>;

  const { data } = agg;
  const canVote = data.status === "open" && !state?.ok;

  return (
    <div className="flex flex-col gap-8">
      {canVote ? (
        <form action={action} className="flex flex-col gap-3">
          <fieldset className="flex flex-col gap-2" disabled={pending}>
            <legend className="sr-only">Options</legend>
            {options.map((o) => (
              <label
                key={o.id}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-zinc-300 px-4 py-3 has-checked:border-blue-600 dark:border-zinc-700 dark:has-checked:border-blue-400"
              >
                <input type="radio" name="optionId" value={o.id} required />
                {o.label}
              </label>
            ))}
          </fieldset>
          <button
            type="submit"
            disabled={pending}
            className="self-start rounded-full bg-foreground px-5 py-2 text-background disabled:opacity-50"
          >
            {pending ? "Sending…" : "Vote"}
          </button>
        </form>
      ) : data.status === "closed" ? (
        <p className="font-medium">This poll is closed.</p>
      ) : null}
      {state && (
        <output className={state.ok ? "" : "text-red-700 dark:text-red-400"}>
          {state.message}
        </output>
      )}
      <section aria-labelledby="results">
        <h2 id="results" className="mb-3 text-lg font-semibold">
          Live results · <span className="tabular-nums">{data.total}</span>{" "}
          votes
        </h2>
        <Distribution options={options} data={data} />
      </section>
    </div>
  );
}
