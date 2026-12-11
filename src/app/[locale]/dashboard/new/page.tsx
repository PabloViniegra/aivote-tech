import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PollForm } from "@/components/poll-form";
import { localizeFeaturedPoll } from "@/lib/featured-localized";
import { type Locale, localizedPath, loginPath, messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { readPoll } from "@/lib/polls";
import { getSessionUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  return { title: messages(await getLocale()).newPoll };
}

export default async function NewPollPage({
  searchParams,
}: PageProps<"/[locale]/dashboard/new">) {
  const locale = await getLocale();
  const t = messages(locale);

  return (
    <section className="mx-auto flex w-full max-w-page flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Link
          href={localizedPath(locale, "/dashboard")}
          className="inline-flex items-center self-start text-sm text-muted hover:text-foreground pointer-coarse:min-h-11"
        >
          ← {t.myPolls}
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight">
          {t.newQuestion}
        </h1>
        <p className="text-muted">{t.draftDescription}</p>
      </div>
      <Suspense
        fallback={
          <div aria-busy className="flex flex-col gap-8">
            <span className="sr-only">{t.loadingPoll}</span>
            <div className="h-24 rounded-control bg-track motion-safe:animate-pulse" />
            <div className="h-40 rounded-control bg-track motion-safe:animate-pulse" />
          </div>
        }
      >
        <SourcedForm locale={locale} searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function SourcedForm({
  locale,
  searchParams,
}: Pick<PageProps<"/[locale]/dashboard/new">, "searchParams"> & {
  locale: Locale;
}) {
  const { from } = await searchParams;

  const sourceId = Array.isArray(from) ? from[0] : from;
  const user = await getSessionUser();

  if (!user) {
    redirect(
      loginPath(
        locale,
        sourceId
          ? `/dashboard/new?from=${encodeURIComponent(sourceId)}`
          : "/dashboard/new",
      ),
    );
  }

  // Crafted ids can make Firestore throw; a missing source just means a blank form.
  const stored = sourceId ? await readPoll(sourceId).catch(() => null) : null;
  const source = stored ? localizeFeaturedPoll(stored, locale) : null;

  return (
    <PollForm
      initial={
        source?.ownerId === user.uid
          ? {
              question: source.question,
              labels: source.options.map((o) => o.label),
            }
          : undefined
      }
    />
  );
}
