import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OptionsSkeleton, VotePoll } from "@/components/vote-poll";
import { getPollContent } from "@/lib/polls";

export default function PublicPollPage({ params }: PageProps<"/p/[pollId]">) {
  return (
    <Suspense fallback={<PollSkeleton />}>
      <PublicPoll params={params} />
    </Suspense>
  );
}

async function PublicPoll({
  params,
}: Pick<PageProps<"/p/[pollId]">, "params">) {
  const { pollId } = await params;
  const poll = await getPollContent(pollId);

  if (!poll) notFound();

  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">
          {poll.question}
        </h1>
        <p className="text-sm text-muted">
          Pick one answer. No account needed.
        </p>
      </header>
      <VotePoll pollId={poll.id} options={poll.options} />
    </article>
  );
}

function PollSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-8">
      <span className="sr-only">Loading poll…</span>
      <div className="flex flex-col gap-3">
        <div className="h-7 w-3/4 rounded-control bg-track" />
        <div className="h-4 w-1/3 rounded-control bg-track" />
      </div>
      <OptionsSkeleton count={3} />
    </div>
  );
}
