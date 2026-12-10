import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm } from "@/components/auth-form";
import { AuthShell, FormSkeleton } from "@/components/auth-shell";
import { PollContext } from "@/components/poll-context";
import { messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${messages(await getLocale()).signIn} · AIVote` };
}

export default async function LoginPage({
  searchParams,
}: PageProps<"/[locale]/login">) {
  const locale = await getLocale();
  const t = messages(locale);

  return (
    <AuthShell
      locale={locale}
      eyebrow={t.welcome}
      title={t.signIn}
      description={t.signInDescription}
      searchParams={searchParams}
    >
      <Suspense fallback={<FormSkeleton label={t.loadingForm} />}>
        <LoginForm searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function LoginForm({
  searchParams,
}: Pick<PageProps<"/[locale]/login">, "searchParams">) {
  const { next, verified } = await searchParams;
  const nextPath = Array.isArray(next) ? next[0] : next;

  return (
    <div className="flex flex-col gap-6">
      <PollContext next={nextPath} locale={await getLocale()} />
      <SignInForm next={nextPath} verified={verified === "1"} />
    </div>
  );
}
