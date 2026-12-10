import Link from "next/link";
import { locale } from "next/root-params";
import { localizedPath, messages, parseLocale } from "@/lib/i18n";

export default async function NotFound() {
  const currentLocale = parseLocale(await locale());
  const t = messages(currentLocale);

  return (
    <section className="mx-auto flex w-full max-w-page flex-col items-start gap-4 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">{t.notFound}</h1>
      <p className="text-pretty text-muted">{t.notFoundDescription}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Link
          href={`${localizedPath(currentLocale, "/")}#featured`}
          className="btn-primary"
        >
          {t.tryFeatured}
        </Link>
        <Link
          href={localizedPath(currentLocale, "/")}
          className="btn-secondary"
        >
          {t.home}
        </Link>
      </div>
    </section>
  );
}
