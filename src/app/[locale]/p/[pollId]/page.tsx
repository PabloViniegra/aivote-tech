import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  OptionsSkeleton,
  PollNotOpen,
  type Viewer,
  VotePoll,
} from "@/components/vote-poll";
import { localizeFeaturedPoll } from "@/lib/featured-localized";
import { messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { readPoll, readVotedOptionId } from "@/lib/polls";
import { getSessionUser } from "@/lib/session";
import type { PollOption } from "@/lib/types";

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

  // Firestore generates a random request ID before its first async read.
  await io();
  const storedPoll = await readPoll(pollId);

  if (!storedPoll) notFound();

  if (storedPoll.status === "draft") return <PollNotOpen pollId={pollId} />;

  const poll = localizeFeaturedPoll(storedPoll, locale);
  const { choice } = await searchParams;
  const initialChoice = poll.options.find((o) => o.id === choice)?.id ?? null;

  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <span className="eyebrow">
          {t.poll} · {poll.options.length} {t.optionsLower} · {t.pickOne}
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {poll.question}
        </h1>
      </header>
      <Suspense fallback={<OptionsSkeleton count={poll.options.length} />}>
        <PollBallot
          pollId={poll.id}
          options={poll.options}
          initialChoice={initialChoice}
        />
      </Suspense>
    </article>
  );
}

async function PollBallot({
  pollId,
  options,
  initialChoice,
}: {
  pollId: string;
  options: PollOption[];
  initialChoice: string | null;
}) {
  const user = await getSessionUser();

  const viewer: Viewer = user?.emailVerified
    ? {
        kind: "member",
        votedOptionId: await readVotedOptionId(pollId, user.uid),
      }
    : { kind: "guest", unverified: user !== null };

  return (
    <VotePoll
      pollId={pollId}
      options={options}
      viewer={viewer}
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
        <div className="h-9 w-3/4 rounded-control bg-track motion-safe:animate-pulse" />
      </div>
      <OptionsSkeleton count={3} />
    </div>
  );
}
