import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { StatusBadge } from "@/components/results";
import { listPollsByOwner } from "@/lib/polls";
import { getSessionUser } from "@/lib/session";
import type { PollStatus } from "@/lib/types";

const dateFormat = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const SUMMARY: { status: PollStatus; label: string }[] = [
  { status: "open", label: "Live" },
  { status: "draft", label: "Drafts" },
  { status: "closed", label: "Closed" },
];

export default function DashboardPage() {
  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="eyebrow">Dashboard</span>
          <h1 className="text-3xl font-semibold tracking-tight">My polls</h1>
        </div>
        <Link href="/dashboard/new" className="btn-primary">
          <span aria-hidden>+</span> New poll
        </Link>
      </div>
      <Suspense fallback={<ListSkeleton />}>
        <PollList />
      </Suspense>
    </section>
  );
}

async function PollList() {
  const user = await getSessionUser();

  if (!user) redirect("/login?next=/dashboard");
  const polls = await listPollsByOwner(user.uid);

  if (!polls.length) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-control border border-dashed border-border px-6 py-16 text-center">
        <p className="text-lg font-medium">No polls yet</p>
        <p className="max-w-sm text-sm text-muted">
          Draft your first question, publish it and share the link with your
          audience.
        </p>
        <Link href="/dashboard/new" className="btn-primary">
          Create your first poll
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <dl className="grid grid-cols-3 divide-x divide-border rounded-control border border-border">
        {SUMMARY.map(({ status, label }) => (
          <div key={status} className="flex flex-col gap-1 px-5 py-4">
            <dt className="eyebrow">{label}</dt>
            <dd className="text-2xl font-semibold tabular-nums">
              {polls.filter((p) => p.status === status).length}
            </dd>
          </div>
        ))}
      </dl>
      <ul className="flex flex-col divide-y divide-border rounded-control border border-border">
        {polls.map((p) => (
          <li key={p.id}>
            <Link
              href={`/dashboard/${p.id}`}
              className="group flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-surface sm:flex-row sm:items-center sm:justify-between sm:gap-6"
            >
              <span className="flex min-w-0 flex-col gap-1">
                <span className="truncate font-medium group-hover:underline">
                  {p.question}
                </span>
                <span className="font-mono text-xs text-muted">
                  {p.options.length} options · created{" "}
                  {dateFormat.format(p.createdAt)}
                </span>
              </span>
              <span className="shrink-0">
                <StatusBadge status={p.status} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ListSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-6">
      <span className="sr-only">Loading polls…</span>
      <div className="h-20 rounded-control bg-track motion-safe:animate-pulse" />
      <div className="h-64 rounded-control bg-track motion-safe:animate-pulse" />
    </div>
  );
}
