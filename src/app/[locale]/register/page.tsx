import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUpForm } from "@/components/auth-form";
import { AuthShell, FormSkeleton } from "@/components/auth-shell";
import { PollContext } from "@/components/poll-context";
import { messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${messages(await getLocale()).createAccount} · AIVote` };
}

export default async function RegisterPage({
  searchParams,
}: PageProps<"/[locale]/register">) {
  const locale = await getLocale();
  const t = messages(locale);

  return (
    <AuthShell
      locale={locale}
      eyebrow={t.getStarted}
      title={t.createYourAccount}
      description={t.signUpDescription}
      searchParams={searchParams}
    >
      <Suspense fallback={<FormSkeleton label={t.loadingForm} />}>
        <RegisterForm searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function RegisterForm({
  searchParams,
}: Pick<PageProps<"/[locale]/register">, "searchParams">) {
  const { next } = await searchParams;
  const nextPath = Array.isArray(next) ? next[0] : next;

  return (
    <div className="flex flex-col gap-6">
      <PollContext next={nextPath} locale={await getLocale()} />
      <SignUpForm next={nextPath} />
    </div>
  );
}
