import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import { getSessionUser } from "@/lib/session";

export async function SessionNav() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <nav aria-label="Account" className="flex items-center gap-2 text-sm">
        <Link href="/login" className="rounded-pill px-3 py-1.5 hover:bg-track">
          Sign in
        </Link>
        <Link href="/register" className="btn-primary py-1.5">
          Create account
        </Link>
      </nav>
    );
  }

  return (
    <nav aria-label="Account" className="flex items-center gap-2 text-sm">
      <Link
        href="/dashboard"
        className="rounded-pill px-3 py-1.5 hover:bg-track"
      >
        My polls
      </Link>
      <span
        className="hidden max-w-48 truncate text-muted sm:inline"
        title={user.email ?? undefined}
      >
        {user.email}
      </span>
      <form action={signOut}>
        <button type="submit" className="btn-secondary py-1.5">
          Sign out
        </button>
      </form>
    </nav>
  );
}
