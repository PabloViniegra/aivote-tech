"use client";

import { useState, useTransition } from "react";
import { closePoll, publishPoll } from "@/app/actions/polls";
import { useLocale } from "@/components/locale-provider";
import { Distribution, StatusBadge, Timeline } from "@/components/results";
import { localizedPath, messages } from "@/lib/i18n";
import type { ActionState, PollOption } from "@/lib/types";
import { useAggregate } from "@/lib/use-aggregate";

export function PollAdmin({
  pollId,
  options,
}: {
  pollId: string;
  options: PollOption[];
}) {
  const locale = useLocale();
  const t = messages(locale);
  const agg = useAggregate(pollId);
  const [result, setResult] = useState<ActionState>(null);
  const [pending, startTransition] = useTransition();

  const run = (fn: typeof publishPoll) =>
    startTransition(async () => setResult(await fn(pollId, locale)));

  if (agg.kind === "loading") {
    return (
      <div aria-busy className="flex flex-col gap-6">
        <span className="sr-only">{t.loadingLive}</span>
        <div className="h-24 rounded-control bg-track motion-safe:animate-pulse" />
        <div className="h-48 rounded-control bg-track motion-safe:animate-pulse" />
      </div>
    );
  }

  if (agg.kind === "error") {
    return (
      <p
        role="alert"
        className="rounded-control border border-alert/40 px-4 py-3 text-alert"
      >
        {t.liveError}
      </p>
    );
  }

  const status = agg.kind === "missing" ? "draft" : agg.data.status;
  const data = agg.kind === "ready" ? agg.data : null;

  const leader =
    data && data.total > 0
      ? options.reduce((best, o) =>
          (data.counts[o.id] ?? 0) > (data.counts[best.id] ?? 0) ? o : best,
        )
      : null;

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4 rounded-control border border-border p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <StatusBadge status={status} />
          <p className="text-sm text-muted">
            {status === "draft" && t.statusDraft}
            {status === "open" && t.statusOpen}
            {status === "closed" && t.statusClosed}
          </p>
        </div>
        {status === "draft" && (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(publishPoll)}
            className="btn-primary shrink-0"
          >
            {pending ? t.publishing : t.publish}
          </button>
        )}
        {status === "open" && (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(closePoll)}
            className="btn-secondary shrink-0"
          >
            {pending ? t.closing : t.close}
          </button>
        )}
      </div>

      {result && !result.ok && (
        <p role="alert" className="text-sm text-alert">
          {result.message}
        </p>
      )}

      {status !== "draft" && <ShareLink pollId={pollId} />}

      {data ? (
        <>
          <dl className="grid grid-cols-2 divide-x divide-border rounded-control border border-border">
            <div className="flex flex-col gap-1 p-5">
              <dt className="eyebrow">{t.totalVotes}</dt>
              <dd className="text-4xl font-semibold tabular-nums">
                {data.total}
              </dd>
            </div>
            <div className="flex min-w-0 flex-col gap-1 p-5">
              <dt className="eyebrow">{t.leading}</dt>
              <dd className="truncate text-lg font-medium">
                {leader?.label ?? (
                  <span className="text-muted">{t.noVotes}</span>
                )}
              </dd>
            </div>
          </dl>
          <section aria-labelledby="dist" className="flex flex-col gap-4">
            <h2 id="dist" className="text-lg font-semibold">
              {t.distribution}
            </h2>
            <Distribution options={options} data={data} />
          </section>
          <section aria-labelledby="time" className="flex flex-col gap-4">
            <h2 id="time" className="text-lg font-semibold">
              {t.timeline}
            </h2>
            <Timeline hourly={data.hourly} />
          </section>
        </>
      ) : (
        <section aria-labelledby="opts" className="flex flex-col gap-4">
          <h2 id="opts" className="text-lg font-semibold">
            {t.options}
          </h2>
          <ol className="flex flex-col divide-y divide-border rounded-control border border-border">
            {options.map((o, i) => (
              <li key={o.id} className="flex gap-4 px-4 py-3">
                <span className="font-mono text-sm text-muted">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {o.label}
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}

function ShareLink({ pollId }: { pollId: string }) {
  const locale = useLocale();
  const t = messages(locale);
  const [copied, setCopied] = useState(false);
  const path = localizedPath(locale, `/p/${pollId}`);

  const copy = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}${path}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="eyebrow">{t.shareLink}</span>
      <div className="flex items-center gap-2 rounded-control border border-border py-1.5 pr-1.5 pl-4">
        <a
          href={path}
          className="min-w-0 flex-1 truncate font-mono text-sm hover:underline"
        >
          {path}
        </a>
        <button
          type="button"
          onClick={copy}
          className="btn-secondary shrink-0 py-1 text-sm"
        >
          {copied ? t.copied : t.copyLink}
        </button>
        <output className="sr-only">{copied ? t.linkCopied : ""}</output>
      </div>
    </div>
  );
}
