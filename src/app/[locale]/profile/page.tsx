import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LanguageForm } from "@/components/language-form";
import { type Locale, loginPath, messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { readPreferredLocale } from "@/lib/profile";
import { getSessionUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${messages(await getLocale()).profile} · AIVote` };
}

export default async function ProfilePage() {
  const locale = await getLocale();

  return (
    <section className="mx-auto flex w-full max-w-page flex-col gap-8">
      <h1 className="text-3xl font-semibold tracking-tight">
        {messages(locale).profile}
      </h1>
      <Suspense
        fallback={
          <div
            aria-busy
            className="h-48 rounded-control bg-track motion-safe:animate-pulse"
          />
        }
      >
        <ProfileDetails locale={locale} />
      </Suspense>
    </section>
  );
}

async function ProfileDetails({ locale }: { locale: Locale }) {
  const user = await getSessionUser();

  if (!user) redirect(loginPath(locale, "/profile"));

  const t = messages(locale);
  const preferred = await readPreferredLocale(user.uid).catch(() => undefined);

  const providerLabels = new Map([
    ["google.com", "Google"],
    ["password", t.emailPassword],
  ]);

  return (
    <>
      <dl className="grid gap-5 rounded-control border border-border p-5 sm:grid-cols-2">
        {user.name && (
          <div>
            <dt className="eyebrow">{t.name}</dt>
            <dd className="break-all">{user.name}</dd>
          </div>
        )}
        {user.email && (
          <div>
            <dt className="eyebrow">{t.email}</dt>
            <dd className="break-all">{user.email}</dd>
          </div>
        )}
        <div>
          <dt className="eyebrow">{t.signInMethod}</dt>
          <dd>{providerLabels.get(user.provider) ?? t.unknownProvider}</dd>
        </div>
      </dl>
      <div className="rounded-control border border-border p-5">
        {preferred === undefined && (
          <p role="alert" className="mb-3 text-sm text-alert">
            {t.readPreferenceFailed}
          </p>
        )}
        <LanguageForm preferred={preferred ?? locale} />
      </div>
    </>
  );
}
