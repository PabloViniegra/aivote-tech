"use client";

import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { OptionIcon } from "@/components/option-icon";
import { Distribution, StatusBadge } from "@/components/results";
import { LETTERS, OptionsSkeleton } from "@/components/vote-poll";
import { localizedPath, messages } from "@/lib/i18n";
import type { PollOption } from "@/lib/types";
import { type AggregateState, useAggregate } from "@/lib/use-aggregate";

export function LivePreview({
  pollId,
  question,
  options,
  votedOptionId,
}: {
  pollId: string;
  question: string;
  options: PollOption[];
  votedOptionId: string | null;
}) {
  const locale = useLocale();
  const t = messages(locale);
  const agg = useAggregate(pollId);
  const href = localizedPath(locale, `/p/${pollId}`);
  const data = agg.kind === "ready" ? agg.data : null;

  const showResults =
    data !== null && (votedOptionId !== null || data.status === "closed");

  return (
    <div className="flex flex-col gap-5 rounded-control border border-border bg-surface p-6">
      <div className="flex items-center justify-between gap-4">
        <span className="eyebrow">{t.featuredPoll}</span>
        {data && <StatusBadge status={data.status} total={data.total} />}
      </div>
      {showResults ? (
        <Link
          href={href}
          className="text-lg font-semibold text-balance hover:underline hover:underline-offset-4"
        >
          {question}
        </Link>
      ) : (
        <p className="text-lg font-semibold text-balance">{question}</p>
      )}
      <LivePreviewBody
        agg={agg}
        href={href}
        options={options}
        votedOptionId={votedOptionId}
      />
    </div>
  );
}

function LivePreviewBody({
  agg,
  href,
  options,
  votedOptionId,
}: {
  agg: AggregateState;
  href: string;
  options: PollOption[];
  votedOptionId: string | null;
}) {
  const t = messages(useLocale());

  if (agg.kind === "error") {
    return (
      <p role="alert" className="text-sm text-muted">
        {t.resultsError}
      </p>
    );
  }

  if (agg.kind === "missing") {
    return <p className="text-sm text-muted">{t.notOpen}</p>;
  }

  const data = agg.kind === "ready" ? agg.data : null;
  const voted = votedOptionId !== null;

  if (voted && !data) {
    return (
      <div aria-busy className="flex flex-col gap-3">
        <span className="sr-only">{t.loadingLive}</span>
        <OptionsSkeleton count={options.length} />
      </div>
    );
  }

  if (data && (voted || data.status === "closed")) {
    return (
      <div className="flex flex-col gap-4">
        <Distribution
          options={options}
          data={data}
          highlightId={votedOptionId}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-muted">
          <span className="font-mono text-xs tabular-nums">
            {data.total} {data.total === 1 ? t.vote : t.votes}
            {data.status === "open" ? ` ${t.soFar}` : ""}
          </span>
          {voted && <span className="text-xs">{t.alreadyVoted}</span>}
        </div>
      </div>
    );
  }

  return (
    <div aria-busy={agg.kind === "loading"} className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {options.map((o, i) => {
          const count = data?.counts[o.id] ?? 0;
          const pct = data?.total ? Math.round((count / data.total) * 100) : 0;

          return (
            <li key={o.id}>
              <Link
                href={`${href}?choice=${o.id}`}
                className="relative flex items-center gap-4 overflow-hidden rounded-control border border-border bg-background px-4 py-3 transition-colors hover:border-muted"
              >
                <span
                  aria-hidden
                  className="grid size-7 shrink-0 place-items-center rounded-control border border-border font-mono text-xs text-muted"
                >
                  {LETTERS[i]}
                </span>
                {o.icon && <OptionIcon src={o.icon} />}
                <span className="flex-1">{o.label}</span>
                {data && (
                  <span className="font-mono text-sm text-muted tabular-nums">
                    {pct}%
                  </span>
                )}
                <span
                  aria-hidden
                  className="absolute bottom-0 left-0 h-0.5 w-full translate-x-(--bar) bg-signal transition-[translate] duration-500 ease-out starting:-translate-x-full motion-reduce:transition-none"
                  style={{ "--bar": `${pct - 100}%` }}
                />
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-muted">
        {!data ? (
          <span className="sr-only">{t.loadingLive}</span>
        ) : data.total ? (
          <span className="font-mono text-xs tabular-nums">
            {data.total} {data.total === 1 ? t.vote : t.votes} {t.soFar}
          </span>
        ) : (
          t.beFirst
        )}
      </p>
    </div>
  );
}

export function LivePreviewSkeleton({
  question,
  optionCount,
}: {
  question: string;
  optionCount: number;
}) {
  const t = messages(useLocale());

  return (
    <div
      aria-busy
      className="flex flex-col gap-5 rounded-control border border-border bg-surface p-6"
    >
      <span className="sr-only">{t.loadingLive}</span>
      <div className="flex items-center justify-between gap-4">
        <span className="eyebrow">{t.featuredPoll}</span>
      </div>
      <p className="text-lg font-semibold text-balance">{question}</p>
      <OptionsSkeleton count={optionCount} />
    </div>
  );
}
