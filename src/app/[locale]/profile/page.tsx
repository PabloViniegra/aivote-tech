import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import {
  LanguageForm,
  type LanguagePreference,
} from "@/components/language-form";
import { PasswordResetButton } from "@/components/password-reset-button";
import { type Locale, localizedPath, loginPath, messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { countPollsByStatus } from "@/lib/polls";
import { readPreferredLocale } from "@/lib/profile";
import { getSessionUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${messages(await getLocale()).profile} · AIVote` };
}

export default async function ProfilePage({
  searchParams,
}: PageProps<"/[locale]/profile">) {
  const locale = await getLocale();
  const t = messages(locale);

  return (
    <section className="mx-auto flex w-full max-w-page flex-col gap-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl font-semibold tracking-tight text-balance">
          {t.profile}
        </h1>
        <p className="text-pretty text-muted">{t.profileDescription}</p>
      </header>
      <Suspense fallback={<ProfileSkeleton label={t.loadingProfile} />}>
        <ProfileDetails locale={locale} searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function ProfileDetails({
  locale,
  searchParams,
}: {
  locale: Locale;
  searchParams: PageProps<"/[locale]/profile">["searchParams"];
}) {
  const user = await getSessionUser();

  if (!user) redirect(loginPath(locale, "/profile"));

  const t = messages(locale);

  const [preferred, pollCounts, { saved }] = await Promise.all([
    readPreferredLocale(user.uid).catch(() => undefined),
    countPollsByStatus(user.uid).catch(() => undefined),
    searchParams,
  ]);

  const preference: LanguagePreference =
    preferred === undefined
      ? { status: "unavailable" }
      : preferred === null
        ? { status: "unset" }
        : { status: "saved", locale: preferred };

  const providerLabels = new Map([
    ["google.com", "Google"],
    ["password", t.emailPassword],
  ]);

  const tally = [
    { status: "open", label: t.live },
    { status: "draft", label: t.drafts },
    { status: "closed", label: t.closedPolls },
  ] as const;

  const hasPolls = [...(pollCounts?.values() ?? [])].some((n) => n > 0);

  return (
    <>
      <div className="flex flex-col gap-5 rounded-control border border-border bg-surface p-6 sm:p-8">
        <p className="text-2xl font-semibold tracking-tight wrap-break-word">
          {user.name ?? user.email ?? t.noName}
        </p>
        {user.emailVerified && (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-pill border border-foreground px-3 py-1 font-medium">
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="size-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3.5 8.5l3 3 6-7" />
              </svg>
              {t.verified}
            </span>
            <span className="text-pretty">{t.canVote}</span>
          </p>
        )}
      </div>

      {pollCounts && (
        <section
          aria-labelledby="polls-heading"
          className="flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2
              id="polls-heading"
              className="text-lg font-semibold tracking-tight"
            >
              {t.myPolls}
            </h2>
            {hasPolls && (
              <Link
                href={localizedPath(locale, "/dashboard")}
                className="inline-flex items-center text-sm underline underline-offset-4 pointer-coarse:min-h-11"
              >
                {t.openDashboard}
              </Link>
            )}
          </div>
          {hasPolls ? (
            <dl className="grid grid-cols-3 divide-x divide-border rounded-control border border-border">
              {tally.map(({ status, label }) => (
                <div key={status} className="flex flex-col gap-1 px-5 py-4">
                  <dt className="eyebrow">{label}</dt>
                  <dd className="text-2xl font-semibold tabular-nums">
                    {pollCounts.get(status)}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-control border border-dashed border-border px-5 py-4">
              <p className="text-muted">{t.noPolls}</p>
              <Link
                href={localizedPath(locale, "/dashboard/new")}
                className="btn-secondary text-sm"
              >
                {t.createFirst}
              </Link>
            </div>
          )}
        </section>
      )}

      <section
        aria-labelledby="account-heading"
        className="flex flex-col gap-4"
      >
        <h2
          id="account-heading"
          className="text-lg font-semibold tracking-tight"
        >
          {t.account}
        </h2>
        <dl className="flex flex-col divide-y divide-border rounded-control border border-border">
          <ProfileRow label={t.name}>
            {user.name ? (
              <span className="wrap-break-word">{user.name}</span>
            ) : (
              <span className="text-muted">{t.noName}</span>
            )}
          </ProfileRow>
          {user.email && (
            <ProfileRow label={t.email}>
              <span className="break-all">{user.email}</span>
            </ProfileRow>
          )}
          <ProfileRow label={t.signInMethod}>
            <div className="flex flex-col items-start gap-3">
              <span>
                {providerLabels.get(user.provider) ??
                  user.provider.replace(/\.com$/, "")}
              </span>
              {user.provider === "password" && user.email && (
                <PasswordResetButton email={user.email} />
              )}
            </div>
          </ProfileRow>
        </dl>
      </section>

      <section className="border-t border-border pt-8">
        <LanguageForm preference={preference} justSaved={saved === "1"} />
      </section>
    </>
  );
}

function ProfileRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-baseline sm:gap-6">
      <dt className="eyebrow shrink-0 sm:w-44">{label}</dt>
      <dd className="min-w-0 flex-1">{children}</dd>
    </div>
  );
}

function ProfileSkeleton({ label }: { label: string }) {
  return (
    <div aria-busy className="flex flex-col gap-10">
      <span className="sr-only">{label}</span>
      <div className="h-36 rounded-control bg-track motion-safe:animate-pulse" />
      <div className="h-28 rounded-control bg-track motion-safe:animate-pulse" />
      <div className="h-44 rounded-control bg-track motion-safe:animate-pulse" />
    </div>
  );
}
