"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import { closePoll, publishPoll } from "@/app/actions/polls";
import { ButtonLabel } from "@/components/button-label";
import { useLocale } from "@/components/locale-provider";
import { OptionIcon } from "@/components/option-icon";
import { LETTERS } from "@/components/option-letters";
import { QrCode } from "@/components/qr-code";
import {
  Distribution,
  StatusBadge,
  TotalAnnouncer,
} from "@/components/results";
import { formatNumber, localizedPath, messages } from "@/lib/i18n";
import type { ActionState, PollOption, PollStatus } from "@/lib/types";
import { useAggregate } from "@/lib/use-aggregate";

const focusOnMount = (el: HTMLElement | null) => el?.focus();

const subscribeFullscreen = (onChange: () => void) => {
  document.addEventListener("fullscreenchange", onChange);

  return () => document.removeEventListener("fullscreenchange", onChange);
};

// A projected stage sits idle between votes; keep the screen from dimming while it is visible.
function useWakeLock() {
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    if (!("wakeLock" in navigator)) return;

    let sentinel: WakeLockSentinel | null = null;
    let pending = false;
    let active = true;

    const request = async () => {
      // A quick hide/show can fire while a request is in flight; a second lock would never be released.
      if (document.visibilityState !== "visible" || sentinel || pending) return;

      pending = true;

      try {
        const lock = await navigator.wakeLock.request("screen");

        if (!active) return void lock.release();

        sentinel = lock;
        setDenied(false);
        lock.addEventListener("release", () => {
          sentinel = null;
        });
      } catch {
        // Battery saver or a permissions policy can refuse the lock; the presenter should know the screen may dim.
        if (active) setDenied(true);
      } finally {
        pending = false;
      }
    };

    request();
    document.addEventListener("visibilitychange", request);

    return () => {
      active = false;
      document.removeEventListener("visibilitychange", request);
      sentinel?.release();
    };
  }, []);

  return denied;
}

export function PresentView({
  pollId,
  question,
  options,
  shareUrl,
  initialStatus,
}: {
  pollId: string;
  question: string;
  options: PollOption[];
  shareUrl: string;
  initialStatus: PollStatus;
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

  const fullscreenEnabled = useSyncExternalStore(
    subscribeFullscreen,
    () => document.fullscreenEnabled,
    () => false,
  );

  const fullscreen = useSyncExternalStore(
    subscribeFullscreen,
    () => document.fullscreenElement !== null,
    () => false,
  );

  const wakeLockDenied = useWakeLock();
  const [fullscreenFailed, setFullscreenFailed] = useState(false);

  const toggleFullscreen = async () => {
    setFullscreenFailed(false);

    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setFullscreenFailed(true);
    }
  };

  // Fullscreen belongs to the document, so it would outlive the stage after client navigation.
  useEffect(
    () => () => {
      if (!document.fullscreenElement) return;

      // Fullscreen can end on its own between the check and the call; that rejection is harmless.
      document.exitFullscreen().catch(console.warn);
    },
    [],
  );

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

  const status =
    data?.status ?? (agg.kind === "missing" ? "draft" : initialStatus);

  const closed = status === "closed";
  const liveError = agg.kind === "error";

  return (
    <div className="fixed inset-0 z-30 flex flex-col overflow-y-auto overscroll-contain bg-background">
      <div className="grid gap-3 border-b border-border px-[4vw] py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="flex items-center gap-4">
          <StatusBadge status={status} total={data?.total} />
          {data && (
            <p className="font-mono text-lg tabular-nums">
              {formatNumber(locale, data.total)}{" "}
              {data.total === 1 ? t.vote : t.votes}
            </p>
          )}
          {data && <TotalAnnouncer total={data.total} />}
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {wakeLockDenied && (
            <p className="text-sm text-muted">{t.wakeLockDenied}</p>
          )}
          {fullscreenFailed && (
            <p role="alert" className="text-sm text-alert">
              {t.fullscreenFailed}
            </p>
          )}
          {result && !result.ok && (
            <p role="alert" className="text-sm text-alert">
              {result.message}
            </p>
          )}
          {status === "draft" && (
            <button
              type="button"
              disabled={pending || liveError}
              onClick={() => run(publishPoll)}
              className="btn-primary text-sm"
            >
              <ButtonLabel
                idle={t.publish}
                active={t.publishing}
                pending={pending}
              />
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
                  disabled={pending || liveError}
                  onClick={() => run(closePoll)}
                  className="btn-primary text-sm"
                >
                  <ButtonLabel
                    idle={t.confirmCloseAction}
                    active={t.closing}
                    pending={pending}
                  />
                </button>
              </>
            ) : (
              <button
                ref={closeTriggerRef}
                type="button"
                disabled={pending || liveError}
                onClick={() => setConfirming(true)}
                className="btn-secondary text-sm"
              >
                {t.close}
              </button>
            ))}
          {fullscreenEnabled && (
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-pressed={fullscreen}
              className="btn-secondary text-sm"
            >
              {t.fullscreen}
            </button>
          )}
          <Link ref={exitRef} href={back} className="btn-secondary text-sm">
            {t.exitPresent}
            <kbd className="font-mono text-xs text-muted">Esc</kbd>
          </Link>
        </div>
      </div>

      <div
        className={`grid flex-1 items-center gap-12 px-[4vw] py-[5svh] ${closed ? "" : "lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"}`}
      >
        <div className="flex min-w-0 flex-col gap-[5svh]">
          {closed && <span className="eyebrow">{t.finalResults}</span>}
          <h1 className="text-[clamp(2rem,4.4vw,4.5rem)] leading-[1.05] font-semibold tracking-tight text-balance">
            {question}
          </h1>
          {data || (agg.kind === "loading" && status !== "draft") ? (
            <Distribution options={options} data={data} size="stage" />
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
          {status === "draft" && !liveError && (
            <p className="text-lg text-muted">{t.waitingToOpen}</p>
          )}
          {liveError && (
            <p role="alert" className="text-lg text-alert">
              {t.liveError}
            </p>
          )}
        </div>

        {!closed && (
          <aside className="flex min-w-0 flex-col items-center gap-4 text-center">
            <QrCode
              value={shareUrl}
              label={`${t.scanToVote}: ${shareUrl}`}
              className="h-auto w-[min(36svh,22rem)] max-w-full"
            />
            <p className="text-xl font-semibold">{t.scanToVote}</p>
            <p className="text-muted">
              {t.orVisit}{" "}
              <span className="font-mono wrap-anywhere text-foreground">
                {shareUrl.replace(/^https?:\/\//, "")}
              </span>
            </p>
          </aside>
        )}
      </div>
    </div>
  );
}
