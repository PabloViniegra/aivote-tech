"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { vote } from "@/app/actions/polls";
import { useLocale } from "@/components/locale-provider";
import { Distribution, StatusBadge } from "@/components/results";
import { localizedPath, loginPath, messages } from "@/lib/i18n";
import type { PollOption } from "@/lib/types";
import { useAggregate } from "@/lib/use-aggregate";

export type Viewer =
  | { kind: "guest"; unverified: boolean }
  | { kind: "member"; votedOptionId: string | null };

const LETTERS = "ABCDEFGHIJ";

export function VotePoll({
  pollId,
  options,
  viewer,
}: {
  pollId: string;
  options: PollOption[];
  viewer: Viewer;
}) {
  const locale = useLocale();
  const t = messages(locale);
  const agg = useAggregate(pollId);
  const [selected, setSelected] = useState<string | null>(null);

  const [state, action, pending] = useActionState(
    vote.bind(null, pollId, locale),
    null,
  );

  if (agg.kind === "loading") {
    return (
      <div aria-busy>
        <span className="sr-only">{t.loadingPoll}</span>
        <OptionsSkeleton count={options.length} />
      </div>
    );
  }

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

  const { data } = agg;

  const votedId =
    state?.ok === true
      ? selected
      : viewer.kind === "member"
        ? viewer.votedOptionId
        : null;

  const voted = votedId !== null;
  const canVote = data.status === "open" && viewer.kind === "member" && !voted;
  const choice = options.find((o) => o.id === votedId);
  const next = `/p/${pollId}`;

  return (
    <div className="flex flex-col gap-10">
      {canVote && (
        <form action={action} className="flex flex-col gap-5">
          <fieldset className="flex flex-col gap-2" disabled={pending}>
            <legend className="sr-only">{t.answers}</legend>
            {options.map((o, i) => (
              <label
                key={o.id}
                className="group flex cursor-pointer items-center gap-4 rounded-control border border-border px-4 py-3.5 transition-colors hover:border-muted has-checked:border-signal has-checked:bg-signal/5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-signal"
              >
                <input
                  type="radio"
                  name="optionId"
                  value={o.id}
                  required
                  onChange={() => setSelected(o.id)}
                  className="sr-only"
                />
                <span
                  aria-hidden
                  className="grid size-7 shrink-0 place-items-center rounded-control border border-border font-mono text-xs text-muted transition-colors group-has-checked:border-signal group-has-checked:bg-signal group-has-checked:text-background"
                >
                  {LETTERS[i]}
                </span>
                <span className="flex-1">{o.label}</span>
              </label>
            ))}
          </fieldset>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={pending || !selected}
              className="btn-primary px-6"
            >
              {pending ? t.sending : t.submitVote}
            </button>
            {state && !state.ok && (
              <output className="text-sm text-alert">{state.message}</output>
            )}
          </div>
        </form>
      )}

      {voted && (
        <output className="animate-rise flex items-start gap-4 rounded-control border border-border bg-surface px-5 py-4">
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

      {viewer.kind === "guest" && data.status === "open" && (
        <SignInPrompt next={next} unverified={viewer.unverified} />
      )}

      {!voted && data.status === "closed" && (
        <p className="rounded-control border border-border bg-surface px-5 py-4 font-medium">
          {t.votingClosed}
        </p>
      )}

      <section aria-labelledby="results" className="flex flex-col gap-5">
        <div className="flex items-end justify-between gap-4 border-b border-border pb-3">
          <div className="flex flex-col gap-1">
            <span className="eyebrow">{t.results}</span>
            <h2 id="results" className="text-lg font-semibold">
              <span className="tabular-nums">{data.total}</span>{" "}
              {data.total === 1 ? t.vote : t.votes}
            </h2>
          </div>
          <StatusBadge status={data.status} />
        </div>
        <Distribution options={options} data={data} highlightId={votedId} />
      </section>
    </div>
  );
}

function SignInPrompt({
  next,
  unverified,
}: {
  next: string;
  unverified: boolean;
}) {
  const locale = useLocale();
  const t = messages(locale);
  const signIn = loginPath(locale, next);
  const query = `?next=${encodeURIComponent(next)}`;

  if (unverified) {
    return (
      <div className="flex flex-col gap-3 rounded-control border border-border bg-surface p-5">
        <p className="font-medium">{t.verifyToVote}</p>
        <p className="text-sm text-muted">{t.openEmailLink}</p>
        <Link href={signIn} className="btn-primary self-start">
          {t.signInAgain}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-control border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <p className="font-medium">{t.signInToVote}</p>
        <p className="text-sm text-muted">{t.votePolicy}</p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Link href={signIn} className="btn-primary">
          {t.signIn}
        </Link>
        <Link
          href={localizedPath(locale, `/register${query}`)}
          className="btn-secondary"
        >
          {t.createAccount}
        </Link>
      </div>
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

export function OptionsSkeleton({ count }: { count: number }) {
  return (
    <div className="flex flex-col gap-2" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders with no identity
          key={i}
          className="h-14 rounded-control border border-border motion-safe:animate-pulse"
        />
      ))}
    </div>
  );
}
