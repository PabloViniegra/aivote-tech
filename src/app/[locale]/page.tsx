import Link from "next/link";
import { LivePreview } from "@/components/live-preview";
import { featuredPolls } from "@/lib/featured-localized";
import { localizedPath, messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export default async function Home() {
  const locale = await getLocale();
  const t = messages(locale);
  const [spotlight, ...rest] = featuredPolls(locale);

  const steps = [
    {
      title: t.draft,
      body: t.draftStep,
    },
    {
      title: t.share,
      body: t.shareStep,
    },
    {
      title: t.watch,
      body: t.watchStep,
    },
  ];

  return (
    <div className="flex flex-col gap-24">
      <section className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="flex flex-col gap-6">
          <span className="eyebrow">{t.taglineHeading}</span>
          <h1 className="text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl">
            {t.askRoom}
            <br />
            <span className="text-muted">{t.watchAnswer}</span>
          </h1>
          <p className="max-w-lg text-lg text-muted">{t.homeIntro}</p>
          <div className="flex flex-wrap gap-3">
            <Link
              href={localizedPath(locale, "/dashboard/new")}
              className="btn-primary px-6 py-2.5"
            >
              {t.createPoll}
            </Link>
            <a href="#featured" className="btn-secondary px-6 py-2.5">
              {t.answerFeatured}
            </a>
          </div>
        </div>
        <LivePreview
          pollId={spotlight.id}
          question={spotlight.question}
          options={spotlight.options.map((label, i) => ({
            id: `o${i}`,
            label,
          }))}
        />
      </section>

      <section aria-labelledby="how" className="flex flex-col gap-8">
        <h2 id="how" className="eyebrow">
          {t.how}
        </h2>
        <ol className="grid gap-px overflow-hidden rounded-control border border-border bg-border sm:grid-cols-3">
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="flex flex-col gap-3 bg-background p-6"
            >
              <span className="font-mono text-sm text-muted">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="text-lg font-semibold">{step.title}</h3>
              <p className="text-sm text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="featured"
        aria-labelledby="featured-title"
        className="flex scroll-mt-20 flex-col gap-8"
      >
        <div className="flex flex-col gap-2">
          <span className="eyebrow">{t.featured}</span>
          <h2
            id="featured-title"
            className="text-2xl font-semibold tracking-tight"
          >
            {t.featuredTitle}
          </h2>
          <p className="text-muted">{t.featuredIntro}</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {rest.map((poll) => (
            <li key={poll.id}>
              <Link
                href={localizedPath(locale, `/p/${poll.id}`)}
                className="group flex h-full flex-col justify-between gap-6 rounded-control border border-border p-5 transition-colors hover:border-foreground"
              >
                <span className="font-medium text-balance">
                  {poll.question}
                </span>
                <span className="flex items-center justify-between font-mono text-xs text-muted">
                  {poll.options.length} {t.optionsLower}
                  <span
                    aria-hidden
                    className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                  >
                    →
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
