"use client";

import Link from "next/link";
import { type ReactNode, useId } from "react";
import { useLocale } from "@/components/locale-provider";
import { OptionIcon } from "@/components/option-icon";
import { LETTERS, OptionsSkeleton } from "@/components/option-letters";
import { Distribution, StatusBadge } from "@/components/results";
import { formatNumber, localizedPath, messages } from "@/lib/i18n";
import type { Aggregate, PollOption } from "@/lib/types";
import { useAggregate } from "@/lib/use-aggregate";

function PreviewFrame({
  question,
  pollId,
  data,
  children,
}: {
  question: string;
  pollId: string;
  data?: Aggregate | null;
  children: ReactNode;
}) {
  const locale = useLocale();
  const t = messages(locale);

  return (
    <article
      aria-busy={data === undefined}
      className="flex min-w-0 flex-col gap-4 rounded-control border border-border bg-surface p-5 sm:p-6"
    >
      <h2 className="text-xl leading-tight font-semibold tracking-tight text-balance sm:text-2xl">
        {data === null ? (
          question
        ) : (
          <Link
            href={localizedPath(locale, `/p/${pollId}`)}
            className="hover:underline hover:underline-offset-4"
          >
            {question}
          </Link>
        )}
      </h2>
      <div className="flex min-h-8 items-center justify-between gap-2">
        <span className="eyebrow">{t.featuredPoll}</span>
        {data && <StatusBadge status={data.status} total={data.total} />}
      </div>
      {children}
    </article>
  );
}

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
  const voted = votedOptionId !== null;
  const showResults = data !== null && (voted || data.status === "closed");
  const unavailable = agg.kind === "error" || agg.kind === "missing";
  const hintId = useId();

  const optionRow =
    "flex min-h-13.5 items-center gap-3 rounded-control border border-border bg-background px-3 py-2";

  const hint =
    agg.kind === "error"
      ? t.resultsError
      : agg.kind === "missing"
        ? t.resultsWhenOpen
        : voted
          ? t.alreadyVoted
          : data?.status === "closed"
            ? t.finalResults
            : data?.total === 0
              ? t.beFirst
              : t.pickToVote;

  return (
    <PreviewFrame
      pollId={pollId}
      question={question}
      data={agg.kind === "loading" ? undefined : data}
    >
      {showResults ? (
        <Distribution
          options={options}
          data={data}
          highlightId={votedOptionId}
          size="preview"
        />
      ) : voted && agg.kind === "loading" ? (
        <OptionsSkeleton count={options.length} rowClassName="h-13.5" />
      ) : (
        <ul className="flex flex-col gap-2">
          {options.map((option, i) => {
            const content = (
              <>
                <span
                  aria-hidden
                  className="grid size-7 shrink-0 place-items-center rounded-control border border-border font-mono text-xs text-muted group-focus-visible:border-foreground group-focus-visible:text-foreground group-hover:border-foreground group-hover:text-foreground"
                >
                  {LETTERS[i]}
                </span>
                {option.icon && <OptionIcon src={option.icon} />}
                <span className="min-w-0 wrap-break-word">{option.label}</span>
              </>
            );

            return (
              <li key={option.id}>
                {unavailable ? (
                  <div className={optionRow}>{content}</div>
                ) : (
                  <Link
                    href={`${href}?choice=${option.id}`}
                    aria-describedby={hintId}
                    className={`group ${optionRow} transition-colors hover:border-muted motion-reduce:transition-none`}
                  >
                    {content}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <div className="grid min-h-19 content-start gap-1 border-t border-border pt-3 text-sm text-muted">
        {unavailable ? (
          <Link
            href={href}
            aria-describedby={hintId}
            className="w-fit text-foreground underline underline-offset-4"
          >
            {t.openPoll}
          </Link>
        ) : (
          <p className="min-h-5 font-mono text-xs tabular-nums">
            {data
              ? `${formatNumber(locale, data.total)} ${data.total === 1 ? t.vote : t.votes}${data.status === "open" ? ` ${t.soFar}` : ""}`
              : null}
          </p>
        )}
        <p id={hintId} role={agg.kind === "error" ? "alert" : undefined}>
          {hint}
        </p>
      </div>
    </PreviewFrame>
  );
}

export function LivePreviewSkeleton({
  pollId,
  question,
  optionCount,
}: {
  pollId: string;
  question: string;
  optionCount: number;
}) {
  const t = messages(useLocale());

  return (
    <PreviewFrame pollId={pollId} question={question}>
      <span className="sr-only">{t.loadingLive}</span>
      <OptionsSkeleton count={optionCount} rowClassName="h-13.5" />
      <div aria-hidden className="min-h-19 border-t border-border" />
    </PreviewFrame>
  );
}
