import Link from "next/link";
import { cache, Suspense } from "react";
import { FeaturedPollRow } from "@/components/featured-poll-row";
import { LivePreview, LivePreviewSkeleton } from "@/components/live-preview";
import { FEATURED_POLLS, type FeaturedPoll } from "@/lib/featured";
import { featuredPolls } from "@/lib/featured-localized";
import { type Locale, localizedPath, messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { readVotedOptionIds } from "@/lib/polls";
import { getSessionUser } from "@/lib/session";

const FEATURED_IDS = FEATURED_POLLS.map((p) => p.id);

const getFeaturedVotes = cache(async () => {
  const user = await getSessionUser();

  if (!user?.emailVerified) return new Map<string, string>();

  return readVotedOptionIds(FEATURED_IDS, user.uid);
});

export default async function Home() {
  const locale = await getLocale();
  const t = messages(locale);
  const [spotlight, ...rest] = featuredPolls(locale);

  return (
    <div className="flex flex-col gap-24">
      <section className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="flex flex-col gap-6">
          <h1 className="text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl">
            {t.askRoom}
            <br />
            <span className="font-normal">{t.watchAnswer}</span>
          </h1>
          <p className="max-w-lg text-lg text-pretty text-muted">
            {t.homeIntro}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href={localizedPath(locale, "/dashboard/new")}
              className="btn-primary px-6 py-2.5"
            >
              {t.createPoll}
            </Link>
            <a
              href="#featured"
              className="text-sm text-muted underline underline-offset-4 hover:text-foreground"
            >
              {t.answerFeatured}
            </a>
          </div>
        </div>
        <Suspense
          fallback={
            <LivePreviewSkeleton
              question={spotlight.question}
              optionCount={spotlight.options.length}
            />
          }
        >
          <SpotlightPreview poll={spotlight} />
        </Suspense>
      </section>

      <section
        id="featured"
        aria-labelledby="featured-title"
        className="grid scroll-mt-20 gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16"
      >
        <div className="flex flex-col gap-2">
          <h2
            id="featured-title"
            className="text-2xl font-semibold tracking-tight text-balance"
          >
            {t.featuredTitle}
          </h2>
          <Suspense fallback={<p className="min-h-12" />}>
            <FeaturedIntro locale={locale} />
          </Suspense>
        </div>
        <Suspense
          fallback={<FeaturedListFallback polls={rest} locale={locale} />}
        >
          <FeaturedList polls={rest} />
        </Suspense>
      </section>
    </div>
  );
}

async function SpotlightPreview({ poll }: { poll: FeaturedPoll }) {
  const votes = await getFeaturedVotes();

  return (
    <LivePreview
      pollId={poll.id}
      question={poll.question}
      options={poll.options.map((label, i) => {
        const icon = poll.optionIcons?.[i];

        return icon ? { id: `o${i}`, label, icon } : { id: `o${i}`, label };
      })}
      votedOptionId={votes.get(poll.id) ?? null}
    />
  );
}

async function FeaturedIntro({ locale }: { locale: Locale }) {
  const t = messages(locale);
  const user = await getSessionUser();

  return (
    <p className="text-pretty text-muted">
      {user ? t.featuredIntroSignedIn : t.featuredIntro}
    </p>
  );
}

async function FeaturedList({ polls }: { polls: FeaturedPoll[] }) {
  const votes = await getFeaturedVotes();

  return (
    <ul className="flex flex-col divide-y divide-border border-y border-border">
      {polls.map((poll) => (
        <li key={poll.id}>
          <FeaturedPollRow
            pollId={poll.id}
            question={poll.question}
            optionCount={poll.options.length}
            voted={votes.has(poll.id)}
          />
        </li>
      ))}
    </ul>
  );
}

function FeaturedListFallback({
  polls,
  locale,
}: {
  polls: FeaturedPoll[];
  locale: Locale;
}) {
  const t = messages(locale);

  return (
    <ul className="flex flex-col divide-y divide-border border-y border-border">
      {polls.map((poll) => (
        <li key={poll.id}>
          <Link
            href={localizedPath(locale, `/p/${poll.id}`)}
            className="group grid gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-8"
          >
            <span className="font-medium text-balance group-hover:underline group-hover:underline-offset-4">
              {poll.question}
            </span>
            <span className="flex items-center gap-4 text-muted">
              <span className="font-mono text-xs">
                {poll.options.length} {t.optionsLower}
              </span>
              <span aria-hidden className="ml-auto sm:ml-0">
                →
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
