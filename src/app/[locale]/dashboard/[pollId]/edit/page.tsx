import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PollForm } from "@/components/poll-form";
import { localizedPath, loginPath, messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { readPoll } from "@/lib/polls";
import { getSessionUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  return { title: messages(await getLocale()).edit };
}

export default async function EditPollPage({
  params,
}: PageProps<"/[locale]/dashboard/[pollId]/edit">) {
  const locale = await getLocale();
  const t = messages(locale);

  return (
    <section className="mx-auto flex w-full max-w-page flex-col gap-8">
      <Suspense
        fallback={
          <div aria-busy className="flex flex-col gap-8">
            <span className="sr-only">{t.loadingPoll}</span>
            <div className="h-24 rounded-control bg-track motion-safe:animate-pulse" />
            <div className="h-40 rounded-control bg-track motion-safe:animate-pulse" />
          </div>
        }
      >
        <EditPoll params={params} />
      </Suspense>
    </section>
  );
}

async function EditPoll({
  params,
}: Pick<PageProps<"/[locale]/dashboard/[pollId]/edit">, "params">) {
  const locale = await getLocale();
  const t = messages(locale);
  const { pollId } = await params;
  const user = await getSessionUser();

  if (!user) redirect(loginPath(locale, `/dashboard/${pollId}/edit`));

  const poll = await readPoll(pollId);

  if (!poll || poll.ownerId !== user.uid) notFound();

  if (poll.status !== "draft") {
    redirect(localizedPath(locale, `/dashboard/${pollId}`));
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        <Link
          href={localizedPath(locale, `/dashboard/${pollId}`)}
          className="inline-flex items-center self-start text-sm text-muted hover:text-foreground pointer-coarse:min-h-11"
        >
          ← {t.backToPoll}
        </Link>
        <span className="eyebrow">{t.editDraft}</span>
        <h1 className="text-3xl font-semibold tracking-tight">
          {t.newQuestion}
        </h1>
      </div>
      <PollForm
        pollId={poll.id}
        initial={{
          question: poll.question,
          labels: poll.options.map((o) => o.label),
        }}
      />
    </>
  );
}
