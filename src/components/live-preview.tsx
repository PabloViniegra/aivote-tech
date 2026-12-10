"use client";

import Link from "next/link";
import { Distribution, StatusBadge } from "@/components/results";
import type { PollOption } from "@/lib/types";
import { useAggregate } from "@/lib/use-aggregate";

export function LivePreview({
  pollId,
  question,
  options,
}: {
  pollId: string;
  question: string;
  options: PollOption[];
}) {
  const agg = useAggregate(pollId);

  return (
    <div className="flex flex-col gap-5 rounded-control border border-border bg-surface p-6">
      <div className="flex items-center justify-between gap-4">
        <span className="eyebrow">Featured poll</span>
        {agg.kind === "ready" && <StatusBadge status={agg.data.status} />}
      </div>
      <p className="text-lg font-semibold text-balance">{question}</p>
      {agg.kind === "ready" ? (
        <>
          <Distribution options={options} data={agg.data} />
          <p className="font-mono text-xs text-muted tabular-nums">
            {agg.data.total} {agg.data.total === 1 ? "vote" : "votes"} so far
          </p>
        </>
      ) : (
        <div aria-busy={agg.kind === "loading"} className="flex flex-col gap-4">
          {options.map((o) => (
            <div key={o.id} className="flex flex-col gap-1.5">
              <span className="text-muted">{o.label}</span>
              <div className="h-2 rounded-pill bg-track" />
            </div>
          ))}
        </div>
      )}
      <Link href={`/p/${pollId}`} className="btn-primary self-start">
        Cast your vote
      </Link>
    </div>
  );
}
