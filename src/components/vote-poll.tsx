"use client";

import { useActionState, useState } from "react";
import { vote } from "@/app/actions/polls";
import { Distribution } from "@/components/results";
import type { Aggregate, PollOption } from "@/lib/types";
import { useAggregate } from "@/lib/use-aggregate";

export function VotePoll({
  pollId,
  options,
}: {
  pollId: string;
  options: PollOption[];
}) {
  const agg = useAggregate(pollId);
  const [selected, setSelected] = useState<string | null>(null);

  const [state, action, pending] = useActionState(
    vote.bind(null, pollId),
    null,
  );

  if (agg.kind === "loading") {
    return (
      <div aria-busy>
        <span className="sr-only">Loading poll…</span>
        <OptionsSkeleton count={options.length} />
      </div>
    );
  }

  if (agg.kind === "error") {
    return (
      <p role="alert" className="text-alert">
        Live results couldn't load. Refresh the page to try again.
      </p>
    );
  }

  if (agg.kind === "missing") {
    return (
      <p className="text-muted">
        This poll isn't open yet. Check back once the organizer publishes it.
      </p>
    );
  }

  const { data } = agg;
  const voted = state?.ok === true;
  const canVote = data.status === "open" && !voted;
  const choice = options.find((o) => o.id === selected);

  return (
    <div className="flex flex-col gap-8">
      {canVote && (
        <form action={action} className="flex flex-col gap-4">
          <fieldset className="flex flex-col gap-2" disabled={pending}>
            <legend className="sr-only">Answers</legend>
            {options.map((o) => (
              <label
                key={o.id}
                className="flex cursor-pointer items-center gap-3 rounded-control border border-border px-4 py-3 transition-colors hover:border-muted has-checked:border-signal has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-signal"
              >
                <input
                  type="radio"
                  name="optionId"
                  value={o.id}
                  required
                  onChange={() => setSelected(o.id)}
                  className="size-4 shrink-0 accent-signal focus-visible:outline-none"
                />
                {o.label}
              </label>
            ))}
          </fieldset>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={pending}
              className="rounded-pill bg-foreground px-5 py-2 text-background transition-opacity hover:opacity-85 disabled:opacity-50"
            >
              {pending ? "Sending…" : "Submit vote"}
            </button>
            {state && !state.ok && (
              <output className="text-sm text-alert">{state.message}</output>
            )}
          </div>
        </form>
      )}

      {voted && (
        <output className="flex flex-col gap-1 border-y border-border py-4">
          <span className="font-medium">{state.message}</span>
          {choice && (
            <span className="text-sm text-muted">
              You picked “{choice.label}”.
            </span>
          )}
        </output>
      )}

      {!voted && data.status === "closed" && (
        <p className="border-y border-border py-4 font-medium">
          Voting has closed. Final results are below.
        </p>
      )}

      <section aria-labelledby="results" className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id="results" className="text-lg font-semibold">
            Results · <span className="tabular-nums">{data.total}</span>{" "}
            {data.total === 1 ? "vote" : "votes"}
          </h2>
          <StatusBadge status={data.status} />
        </div>
        <Distribution options={options} data={data} />
      </section>
    </div>
  );
}

function StatusBadge({ status }: { status: Aggregate["status"] }) {
  if (status === "closed") {
    return (
      <span className="rounded-pill border border-border px-3 py-1 text-sm text-muted">
        Closed
      </span>
    );
  }

  return (
    <span className="flex items-center gap-2 rounded-pill border border-border px-3 py-1 text-sm">
      <span
        aria-hidden
        className="size-2 rounded-pill bg-signal motion-safe:animate-pulse"
      />
      Live
    </span>
  );
}

export function OptionsSkeleton({ count }: { count: number }) {
  return (
    <div className="flex flex-col gap-2" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders with no identity
          key={i}
          className="h-12 rounded-control border border-border"
        />
      ))}
    </div>
  );
}
