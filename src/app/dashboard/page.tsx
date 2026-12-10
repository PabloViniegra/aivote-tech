import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { listPollsByOwner } from "@/lib/polls";
import { getSessionUser } from "@/lib/session";

export default function DashboardPage() {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My polls</h1>
        <Link
          href="/dashboard/new"
          className="rounded-full bg-foreground px-5 py-2 text-background"
        >
          New poll
        </Link>
      </div>
      <Suspense fallback={<p aria-busy>Loading…</p>}>
        <PollList />
      </Suspense>
    </section>
  );
}

async function PollList() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const polls = await listPollsByOwner(user.uid);
  if (!polls.length) return <p>No polls yet.</p>;
  return (
    <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
      {polls.map((p) => (
        <li key={p.id}>
          <Link
            href={`/dashboard/${p.id}`}
            className="flex justify-between gap-4 py-3 hover:underline"
          >
            <span>{p.question}</span>
            <span className="text-sm capitalize text-zinc-600 dark:text-zinc-400">
              {p.status}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
