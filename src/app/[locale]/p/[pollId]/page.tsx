import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OptionsSkeleton, type Viewer, VotePoll } from "@/components/vote-poll";
import { localizeFeaturedPoll } from "@/lib/featured-localized";
import { messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { readPoll, readVotedOptionId } from "@/lib/polls";
import { getSessionUser } from "@/lib/session";
import type { PollOption } from "@/lib/types";

export default async function PublicPollPage({
  params,
}: PageProps<"/[locale]/p/[pollId]">) {
  const t = messages(await getLocale());

  return (
    <div className="mx-auto w-full max-w-page">
      <Suspense fallback={<PollSkeleton label={t.loadingPoll} />}>
        <PublicPoll params={params} />
      </Suspense>
    </div>
  );
}

async function PublicPoll({
  params,
}: Pick<PageProps<"/[locale]/p/[pollId]">, "params">) {
  const locale = await getLocale();
  const t = messages(locale);
  const { pollId } = await params;

  // Firestore generates a random request ID before its first async read.
  await io();
  const storedPoll = await readPoll(pollId);

  if (!storedPoll || storedPoll.status === "draft") notFound();
  const poll = localizeFeaturedPoll(storedPoll, locale);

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
        <PollBallot pollId={poll.id} options={poll.options} />
      </Suspense>
    </article>
  );
}

async function PollBallot({
  pollId,
  options,
}: {
  pollId: string;
  options: PollOption[];
}) {
  const user = await getSessionUser();

  const viewer: Viewer = user?.emailVerified
    ? {
        kind: "member",
        votedOptionId: await readVotedOptionId(pollId, user.uid),
      }
    : { kind: "guest", unverified: user !== null };

  return <VotePoll pollId={pollId} options={options} viewer={viewer} />;
}

function PollSkeleton({ label }: { label: string }) {
  return (
    <div aria-busy className="flex flex-col gap-10">
      <span className="sr-only">{label}</span>
      <div className="flex flex-col gap-3">
        <div className="h-4 w-40 rounded-control bg-track" />
        <div className="h-9 w-3/4 rounded-control bg-track" />
      </div>
      <OptionsSkeleton count={3} />
    </div>
  );
}
