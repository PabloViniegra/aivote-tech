import Link from "next/link";

export default function Home() {
  return (
    <section className="flex flex-col gap-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">
        Ask a question. Watch the answers arrive.
      </h1>
      <p className="text-lg text-zinc-600 dark:text-zinc-400">
        Create a poll, share the link, and see results update live. Anyone can
        vote, no account needed.
      </p>
      <Link
        href="/dashboard/new"
        className="self-start rounded-full bg-foreground px-5 py-2 text-background"
      >
        Create a poll
      </Link>
    </section>
  );
}
