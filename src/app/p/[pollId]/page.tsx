import { notFound } from "next/navigation";
import { Suspense } from "react";
import { VotePoll } from "@/components/vote-poll";
import { getPollContent } from "@/lib/polls";

export default function PublicPollPage({ params }: PageProps<"/p/[pollId]">) {
  return (
    <Suspense fallback={<p aria-busy>Loading…</p>}>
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
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{poll.question}</h1>
      <VotePoll pollId={poll.id} options={poll.options} />
    </section>
  );
}
