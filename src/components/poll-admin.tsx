"use client";

import { useState, useTransition } from "react";
import { closePoll, publishPoll } from "@/app/actions/polls";
import { Distribution, Timeline } from "@/components/results";
import type { ActionState, PollOption } from "@/lib/types";
import { useAggregate } from "@/lib/use-aggregate";

export function PollAdmin({
  pollId,
  options,
}: {
  pollId: string;
  options: PollOption[];
}) {
  const agg = useAggregate(pollId);
  const [result, setResult] = useState<ActionState>(null);
  const [pending, startTransition] = useTransition();

  const run = (fn: (id: string) => Promise<ActionState>) =>
    startTransition(async () => setResult(await fn(pollId)));

  if (agg.kind === "loading") return <p aria-busy>Loading…</p>;
  if (agg.kind === "error")
    return <p role="alert">Could not load live data.</p>;

  const status = agg.kind === "missing" ? "draft" : agg.data.status;
  const link = `/p/${pollId}`;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center gap-4">
        <span className="rounded-full border border-zinc-300 px-3 py-1 text-sm capitalize dark:border-zinc-700">
          {status}
        </span>
        {status === "draft" && (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(publishPoll)}
            className="rounded-full bg-foreground px-5 py-2 text-background disabled:opacity-50"
          >
            Publish
          </button>
        )}
        {status === "open" && (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(closePoll)}
            className="rounded-full border border-zinc-300 px-5 py-2 disabled:opacity-50 dark:border-zinc-700"
          >
            Close poll
          </button>
        )}
        {status !== "draft" && (
          <a href={link} className="text-sm underline">
            Public link: {link}
          </a>
        )}
      </div>
      {result && !result.ok && (
        <p role="alert" className="text-red-700 dark:text-red-400">
          {result.message}
        </p>
      )}
      {agg.kind === "ready" && (
        <>
          <section aria-labelledby="total">
            <h2 id="total" className="text-sm text-zinc-600 dark:text-zinc-400">
              Total votes
            </h2>
            <p className="text-4xl font-semibold tabular-nums">
              {agg.data.total}
            </p>
          </section>
          <section aria-labelledby="dist">
            <h2 id="dist" className="mb-3 text-lg font-semibold">
              Distribution
            </h2>
            <Distribution options={options} data={agg.data} />
          </section>
          <section aria-labelledby="time">
            <h2 id="time" className="mb-3 text-lg font-semibold">
              Votes over time
            </h2>
            <Timeline hourly={agg.data.hourly} />
          </section>
        </>
      )}
    </div>
  );
}
