import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUpForm } from "@/components/auth-form";
import { AuthShell, FormSkeleton } from "@/components/auth-shell";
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
      eyebrow={t.stepOne}
      title={t.createYourAccount}
      description={t.signUpDescription}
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

  return <SignUpForm next={Array.isArray(next) ? next[0] : next} />;
}
