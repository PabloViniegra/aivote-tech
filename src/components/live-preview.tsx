"use client";

import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { Distribution, StatusBadge } from "@/components/results";
import { LETTERS } from "@/components/vote-poll";
import { localizedPath, messages } from "@/lib/i18n";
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
  const locale = useLocale();
  const t = messages(locale);
  const agg = useAggregate(pollId);
  const href = localizedPath(locale, `/p/${pollId}`);
  const data = agg.kind === "ready" ? agg.data : null;
  const open = data?.status === "open";

  return (
    <div className="flex flex-col gap-5 rounded-control border border-border bg-surface p-6">
      <div className="flex items-center justify-between gap-4">
        <span className="eyebrow">{t.featuredPoll}</span>
        {data && <StatusBadge status={data.status} />}
      </div>
      <p className="text-lg font-semibold text-balance">{question}</p>
      {data && data.total > 0 ? (
        <>
          <Distribution options={options} data={data} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs text-muted tabular-nums">
              {data.total} {data.total === 1 ? t.vote : t.votes} {t.soFar}
            </p>
            {open && (
              <Link href={href} className="btn-secondary text-sm">
                {t.castVote}
              </Link>
            )}
          </div>
        </>
      ) : agg.kind === "error" ? (
        <p role="alert" className="text-sm text-muted">
          {t.resultsError}
        </p>
      ) : agg.kind === "missing" ? (
        <p className="text-sm text-muted">{t.notOpen}</p>
      ) : (
        <div aria-busy={agg.kind === "loading"} className="flex flex-col gap-3">
          <ul className="flex flex-col gap-2">
            {options.map((o, i) => (
              <li key={o.id}>
                <Link
                  href={`${href}?choice=${o.id}`}
                  className="flex items-center gap-4 rounded-control border border-border bg-background px-4 py-3 transition-colors hover:border-muted"
                >
                  <span
                    aria-hidden
                    className="grid size-7 shrink-0 place-items-center rounded-control border border-border font-mono text-xs text-muted"
                  >
                    {LETTERS[i]}
                  </span>
                  {o.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted">
            {agg.kind === "loading" ? (
              <span className="sr-only">{t.loadingLive}</span>
            ) : (
              t.beFirst
            )}
          </p>
        </div>
      )}
    </div>
  );
}
