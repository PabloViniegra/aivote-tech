"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { vote } from "@/app/actions/polls";
import { ButtonLabel } from "@/components/button-label";
import { useLocale } from "@/components/locale-provider";
import { OptionIcon } from "@/components/option-icon";
import { LETTERS } from "@/components/option-letters";
import {
  Distribution,
  StatusBadge,
  TotalAnnouncer,
} from "@/components/results";
import { formatNumber, localizedPath, loginPath, messages } from "@/lib/i18n";
import type { Aggregate, PollOption } from "@/lib/types";
import { useAggregate } from "@/lib/use-aggregate";
import { resolveVoteShortcutIndex } from "@/lib/vote-shortcuts";

export type Viewer =
  | { kind: "guest"; unverified: boolean }
  | { kind: "member"; votedOptionId: string | null };

const focusOnMount = (el: HTMLElement | null) => el?.focus();

export function VotePoll({
  pollId,
  options,
  initialStatus,
  viewer,
  initialChoice,
}: {
  pollId: string;
  options: PollOption[];
  initialStatus: Aggregate["status"];
  viewer: Viewer;
  initialChoice: string | null;
}) {
  const locale = useLocale();
  const t = messages(locale);
  const router = useRouter();
  const agg = useAggregate(pollId);
  const [selected, setSelected] = useState(initialChoice);

  const [state, action, pending] = useActionState(
    vote.bind(null, pollId, locale),
    null,
  );

  const resultsRef = useRef<HTMLElement>(null);
  const fieldsetRef = useRef<HTMLFieldSetElement>(null);

  const data = agg.kind === "ready" ? agg.data : null;
  const status = data?.status ?? initialStatus;

  const votedId =
    state?.ok === true
      ? selected
      : viewer.kind === "member"
        ? viewer.votedOptionId
        : null;

  const voted = votedId !== null;
  const guest = viewer.kind === "guest";

  const canPick =
    agg.kind !== "error" &&
    agg.kind !== "missing" &&
    status === "open" &&
    !voted &&
    !(guest && viewer.unverified);

  // On phones the results sit below the fold, so the confirmed vote would otherwise land off-screen.
  useEffect(() => {
    const results = resultsRef.current;

    if (!state?.ok || !results) return;

    if (results.getBoundingClientRect().top > window.innerHeight * 0.6) {
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

      results.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    }
  }, [state]);

  useEffect(() => {
    if (!canPick || pending) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const index = resolveVoteShortcutIndex(
        {
          key: e.key,
          defaultPrevented: e.defaultPrevented,
          repeat: e.repeat,
          isComposing: e.isComposing,
          metaKey: e.metaKey,
          ctrlKey: e.ctrlKey,
          altKey: e.altKey,
          target: e.target instanceof HTMLElement ? e.target : null,
        },
        options.length,
      );

      if (index === null) return;

      const option = options[index];

      if (!option) return;

      e.preventDefault();
      setSelected(option.id);
      fieldsetRef.current
        ?.querySelectorAll<HTMLInputElement>('input[name="optionId"]')
        [index]?.focus();
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [canPick, pending, options]);

  if (agg.kind === "error") {
    return (
      <p
        role="alert"
        className="rounded-control border border-alert/40 px-4 py-3 text-alert"
      >
        {t.resultsError}
      </p>
    );
  }

  if (agg.kind === "missing") {
    return (
      <div className="flex flex-col gap-2 rounded-control border border-dashed border-border px-5 py-8 text-center">
        <p className="font-medium">{t.notOpen}</p>
        <p className="text-sm text-muted">{t.checkBack}</p>
      </div>
    );
  }

  const choice = options.find((o) => o.id === votedId);
  const next = `/p/${pollId}`;

  const nextWithChoice = selected
    ? `${next}?choice=${encodeURIComponent(selected)}`
    : next;

  return (
    <div className="flex flex-col gap-10">
      {canPick && (
        <form
          action={action}
          onSubmit={(e) => {
            // Submitting manually skips React's automatic form reset, so the chosen option survives a failed vote.
            e.preventDefault();

            if (guest) {
              router.push(loginPath(locale, nextWithChoice));

              return;
            }

            const formData = new FormData(e.currentTarget);
            startTransition(() => action(formData));
          }}
          className="flex flex-col gap-5"
        >
          <fieldset
            ref={fieldsetRef}
            className="flex flex-col gap-2"
            disabled={pending}
          >
            <legend className="sr-only">{t.answers}</legend>
            {options.map((o, i) => (
              <label
                key={o.id}
                className="group flex cursor-pointer items-center gap-4 rounded-control border border-control px-4 py-3.5 transition-colors hover:border-muted has-checked:border-signal has-checked:bg-signal/5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground"
              >
                <input
                  type="radio"
                  name="optionId"
                  value={o.id}
                  required
                  checked={selected === o.id}
                  onChange={() => setSelected(o.id)}
                  className="sr-only"
                />
                <span
                  aria-hidden
                  className="grid size-7 shrink-0 place-items-center rounded-control border border-border font-mono text-xs text-muted transition-colors group-has-checked:border-signal group-has-checked:bg-signal group-has-checked:text-background"
                >
                  {LETTERS[i]}
                </span>
                {o.icon && <OptionIcon src={o.icon} />}
                <span className="min-w-0 flex-1 wrap-break-word">
                  {o.label}
                </span>
              </label>
            ))}
            <p
              aria-hidden
              className="hidden text-xs text-muted pointer-fine:block"
            >
              {t.pressKeys} A–{LETTERS[options.length - 1]}
            </p>
          </fieldset>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={pending}
              className="btn-primary px-6"
            >
              <ButtonLabel
                idle={guest ? t.signInToSubmit : t.submitVote}
                active={t.sending}
                pending={pending}
              />
            </button>
            {state && !state.ok && (
              <p role="alert" className="text-sm text-alert">
                {state.message}
              </p>
            )}
          </div>
          {guest && (
            <p className="text-sm text-pretty text-muted">
              {t.votePolicy} {t.noAccountYet}{" "}
              <Link
                href={localizedPath(
                  locale,
                  `/register?next=${encodeURIComponent(nextWithChoice)}`,
                )}
                className="text-foreground underline underline-offset-4"
              >
                {t.createAccount}
              </Link>
            </p>
          )}
        </form>
      )}

      {voted && (
        <output
          ref={state?.ok ? focusOnMount : undefined}
          tabIndex={-1}
          className="animate-rise focus:outline-none flex items-start gap-4 rounded-control border border-border bg-surface px-5 py-4"
        >
          <CheckMark />
          <span className="flex flex-col gap-1">
            <span className="font-medium">
              {state?.ok ? state.message : t.alreadyVoted}
            </span>
            {choice && (
              <span className="text-sm text-muted">
                {t.youPicked} “{choice.label}”.
              </span>
            )}
          </span>
        </output>
      )}

      {guest && viewer.unverified && status === "open" && (
        <VerifyPrompt next={next} />
      )}

      {!voted && status === "closed" && (
        <p className="rounded-control border border-border bg-surface px-5 py-4 font-medium">
          {t.votingClosed}
        </p>
      )}

      <section
        ref={resultsRef}
        aria-labelledby="results"
        className="flex scroll-mt-24 flex-col gap-5"
      >
        <div className="flex items-end justify-between gap-4 border-b border-border pb-3">
          <div className="flex flex-col gap-1">
            <h2 id="results" className="eyebrow">
              {t.results}
            </h2>
            <p className="min-h-7 text-lg font-semibold tabular-nums">
              {data &&
                `${formatNumber(locale, data.total)} ${data.total === 1 ? t.vote : t.votes}`}
            </p>
          </div>
          <StatusBadge status={status} total={data?.total} />
        </div>
        {voted || status === "closed" ? (
          <Distribution
            options={options}
            data={data}
            highlightId={votedId}
            fresh={state?.ok === true}
          />
        ) : data ? (
          <details>
            <summary className="cursor-pointer text-sm text-muted hover:text-foreground pointer-coarse:py-2">
              {t.showResults}
            </summary>
            <div className="mt-4">
              <Distribution options={options} data={data} />
            </div>
          </details>
        ) : (
          <div
            aria-busy
            className="flex items-center text-sm pointer-coarse:py-2"
          >
            <span className="sr-only">{t.loadingLive}</span>
            <div className="my-1 h-3 w-24 rounded-control bg-track motion-safe:animate-pulse" />
          </div>
        )}
        {data && <TotalAnnouncer total={data.total} />}
      </section>
    </div>
  );
}

export function PollNotOpen({ pollId }: { pollId: string }) {
  const t = messages(useLocale());
  const router = useRouter();
  const agg = useAggregate(pollId);
  const published = agg.kind === "ready";

  useEffect(() => {
    if (published) router.refresh();
  }, [published, router]);

  return (
    <div
      aria-busy={published}
      className="flex flex-col gap-2 rounded-control border border-dashed border-border px-5 py-10 text-center"
    >
      <h1 className="text-xl font-semibold text-balance">{t.notOpen}</h1>
      <p className="text-sm text-pretty text-muted">{t.opensAutomatically}</p>
    </div>
  );
}

function VerifyPrompt({ next }: { next: string }) {
  const locale = useLocale();
  const t = messages(locale);

  return (
    <div className="flex flex-col gap-3 rounded-control border border-border bg-surface p-5">
      <p className="font-medium">{t.verifyToVote}</p>
      <p className="text-sm text-muted">{t.openEmailLink}</p>
      <Link href={loginPath(locale, next)} className="btn-primary self-start">
        {t.signInAgain}
      </Link>
    </div>
  );
}

function CheckMark() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="mt-0.5 size-5 shrink-0 text-signal"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="10" cy="10" r="8.5" />
      <path d="m6.5 10.2 2.3 2.3 4.7-4.9" />
    </svg>
  );
}
