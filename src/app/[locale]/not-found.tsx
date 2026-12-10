import Link from "next/link";
import { locale } from "next/root-params";
import { localizedPath, messages, parseLocale } from "@/lib/i18n";

export default async function NotFound() {
  const currentLocale = parseLocale(await locale());
  const t = messages(currentLocale);

  return (
    <section className="flex flex-col items-start gap-4">
      <h1 className="text-3xl font-semibold tracking-tight">{t.notFound}</h1>
      <Link href={localizedPath(currentLocale, "/")} className="btn-secondary">
        {t.home}
      </Link>
    </section>
  );
}
