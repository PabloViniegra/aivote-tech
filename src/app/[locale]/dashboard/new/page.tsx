import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CreatePollForm } from "@/components/create-poll-form";
import { type Locale, localizedPath, loginPath, messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { getSessionUser } from "@/lib/session";

export default async function NewPollPage() {
  const locale = await getLocale();
  const t = messages(locale);

  return (
    <section className="mx-auto flex w-full max-w-page flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Link
          href={localizedPath(locale, "/dashboard")}
          className="self-start text-sm text-muted hover:text-foreground"
        >
          ← {t.myPolls}
        </Link>
        <span className="eyebrow">{t.newPoll}</span>
        <h1 className="text-3xl font-semibold tracking-tight">
          {t.newQuestion}
        </h1>
        <p className="text-muted">{t.draftDescription}</p>
      </div>
      <Suspense>
        <RequireUser locale={locale} />
      </Suspense>
      <CreatePollForm />
    </section>
  );
}

async function RequireUser({ locale }: { locale: Locale }) {
  if (!(await getSessionUser())) redirect(loginPath(locale, "/dashboard/new"));

  return null;
}
