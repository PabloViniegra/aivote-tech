import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CopyLinkButton } from "@/components/copy-link-button";
import { PublishButton } from "@/components/publish-button";
import { StatusBadge } from "@/components/results";
import { localizedPath, loginPath, messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { pollShareUrl, requestOrigin } from "@/lib/origin";
import { listPollsByOwner, readTotals } from "@/lib/polls";
import { getSessionUser } from "@/lib/session";

export default async function DashboardPage() {
  const locale = await getLocale();
  const t = messages(locale);

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="eyebrow">{t.dashboard}</span>
          <h1 className="text-3xl font-semibold tracking-tight">{t.myPolls}</h1>
        </div>
        <Link
          href={localizedPath(locale, "/dashboard/new")}
          className="btn-primary"
        >
          <span aria-hidden>+</span> {t.newPoll}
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

  const summary = [
    { status: "open", label: t.live },
    { status: "draft", label: t.drafts },
    { status: "closed", label: t.closedPolls },
  ];

  const polls = await listPollsByOwner(user.uid);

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

  return (
    <div className="flex flex-col gap-6">
      <dl className="grid grid-cols-3 divide-x divide-border rounded-control border border-border">
        {summary.map(({ status, label }) => (
          <div key={status} className="flex flex-col gap-1 px-5 py-4">
            <dt className="eyebrow">{label}</dt>
            <dd className="text-2xl font-semibold tabular-nums">
              {polls.filter((p) => p.status === status).length}
            </dd>
          </div>
        ))}
      </dl>
      <ul className="flex flex-col divide-y divide-border rounded-control border border-border">
        {polls.map((p) => {
          const total = totals.get(p.id);

          return (
            <li
              key={p.id}
              className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-surface sm:flex-row sm:items-center sm:gap-6"
            >
              <Link
                href={localizedPath(locale, `/dashboard/${p.id}`)}
                className="group flex min-w-0 flex-1 flex-col gap-1"
              >
                <span className="line-clamp-2 font-medium text-pretty group-hover:underline">
                  {p.question}
                </span>
                <span className="font-mono text-xs text-muted tabular-nums">
                  {total === undefined
                    ? `${p.options.length} ${t.optionsLower}`
                    : `${total} ${total === 1 ? t.vote : t.votes}`}{" "}
                  · {t.created} {dateFormat.format(p.createdAt)}
                </span>
              </Link>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <StatusBadge status={p.status} />
                {p.status === "draft" && <PublishButton pollId={p.id} />}
                {p.status === "open" && (
                  <Link
                    href={localizedPath(locale, `/dashboard/${p.id}/present`)}
                    className="btn-secondary text-sm"
                  >
                    {t.present}
                  </Link>
                )}
                <CopyLinkButton url={pollShareUrl(origin, p.id)} />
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
