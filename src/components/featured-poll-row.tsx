"use client";

import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { StatusBadge } from "@/components/results";
import { localizedPath, messages } from "@/lib/i18n";
import { useAggregate } from "@/lib/use-aggregate";

export function FeaturedPollRow({
  pollId,
  question,
  voted = false,
}: {
  pollId: string;
  question: string;
  voted?: boolean;
}) {
  const locale = useLocale();
  const t = messages(locale);
  const agg = useAggregate(pollId);
  const data = agg.kind === "ready" ? agg.data : null;

  return (
    <Link
      href={localizedPath(locale, `/p/${pollId}`)}
      className="group grid gap-3 py-5 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-center lg:gap-4"
    >
      <span className="font-medium text-balance group-hover:underline group-hover:underline-offset-4">
        {question}
      </span>
      <span className="flex min-h-7.5 items-center gap-3 text-muted lg:justify-end">
        {voted && (
          <span className="rounded-pill border border-signal/40 px-2.5 py-0.5 text-xs text-signal">
            {t.voted}
          </span>
        )}
        {data && data.status !== "open" && <StatusBadge status={data.status} />}
        <span className="min-w-[10ch] font-mono text-xs tabular-nums lg:text-right">
          {data ? (
            `${data.total} ${data.total === 1 ? t.vote : t.votes}`
          ) : agg.kind === "loading" ? (
            <span
              aria-hidden
              className="inline-block h-3 w-12 rounded-bar bg-track align-middle"
            />
          ) : (
            <span aria-hidden>—</span>
          )}
        </span>
        <span
          aria-hidden
          className="ms-auto transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none lg:ms-0"
        >
          →
        </span>
      </span>
    </Link>
  );
}
