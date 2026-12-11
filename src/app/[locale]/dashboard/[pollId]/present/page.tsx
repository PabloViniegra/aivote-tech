import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PresentView } from "@/components/present-view";
import { localizeFeaturedPoll } from "@/lib/featured-localized";
import { loginPath, messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { pollShareUrl, requestOrigin } from "@/lib/origin";
import { readPoll } from "@/lib/polls";
import { getSessionUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  return { title: messages(await getLocale()).present };
}

export default async function PresentPollPage({
  params,
}: PageProps<"/[locale]/dashboard/[pollId]/present">) {
  const t = messages(await getLocale());

  return (
    <Suspense
      fallback={
        <div aria-busy className="fixed inset-0 z-30 bg-background">
          <span className="sr-only">{t.loadingPoll}</span>
        </div>
      }
    >
      <PresentPoll params={params} />
    </Suspense>
  );
}

async function PresentPoll({
  params,
}: Pick<PageProps<"/[locale]/dashboard/[pollId]/present">, "params">) {
  const locale = await getLocale();
  const { pollId } = await params;
  const user = await getSessionUser();

  if (!user) redirect(loginPath(locale, `/dashboard/${pollId}/present`));
  const stored = await readPoll(pollId);

  if (!stored || stored.ownerId !== user.uid) notFound();
  const poll = localizeFeaturedPoll(stored, locale);

  return (
    <PresentView
      pollId={poll.id}
      question={poll.question}
      options={poll.options}
      initialStatus={poll.status}
      shareUrl={pollShareUrl(await requestOrigin(), poll.id)}
    />
  );
}
