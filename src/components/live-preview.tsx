"use client";

import Link from "next/link";
import { useId } from "react";
import { useLocale } from "@/components/locale-provider";
import { OptionIcon } from "@/components/option-icon";
import { LETTERS, OptionsSkeleton } from "@/components/option-letters";
import { Distribution, StatusBadge } from "@/components/results";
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
      <div className="flex min-h-7.5 items-center justify-between gap-4">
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
  const hintId = useId();

  if (agg.kind === "error" || agg.kind === "missing") {
    return (
      <div className="flex flex-col items-start gap-3 text-sm text-muted">
        <p role={agg.kind === "error" ? "alert" : undefined}>
          {agg.kind === "error" ? t.resultsError : t.resultsWhenOpen}
        </p>
        <Link
          href={href}
          className="text-foreground underline underline-offset-4 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center"
        >
          {t.openPoll}
        </Link>
      </div>
    );
  }

  const data = agg.kind === "ready" ? agg.data : null;
  const voted = votedOptionId !== null;

  if (voted && !data) {
    return (
      <div aria-busy className="flex flex-col gap-3">
        <span className="sr-only">{t.loadingLive}</span>
        <OptionsSkeleton count={options.length} rowClassName="h-13.5" />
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
        {options.map((o, i) => (
          <li key={o.id}>
            <Link
              href={`${href}?choice=${o.id}`}
              aria-describedby={hintId}
              className="flex items-center gap-4 rounded-control border border-border bg-background px-4 py-3 transition-colors hover:border-muted"
            >
              <span
                aria-hidden
                className="grid size-7 shrink-0 place-items-center rounded-control border border-border font-mono text-xs text-muted"
              >
                {LETTERS[i]}
              </span>
              {o.icon && <OptionIcon src={o.icon} />}
              <span className="flex-1">{o.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="flex flex-col gap-1 text-sm text-muted">
        {!data && <span className="sr-only">{t.loadingLive}</span>}
        <span className="h-4 font-mono text-xs tabular-nums">
          {data?.total
            ? `${data.total} ${data.total === 1 ? t.vote : t.votes} ${t.soFar}`
            : null}
        </span>
        <span id={hintId}>{data?.total === 0 ? t.beFirst : t.pickToVote}</span>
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
      <div className="flex min-h-7.5 items-center justify-between gap-4">
        <span className="eyebrow">{t.featuredPoll}</span>
      </div>
      <p className="text-lg font-semibold text-balance">{question}</p>
      <div className="flex flex-col gap-3">
        <OptionsSkeleton count={optionCount} rowClassName="h-13.5" />
        <div className="flex flex-col gap-1">
          <span className="h-4" />
          <span className="h-5" />
        </div>
      </div>
    </div>
  );
}
