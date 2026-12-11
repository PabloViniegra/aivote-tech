import type { Metadata } from "next";
import Link from "next/link";
import { cache, type ReactNode, Suspense } from "react";
import { FeaturedPollRow } from "@/components/featured-poll-row";
import { LivePreview, LivePreviewSkeleton } from "@/components/live-preview";
import { QrCode } from "@/components/qr-code";
import { FEATURED_POLLS, type FeaturedPoll } from "@/lib/featured";
import { featuredPolls } from "@/lib/featured-localized";
import { type Locale, localizedPath, messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { pollShareUrl, requestOrigin } from "@/lib/origin";
import { readVotedOptionIds } from "@/lib/polls";
import { getSessionUser } from "@/lib/session";
import { localizedAlternates, SITE_URL } from "@/lib/site";

const FEATURED_IDS = FEATURED_POLLS.map((p) => p.id);

const getFeaturedVotes = cache(async () => {
  const user = await getSessionUser();

  if (!user?.emailVerified) return new Map<string, string>();

  return readVotedOptionIds(FEATURED_IDS, user.uid);
});

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: localizedAlternates(await getLocale(), "") };
}

export default async function Home() {
  const locale = await getLocale();
  const t = messages(locale);
  const [spotlight, ...rest] = featuredPolls(locale);
  const createHref = localizedPath(locale, "/dashboard/new");

  return (
    <div className="flex flex-col gap-24">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static JSON-LD built from trusted constants
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "AIVote",
            url: `${SITE_URL}/${locale}`,
            applicationCategory: "BusinessApplication",
            inLanguage: locale,
            description: t.siteDescription,
          }),
        }}
      />
      <section className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="flex flex-col gap-6">
          <h1
            className={`text-4xl leading-[1.05] font-semibold tracking-tight text-balance ${locale === "es" ? "sm:text-5xl" : "sm:text-6xl"}`}
          >
            <span className="block">{t.askRoom}</span>
            <span className="block font-normal">{t.watchAnswer}</span>
          </h1>
          <p className="max-w-lg text-lg text-pretty text-muted">
            {t.homeIntro}
          </p>
          <div className="flex flex-col items-start gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <Link href={createHref} className="btn-primary px-6 py-2.5">
                {t.createPoll}
              </Link>
              <a href="#featured" className="btn-secondary px-6 py-2.5">
                {t.answerFeatured}
              </a>
            </div>
            <div className="min-h-5">
              <Suspense fallback={<CreateHint locale={locale} />}>
                <SessionCreateHint locale={locale} />
              </Suspense>
            </div>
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
        <div className="flex flex-col gap-2 lg:sticky lg:top-20 lg:self-start">
          <h2
            id="featured-title"
            className="text-2xl font-semibold tracking-tight text-balance"
          >
            {t.featuredTitle}
          </h2>
          <Suspense
            fallback={<FeaturedIntroText signedIn={false} locale={locale} />}
          >
            <FeaturedIntro locale={locale} />
          </Suspense>
        </div>
        <Suspense fallback={<FeaturedRows polls={rest} votes={new Map()} />}>
          <FeaturedList polls={rest} />
        </Suspense>
      </section>

      <section
        aria-labelledby="how-title"
        className="grid gap-8 border-t border-border pt-16 lg:grid-cols-[2fr_1fr] lg:gap-16"
      >
        <div className="flex flex-col gap-8">
          <h2
            id="how-title"
            className="text-2xl font-semibold tracking-tight text-balance"
          >
            {t.howTitle}
          </h2>
          <ol className="flex flex-col divide-y divide-border border-y border-border">
            {[
              [t.howDraftTitle, t.howDraftBody],
              [t.howPresentTitle, t.howPresentBody],
              [t.howWatchTitle, t.howWatchBody],
            ].map(([title, body]) => (
              <li
                key={title}
                className="grid gap-2 py-5 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-8"
              >
                <h3 className="font-medium">{title}</h3>
                <p className="max-w-prose text-pretty text-muted">{body}</p>
              </li>
            ))}
          </ol>
          <div className="flex flex-col items-start gap-3">
            <Link href={createHref} className="btn-primary px-6 py-2.5">
              {t.createPoll}
            </Link>
            <Suspense fallback={<CreateHint locale={locale} />}>
              <SessionCreateHint locale={locale} />
            </Suspense>
          </div>
        </div>
        <Suspense fallback={<ScanPanelFrame locale={locale} />}>
          <ScanPanel pollId={spotlight.id} locale={locale} />
        </Suspense>
      </section>
    </div>
  );
}

function CreateHint({ locale }: { locale: Locale }) {
  return (
    <p className="text-sm text-muted">{messages(locale).createPollHint}</p>
  );
}

async function SessionCreateHint({ locale }: { locale: Locale }) {
  const user = await getSessionUser();

  return user ? null : <CreateHint locale={locale} />;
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

function FeaturedIntroText({
  signedIn,
  locale,
}: {
  signedIn: boolean;
  locale: Locale;
}) {
  const t = messages(locale);

  return (
    <p className="text-pretty text-muted">
      {signedIn ? t.featuredIntroSignedIn : t.featuredIntro}
    </p>
  );
}

async function FeaturedIntro({ locale }: { locale: Locale }) {
  const user = await getSessionUser();

  return <FeaturedIntroText signedIn={user !== null} locale={locale} />;
}

async function FeaturedList({ polls }: { polls: FeaturedPoll[] }) {
  const votes = await getFeaturedVotes();

  return <FeaturedRows polls={polls} votes={votes} />;
}

function FeaturedRows({
  polls,
  votes,
}: {
  polls: FeaturedPoll[];
  votes: Map<string, string>;
}) {
  return (
    <ul className="flex flex-col divide-y divide-border border-y border-border">
      {polls.map((poll) => (
        <li key={poll.id}>
          <FeaturedPollRow
            pollId={poll.id}
            question={poll.question}
            voted={votes.has(poll.id)}
          />
        </li>
      ))}
    </ul>
  );
}

function ScanPanelFrame({
  locale,
  children,
}: {
  locale: Locale;
  children?: ReactNode;
}) {
  return (
    <aside className="hidden flex-col items-center gap-4 self-start rounded-control border border-border bg-surface p-6 text-center lg:flex">
      <div className="size-44">{children}</div>
      <p className="text-sm font-medium text-balance">
        {messages(locale).scanToTry}
      </p>
    </aside>
  );
}

async function ScanPanel({
  pollId,
  locale,
}: {
  pollId: string;
  locale: Locale;
}) {
  const url = pollShareUrl(await requestOrigin(), pollId);

  return (
    <ScanPanelFrame locale={locale}>
      <QrCode
        value={url}
        label={`${messages(locale).scanToTry}: ${url}`}
        className="size-full"
      />
    </ScanPanelFrame>
  );
}
