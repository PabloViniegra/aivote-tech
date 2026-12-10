import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OptionsSkeleton, type Viewer, VotePoll } from "@/components/vote-poll";
import { readPoll, readVotedOptionId } from "@/lib/polls";
import { getSessionUser } from "@/lib/session";
import type { PollOption } from "@/lib/types";

export default function PublicPollPage({ params }: PageProps<"/p/[pollId]">) {
  return (
    <div className="mx-auto w-full max-w-page">
      <Suspense fallback={<PollSkeleton />}>
        <PublicPoll params={params} />
      </Suspense>
    </div>
  );
}

async function PublicPoll({
  params,
}: Pick<PageProps<"/p/[pollId]">, "params">) {
  const { pollId } = await params;

  // Firestore generates a random request ID before its first async read.
  await io();
  const poll = await readPoll(pollId);

  if (!poll || poll.status === "draft") notFound();

  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <span className="eyebrow">
          Poll · {poll.options.length} options · pick one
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

function PollSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-10">
      <span className="sr-only">Loading poll…</span>
      <div className="flex flex-col gap-3">
        <div className="h-4 w-40 rounded-control bg-track" />
        <div className="h-9 w-3/4 rounded-control bg-track" />
      </div>
      <OptionsSkeleton count={3} />
    </div>
  );
}
