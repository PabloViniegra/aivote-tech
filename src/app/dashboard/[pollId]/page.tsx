import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PollAdmin } from "@/components/poll-admin";
import { getPollContent } from "@/lib/polls";
import { getSessionUser } from "@/lib/session";

export default function ManagePollPage({
  params,
}: PageProps<"/dashboard/[pollId]">) {
  return (
    <Suspense fallback={<p aria-busy>Loading…</p>}>
      <ManagePoll params={params} />
    </Suspense>
  );
}

async function ManagePoll({
  params,
}: Pick<PageProps<"/dashboard/[pollId]">, "params">) {
  const { pollId } = await params;
  const user = await getSessionUser();

  if (!user) redirect("/login");
  const poll = await getPollContent(pollId);

  if (!poll || poll.ownerId !== user.uid) notFound();

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{poll.question}</h1>
      <PollAdmin pollId={poll.id} options={poll.options} />
    </section>
  );
}
