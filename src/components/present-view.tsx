"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { closePoll, publishPoll } from "@/app/actions/polls";
import { useLocale } from "@/components/locale-provider";
import { OptionIcon } from "@/components/option-icon";
import { LETTERS } from "@/components/option-letters";
import { QrCode } from "@/components/qr-code";
import {
  Distribution,
  StatusBadge,
  TotalAnnouncer,
} from "@/components/results";
import { localizedPath, messages } from "@/lib/i18n";
import type { ActionState, Aggregate, PollOption } from "@/lib/types";
import { useAggregate } from "@/lib/use-aggregate";

const EMPTY: Aggregate = { status: "open", total: 0, counts: {}, hourly: {} };

const focusOnMount = (el: HTMLElement | null) => el?.focus();

export function PresentView({
  pollId,
  question,
  options,
  shareUrl,
}: {
  pollId: string;
  question: string;
  options: PollOption[];
  shareUrl: string;
}) {
  const locale = useLocale();
  const t = messages(locale);
  const router = useRouter();
  const agg = useAggregate(pollId);
  const back = localizedPath(locale, `/dashboard/${pollId}`);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<ActionState>(null);
  const [pending, startTransition] = useTransition();
  const returnFocus = useRef(false);
  const exitRef = useRef<HTMLAnchorElement>(null);

  const cancelConfirm = () => {
    returnFocus.current = true;
    setConfirming(false);
  };

  const closeTriggerRef = (el: HTMLButtonElement | null) => {
    if (el && returnFocus.current) {
      returnFocus.current = false;
      el.focus();
    }
  };

  const run = (fn: typeof publishPoll) =>
    startTransition(async () => {
      const next = await fn(pollId, locale);

      setResult(next);
      setConfirming(false);

      // The clicked button unmounts once the new status arrives, so park focus on a control that stays.
      if (next?.ok) exitRef.current?.focus();
      else if (fn === closePoll) returnFocus.current = true;
    });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;

      if (confirming) {
        returnFocus.current = true;
        setConfirming(false);
      } else router.push(back);
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [router, back, confirming]);

  // The stage overlays the site chrome, which must not stay reachable by Tab behind it.
  useEffect(() => {
    const chrome = document.querySelectorAll<HTMLElement>(
      'body > a[href="#main"], body > header, body > footer',
    );

    for (const el of chrome) el.inert = true;

    return () => {
      for (const el of chrome) el.inert = false;
    };
  }, []);

  const data = agg.kind === "ready" ? agg.data : null;
  const status = data?.status ?? (agg.kind === "missing" ? "draft" : null);
  const closed = status === "closed";

  return (
    <div className="fixed inset-0 z-30 flex flex-col overflow-y-auto bg-background">
      <div className="flex items-center justify-between gap-4 border-b border-border px-[4vw] py-4">
        <div className="flex items-center gap-4">
          {status && <StatusBadge status={status} total={data?.total} />}
          {data && (
            <p className="font-mono text-lg tabular-nums">
              {data.total} {data.total === 1 ? t.vote : t.votes}
            </p>
          )}
          {data && <TotalAnnouncer total={data.total} />}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {result && !result.ok && (
            <p role="alert" className="text-sm text-alert">
              {result.message}
            </p>
          )}
          {status === "draft" && (
            <button
              type="button"
              disabled={pending}
              onClick={() => run(publishPoll)}
              className="btn-primary text-sm"
            >
              {pending ? t.publishing : t.publish}
            </button>
          )}
          {status === "open" &&
            (confirming ? (
              <>
                <output className="text-sm font-medium">
                  {t.confirmClose}
                </output>
                <button
                  ref={focusOnMount}
                  type="button"
                  disabled={pending}
                  onClick={cancelConfirm}
                  className="btn-secondary text-sm"
                >
                  {t.cancel}
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => run(closePoll)}
                  className="btn-primary text-sm"
                >
                  {pending ? t.closing : t.confirmCloseAction}
                </button>
              </>
            ) : (
              <button
                ref={closeTriggerRef}
                type="button"
                onClick={() => setConfirming(true)}
                className="btn-secondary text-sm"
              >
                {t.close}
              </button>
            ))}
          <Link ref={exitRef} href={back} className="btn-secondary text-sm">
            {t.exitPresent}
            <kbd className="font-mono text-xs text-muted">Esc</kbd>
          </Link>
        </div>
      </div>

      <div className="grid flex-1 items-center gap-12 px-[4vw] py-[5vh] lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex flex-col gap-[5vh]">
          {closed && <span className="eyebrow">{t.finalResults}</span>}
          <h1 className="text-[clamp(2rem,4.4vw,4.5rem)] leading-[1.05] font-semibold tracking-tight text-balance">
            {question}
          </h1>
          {data || agg.kind === "loading" ? (
            <Distribution options={options} data={data ?? EMPTY} size="stage" />
          ) : (
            <ol className="flex flex-col gap-3 text-[clamp(1.25rem,2.4vw,2.25rem)]">
              {options.map((o, i) => (
                <li key={o.id} className="flex items-center gap-5">
                  <span
                    aria-hidden
                    className="grid size-[1.6em] shrink-0 place-items-center rounded-control border border-border font-mono text-[0.6em] text-muted"
                  >
                    {LETTERS[i]}
                  </span>
                  {o.icon && <OptionIcon src={o.icon} size="stage" />}
                  {o.label}
                </li>
              ))}
            </ol>
          )}
          {agg.kind === "missing" && (
            <p className="text-lg text-muted">{t.waitingToOpen}</p>
          )}
          {agg.kind === "error" && (
            <p role="alert" className="text-lg text-alert">
              {t.liveError}
            </p>
          )}
        </div>

        {!closed && (
          <aside className="flex flex-col items-center gap-4 text-center">
            <QrCode
              value={shareUrl}
              label={`${t.scanToVote}: ${shareUrl}`}
              className="size-[min(36vh,22rem)]"
            />
            <p className="text-xl font-semibold">{t.scanToVote}</p>
            <p className="text-muted">
              {t.orVisit}{" "}
              <span className="font-mono text-foreground">
                {shareUrl.replace(/^https?:\/\//, "")}
              </span>
            </p>
          </aside>
        )}
      </div>
    </div>
  );
}
