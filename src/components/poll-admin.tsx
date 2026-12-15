"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { closePoll, deletePoll, publishPoll } from "@/app/actions/polls";
import { ButtonLabel } from "@/components/button-label";
import { CopyLinkButton } from "@/components/copy-link-button";
import { useLocale } from "@/components/locale-provider";
import { OptionIcon } from "@/components/option-icon";
import { QrCode } from "@/components/qr-code";
import {
  Distribution,
  leadingOptions,
  StatusBadge,
  Timeline,
  TotalAnnouncer,
} from "@/components/results";
import { ShareButton } from "@/components/share-button";
import { formatNumber, localizedPath, messages } from "@/lib/i18n";
import type { ActionState, PollOption, PollStatus } from "@/lib/types";
import { useAggregate } from "@/lib/use-aggregate";

type Confirmable = "close" | "delete";

// Stable identity so React calls it once on mount, not on every live update.
const focusOnMount = (el: HTMLElement | null) => el?.focus();

export function PollAdmin({
  pollId,
  options,
  shareUrl,
  initialStatus,
}: {
  pollId: string;
  options: PollOption[];
  shareUrl: string;
  initialStatus: PollStatus;
}) {
  const locale = useLocale();
  const t = messages(locale);
  const agg = useAggregate(pollId);
  const [result, setResult] = useState<ActionState>(null);
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState<Confirmable | null>(null);
  const [running, setRunning] = useState<typeof publishPoll | null>(null);
  const returnFocus = useRef<Confirmable | null>(null);

  const cancel = () => {
    returnFocus.current = confirming;
    setConfirming(null);
  };

  const triggerRef = (kind: Confirmable) => (el: HTMLButtonElement | null) => {
    if (el && returnFocus.current === kind) {
      returnFocus.current = null;
      el.focus();
    }
  };

  const run = (fn: typeof publishPoll) =>
    startTransition(async () => {
      setRunning(() => fn);
      setResult(await fn(pollId, locale));
    });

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

  const data = agg.kind === "ready" ? agg.data : null;

  const status =
    data?.status ?? (agg.kind === "missing" ? "draft" : initialStatus);

  const leaders = data ? leadingOptions(options, data) : [];

  return (
    <div aria-busy={agg.kind === "loading"} className="flex flex-col gap-10">
      <div className="flex flex-col gap-4 rounded-control border border-border p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <StatusBadge status={status} total={data?.total} />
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
            <ButtonLabel
              idle={t.publish}
              active={t.publishing}
              pending={pending && running === publishPoll}
            />
          </button>
        )}
        {status === "open" && confirming !== "close" && (
          <button
            ref={triggerRef("close")}
            type="button"
            onClick={() => setConfirming("close")}
            className="btn-secondary shrink-0"
          >
            {t.close}
          </button>
        )}
      </div>

      {status === "open" && confirming === "close" && (
        <ConfirmPanel
          message={t.confirmClose}
          confirmLabel={pending ? t.closing : t.confirmCloseAction}
          pending={pending}
          onCancel={cancel}
          onConfirm={() => run(closePoll)}
        />
      )}

      {result && !result.ok && (
        <p role="alert" className="text-sm text-alert">
          {result.message}
        </p>
      )}
      {result?.ok && result.message && (
        <output
          key={result.message}
          ref={focusOnMount}
          tabIndex={-1}
          className="animate-rise text-sm text-muted focus:outline-none"
        >
          {result.message}
        </output>
      )}

      <ShareLink
        pollId={pollId}
        shareUrl={shareUrl}
        draft={status === "draft"}
      />

      {data ? (
        <>
          <dl className="grid grid-cols-2 divide-x divide-border rounded-control border border-border">
            <div className="flex flex-col gap-1 p-5">
              <dt className="eyebrow">{t.totalVotes}</dt>
              <dd className="text-4xl font-semibold tabular-nums">
                {formatNumber(locale, data.total)}
                <TotalAnnouncer total={data.total} />
              </dd>
            </div>
            <div className="flex min-w-0 flex-col gap-1 p-5">
              <dt className="eyebrow">
                {leaders.length > 1 ? t.tie : t.leading}
              </dt>
              <dd className="line-clamp-2 text-lg font-medium">
                {leaders.length ? (
                  leaders.map((o) => o.label).join(" · ")
                ) : (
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
      ) : status === "draft" ? (
        <section aria-labelledby="opts" className="flex flex-col gap-4">
          <h2 id="opts" className="text-lg font-semibold">
            {t.options}
          </h2>
          <ol className="flex flex-col divide-y divide-border rounded-control border border-border">
            {options.map((o, i) => (
              <li key={o.id} className="flex items-center gap-4 px-4 py-3">
                <span className="font-mono text-sm text-muted">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {o.icon && <OptionIcon src={o.icon} />}
                {o.label}
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <div className="flex flex-col gap-10">
          <span className="sr-only">{t.loadingLive}</span>
          <div className="h-28 rounded-control bg-track motion-safe:animate-pulse" />
          <div className="flex flex-col gap-4" aria-hidden>
            {options.map((option) => (
              <div
                key={option.id}
                className="h-9 rounded-control bg-track motion-safe:animate-pulse"
              />
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4 border-t border-border pt-6">
        {confirming === "delete" ? (
          <ConfirmPanel
            message={t.confirmDelete}
            confirmLabel={
              pending && running === deletePoll
                ? t.deleting
                : t.confirmDeleteAction
            }
            pending={pending}
            onCancel={cancel}
            onConfirm={() => run(deletePoll)}
          />
        ) : (
          <div className="flex flex-wrap gap-2">
            {status === "draft" && (
              <Link
                href={localizedPath(locale, `/dashboard/${pollId}/edit`)}
                className="btn-secondary text-sm"
              >
                {t.edit}
              </Link>
            )}
            <Link
              href={localizedPath(locale, `/dashboard/new?from=${pollId}`)}
              className="btn-secondary text-sm"
            >
              {t.duplicate}
            </Link>
            {status === "draft" && (
              <button
                ref={triggerRef("delete")}
                type="button"
                disabled={pending}
                onClick={() => setConfirming("delete")}
                className="btn-secondary text-sm text-alert"
              >
                {t.deleteDraft}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ConfirmPanel({
  message,
  confirmLabel,
  pending,
  onCancel,
  onConfirm,
}: {
  message: string;
  confirmLabel: string;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const t = messages(useLocale());
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => cancelRef.current?.focus(), []);

  return (
    <div className="animate-rise flex flex-col gap-4 rounded-control border border-alert/40 p-5 sm:flex-row sm:items-center sm:justify-between">
      <output className="font-medium">{message}</output>
      <div className="flex shrink-0 gap-2">
        <button
          ref={cancelRef}
          type="button"
          disabled={pending}
          onClick={onCancel}
          className="btn-secondary"
        >
          {t.cancel}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={onConfirm}
          className="btn-primary"
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  );
}

function ShareLink({
  pollId,
  shareUrl,
  draft,
}: {
  pollId: string;
  shareUrl: string;
  draft: boolean;
}) {
  const locale = useLocale();
  const t = messages(locale);

  return (
    <section
      aria-labelledby="share"
      className="flex flex-col gap-5 rounded-control border border-border p-5 sm:flex-row sm:items-center"
    >
      <QrCode
        value={shareUrl}
        label={`${t.scanToVote}: ${shareUrl}`}
        className="size-28 shrink-0 self-start"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <h2 id="share" className="eyebrow">
          {t.shareLink}
        </h2>
        <Link
          href={localizedPath(locale, `/p/${pollId}`)}
          className="font-mono text-lg break-all hover:underline"
        >
          {shareUrl.replace(/^https?:\/\//, "")}
        </Link>
        {draft && <p className="text-sm text-muted">{t.draftShareHint}</p>}
        <div className="flex flex-wrap gap-2">
          <CopyLinkButton url={shareUrl} />
          <ShareButton url={shareUrl} />
          <Link
            href={localizedPath(locale, `/dashboard/${pollId}/present`)}
            className="btn-secondary text-sm"
          >
            {t.present}
          </Link>
        </div>
      </div>
    </section>
  );
}
