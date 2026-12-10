import Link from "next/link";
import { FeaturedPollRow } from "@/components/featured-poll-row";
import { LivePreview } from "@/components/live-preview";
import { featuredPolls } from "@/lib/featured-localized";
import { localizedPath, messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export default async function Home() {
  const locale = await getLocale();
  const t = messages(locale);
  const [spotlight, ...rest] = featuredPolls(locale);

  return (
    <div className="flex flex-col gap-24">
      <section className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="flex flex-col gap-6">
          <span className="eyebrow">{t.taglineHeading}</span>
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
        <LivePreview
          pollId={spotlight.id}
          question={spotlight.question}
          options={spotlight.options.map((label, i) => {
            const icon = spotlight.optionIcons?.[i];

            return icon ? { id: `o${i}`, label, icon } : { id: `o${i}`, label };
          })}
        />
      </section>

      <section
        id="featured"
        aria-labelledby="featured-title"
        className="grid scroll-mt-20 gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16"
      >
        <div className="flex flex-col gap-2">
          <span className="eyebrow">{t.featured}</span>
          <h2
            id="featured-title"
            className="text-2xl font-semibold tracking-tight text-balance"
          >
            {t.featuredTitle}
          </h2>
          <p className="text-pretty text-muted">{t.featuredIntro}</p>
        </div>
        <ul className="flex flex-col divide-y divide-border border-y border-border">
          {rest.map((poll) => (
            <li key={poll.id}>
              <FeaturedPollRow
                pollId={poll.id}
                question={poll.question}
                optionCount={poll.options.length}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
