"use client";

import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { StatusBadge } from "@/components/results";
import { localizedPath, messages } from "@/lib/i18n";
import { useAggregate } from "@/lib/use-aggregate";

export function FeaturedPollRow({
  pollId,
  question,
  optionCount,
  voted = false,
}: {
  pollId: string;
  question: string;
  optionCount: number;
  voted?: boolean;
}) {
  const locale = useLocale();
  const t = messages(locale);
  const agg = useAggregate(pollId);
  const data = agg.kind === "ready" ? agg.data : null;

  return (
    <Link
      href={localizedPath(locale, `/p/${pollId}`)}
      className="group grid gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-8"
    >
      <span className="font-medium text-balance group-hover:underline group-hover:underline-offset-4">
        {question}
      </span>
      <span className="flex items-center gap-4 text-muted">
        {voted && (
          <span className="rounded-pill border border-signal/40 px-2.5 py-0.5 text-xs text-signal">
            {t.voted}
          </span>
        )}
        {data ? (
          <>
            <StatusBadge status={data.status} total={data.total} />
            <span className="font-mono text-xs tabular-nums">
              {data.total} {data.total === 1 ? t.vote : t.votes}
            </span>
          </>
        ) : (
          <span className="font-mono text-xs">
            {optionCount} {t.optionsLower}
          </span>
        )}
        <span
          aria-hidden
          className="ml-auto transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none sm:ml-0"
        >
          →
        </span>
      </span>
    </Link>
  );
}
