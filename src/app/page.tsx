import Link from "next/link";
import { FEATURED_POLLS } from "@/lib/featured";

export default function Home() {
  return (
    <div className="flex flex-col gap-16 py-16">
      <section className="flex flex-col gap-6">
        <h1 className="text-4xl font-semibold tracking-tight">
          Ask a question. Watch the answers arrive.
        </h1>
        <p className="text-lg text-muted">
          Create a poll, share the link, and see results update live. Anyone can
          vote, no account needed.
        </p>
        <Link
          href="/dashboard/new"
          className="self-start rounded-pill bg-foreground px-5 py-2 text-background"
        >
          Create a poll
        </Link>
      </section>

      <section aria-labelledby="featured" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="featured" className="text-lg font-semibold">
            How developers use AI
          </h2>
          <p className="text-sm text-muted">
            Answer any question and see the live results.
          </p>
        </div>
        <ul className="flex flex-col gap-2">
          {FEATURED_POLLS.map((poll) => (
            <li key={poll.id}>
              <Link
                href={`/p/${poll.id}`}
                className="flex items-center justify-between gap-4 rounded-control border border-border px-4 py-3 transition-colors hover:border-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              >
                <span>{poll.question}</span>
                <span aria-hidden className="shrink-0 text-muted">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
