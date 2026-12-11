import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PollAdmin } from "@/components/poll-admin";
import { localizeFeaturedPoll } from "@/lib/featured-localized";
import { localizedPath, loginPath, messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { pollShareUrl, requestOrigin } from "@/lib/origin";
import { readPoll } from "@/lib/polls";
import { getSessionUser } from "@/lib/session";

export default async function ManagePollPage({
  params,
}: PageProps<"/[locale]/dashboard/[pollId]">) {
  const t = messages(await getLocale());

  return (
    <div className="mx-auto w-full max-w-page">
      <Suspense
        fallback={
          <div aria-busy className="flex flex-col gap-4">
            <span className="sr-only">{t.loadingPoll}</span>
            <div className="h-9 w-3/4 rounded-control bg-track motion-safe:animate-pulse" />
            <div className="h-24 rounded-control bg-track motion-safe:animate-pulse" />
          </div>
        }
      >
        <ManagePoll params={params} />
      </Suspense>
    </div>
  );
}

async function ManagePoll({
  params,
}: Pick<PageProps<"/[locale]/dashboard/[pollId]">, "params">) {
  const locale = await getLocale();
  const t = messages(locale);
  const { pollId } = await params;
  const user = await getSessionUser();

  if (!user) redirect(loginPath(locale, `/dashboard/${pollId}`));
  const stored = await readPoll(pollId);

  if (!stored || stored.ownerId !== user.uid) notFound();
  const poll = localizeFeaturedPoll(stored, locale);

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Link
          href={localizedPath(locale, "/dashboard")}
          className="inline-flex items-center self-start text-sm text-muted hover:text-foreground pointer-coarse:min-h-11"
        >
          ← {t.myPolls}
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight text-balance">
          {poll.question}
        </h1>
      </div>
      <PollAdmin
        pollId={poll.id}
        options={poll.options}
        initialStatus={poll.status}
        shareUrl={pollShareUrl(await requestOrigin(), poll.id)}
      />
    </section>
  );
}
