import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { OptionsSkeleton } from "@/components/option-letters";
import { PollNotOpen, type Viewer, VotePoll } from "@/components/vote-poll";
import { localizeFeaturedPoll } from "@/lib/featured-localized";
import { messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { readPoll, readVotedOptionId } from "@/lib/polls";
import { getSessionUser } from "@/lib/session";
import { localizedAlternates, sharedOpenGraph } from "@/lib/site";
import type { Aggregate, PollOption } from "@/lib/types";

const readPollOnce = cache(async (pollId: string) => {
  // Firestore generates a random request ID before its first async read.
  await io();

  return readPoll(pollId);
});

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/p/[pollId]">): Promise<Metadata> {
  const locale = await getLocale();
  const { pollId } = await params;
  const stored = await readPollOnce(pollId);

  if (!stored) return {};

  const poll = localizeFeaturedPoll(stored, locale);
  const path = `/p/${pollId}`;
  const description = poll.options.map((o) => o.label).join(" · ");

  return {
    title: poll.question,
    description,
    robots:
      stored.status === "draft" ? { index: false, follow: false } : undefined,
    alternates: localizedAlternates(locale, path),
    openGraph: {
      ...sharedOpenGraph(locale),
      title: poll.question,
      description,
      url: `/${locale}${path}`,
      type: "article",
    },
  };
}

export default async function PublicPollPage({
  params,
  searchParams,
}: PageProps<"/[locale]/p/[pollId]">) {
  const t = messages(await getLocale());

  return (
    <div className="mx-auto w-full max-w-page">
      <Suspense fallback={<PollSkeleton label={t.loadingPoll} />}>
        <PublicPoll params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function PublicPoll({
  params,
  searchParams,
}: Pick<PageProps<"/[locale]/p/[pollId]">, "params" | "searchParams">) {
  const locale = await getLocale();
  const t = messages(locale);
  const { pollId } = await params;
  // Warms the cached session check in parallel with the poll read without spending a vote lookup on missing or draft polls.
  void getSessionUser();
  const storedPoll = await readPollOnce(pollId);

  if (!storedPoll) notFound();

  if (storedPoll.status === "draft") return <PollNotOpen pollId={pollId} />;

  const viewerPromise = readViewer(pollId);

  const poll = localizeFeaturedPoll(storedPoll, locale);
  const { choice } = await searchParams;
  const initialChoice = poll.options.find((o) => o.id === choice)?.id ?? null;

  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <span className="eyebrow">
          {t.poll} · {poll.options.length} {t.optionsLower}
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {poll.question}
        </h1>
      </header>
      <Suspense fallback={<OptionsSkeleton count={poll.options.length} />}>
        <PollBallot
          pollId={poll.id}
          options={poll.options}
          status={storedPoll.status}
          initialChoice={initialChoice}
          viewerPromise={viewerPromise}
        />
      </Suspense>
    </article>
  );
}

async function readViewer(pollId: string): Promise<Viewer> {
  const user = await getSessionUser();

  return user?.emailVerified
    ? {
        kind: "member",
        votedOptionId: await readVotedOptionId(pollId, user.uid),
      }
    : { kind: "guest", unverified: user !== null };
}

async function PollBallot({
  pollId,
  options,
  status,
  initialChoice,
  viewerPromise,
}: {
  pollId: string;
  options: PollOption[];
  status: Aggregate["status"];
  initialChoice: string | null;
  viewerPromise: Promise<Viewer>;
}) {
  return (
    <VotePoll
      pollId={pollId}
      options={options}
      initialStatus={status}
      viewer={await viewerPromise}
      initialChoice={initialChoice}
    />
  );
}

function PollSkeleton({ label }: { label: string }) {
  return (
    <div aria-busy className="flex flex-col gap-10">
      <span className="sr-only">{label}</span>
      <div className="flex flex-col gap-3">
        <div className="h-4 w-40 rounded-control bg-track motion-safe:animate-pulse" />
        <div className="h-9 w-3/4 rounded-control bg-track motion-safe:animate-pulse sm:h-10" />
      </div>
      <OptionsSkeleton count={3} />
    </div>
  );
}
