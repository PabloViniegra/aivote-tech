import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import { type Locale, localizedPath, messages } from "@/lib/i18n";
import { getSessionUser } from "@/lib/session";

export async function SessionNav({ locale }: { locale: Locale }) {
  const t = messages(locale);
  const user = await getSessionUser();

  if (!user) {
    return (
      <nav
        aria-label={t.account}
        className="flex flex-wrap items-center gap-2 text-sm"
      >
        <Link
          href={localizedPath(locale, "/login")}
          className="rounded-pill px-3 py-1.5 hover:bg-track"
        >
          {t.signIn}
        </Link>
        <Link
          href={localizedPath(locale, "/register")}
          className="btn-primary py-1.5"
        >
          {t.createAccount}
        </Link>
      </nav>
    );
  }

  return (
    <nav
      aria-label={t.account}
      className="flex flex-wrap items-center gap-2 text-sm"
    >
      <Link
        href={localizedPath(locale, "/dashboard")}
        className="rounded-pill px-3 py-1.5 hover:bg-track"
      >
        {t.myPolls}
      </Link>
      <Link
        href={localizedPath(locale, "/profile")}
        className="rounded-pill px-3 py-1.5 hover:bg-track"
      >
        {t.profile}
      </Link>
      <form action={signOut.bind(null, locale)}>
        <button type="submit" className="btn-secondary py-1.5">
          {t.signOut}
        </button>
      </form>
    </nav>
  );
}
