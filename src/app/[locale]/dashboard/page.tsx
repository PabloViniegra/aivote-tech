import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CopyLinkButton } from "@/components/copy-link-button";
import { PollStatusSummary } from "@/components/poll-status-summary";
import { PublishButton } from "@/components/publish-button";
import { StatusBadge } from "@/components/results";
import { localizeFeaturedPoll } from "@/lib/featured-localized";
import { formatNumber, localizedPath, loginPath, messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { pollShareUrl, requestOrigin } from "@/lib/origin";
import { listPollsByOwner, readTotals } from "@/lib/polls";
import { getSessionUser } from "@/lib/session";
import type { PollStatus } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  return { title: messages(await getLocale()).myPolls };
}

export default async function DashboardPage() {
  const locale = await getLocale();
  const t = messages(locale);

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">{t.myPolls}</h1>
        <Link
          href={localizedPath(locale, "/dashboard/new")}
          className="btn-primary"
        >
          {t.newPoll}
        </Link>
      </div>
      <Suspense fallback={<ListSkeleton label={t.loadingPolls} />}>
        <PollList />
      </Suspense>
    </section>
  );
}

async function PollList() {
  const locale = await getLocale();
  const t = messages(locale);
  const user = await getSessionUser();

  if (!user) redirect(loginPath(locale, "/dashboard"));

  const dateFormat = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const polls = (await listPollsByOwner(user.uid)).map((poll) =>
    localizeFeaturedPoll(poll, locale),
  );

  if (!polls.length) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-control border border-dashed border-border px-6 py-16 text-center">
        <p className="text-lg font-medium">{t.noPolls}</p>
        <p className="max-w-sm text-sm text-muted">{t.noPollsDescription}</p>
        <Link
          href={localizedPath(locale, "/dashboard/new")}
          className="btn-primary"
        >
          {t.createFirst}
        </Link>
      </div>
    );
  }

  const totals = await readTotals(
    polls.filter((p) => p.status !== "draft").map((p) => p.id),
  );

  const origin = await requestOrigin();

  const statusCounts = new Map<PollStatus, number>([
    ["open", polls.filter((p) => p.status === "open").length],
    ["draft", polls.filter((p) => p.status === "draft").length],
    ["closed", polls.filter((p) => p.status === "closed").length],
  ]);

  return (
    <div className="flex flex-col gap-6">
      <PollStatusSummary locale={locale} counts={statusCounts} />
      <ul className="flex flex-col divide-y divide-border rounded-control border border-border">
        {polls.map((p) => {
          const total = totals.get(p.id);
          const questionId = `q-${p.id}`;

          return (
            <li
              key={p.id}
              className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-surface sm:flex-row sm:items-center sm:gap-6"
            >
              <Link
                href={localizedPath(locale, `/dashboard/${p.id}`)}
                className="group flex min-w-0 flex-1 flex-col gap-1"
              >
                <span
                  id={questionId}
                  className="line-clamp-2 font-medium text-pretty group-hover:underline"
                >
                  {p.question}
                </span>
                <span className="font-mono text-xs text-muted tabular-nums">
                  {total === undefined
                    ? `${p.options.length} ${t.optionsLower}`
                    : `${formatNumber(locale, total)} ${total === 1 ? t.vote : t.votes}`}{" "}
                  · {t.created} {dateFormat.format(p.createdAt)}
                </span>
              </Link>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <StatusBadge status={p.status} />
                {p.status === "draft" && (
                  <PublishButton pollId={p.id} describedBy={questionId} />
                )}
                {p.status === "open" && (
                  <Link
                    href={localizedPath(locale, `/dashboard/${p.id}/present`)}
                    aria-describedby={questionId}
                    className="btn-secondary text-sm"
                  >
                    {t.present}
                  </Link>
                )}
                <CopyLinkButton
                  url={pollShareUrl(origin, p.id)}
                  describedBy={questionId}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ListSkeleton({ label }: { label: string }) {
  return (
    <div aria-busy className="flex flex-col gap-6">
      <span className="sr-only">{label}</span>
      <div className="h-20 rounded-control bg-track motion-safe:animate-pulse" />
      <div className="h-64 rounded-control bg-track motion-safe:animate-pulse" />
    </div>
  );
}
