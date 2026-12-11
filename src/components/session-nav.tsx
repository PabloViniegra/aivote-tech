import { signOut } from "@/app/actions/auth";
import { NavLink } from "@/components/nav-link";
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
        <NavLink
          href={localizedPath(locale, "/login")}
          hideWhenCurrent
          className="nav-link"
        >
          {t.signIn}
        </NavLink>
        <NavLink
          href={localizedPath(locale, "/register")}
          className="btn-secondary py-1.5"
          hideWhenCurrent
        >
          {t.createAccount}
        </NavLink>
      </nav>
    );
  }

  return (
    <nav
      aria-label={t.account}
      className="flex flex-wrap items-center gap-2 text-sm"
    >
      <NavLink href={localizedPath(locale, "/dashboard")} className="nav-link">
        {t.myPolls}
      </NavLink>
      <NavLink href={localizedPath(locale, "/profile")} className="nav-link">
        {t.profile}
      </NavLink>
      <form action={signOut.bind(null, locale)}>
        <button type="submit" className="btn-secondary py-1.5 max-sm:px-3">
          {t.signOut}
        </button>
      </form>
    </nav>
  );
}
