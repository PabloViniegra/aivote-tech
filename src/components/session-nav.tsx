import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import { getSessionUser } from "@/lib/session";

export async function SessionNav() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <Link href="/login" className="text-sm underline">
        Sign in
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-4 text-sm">
      <Link href="/dashboard" className="underline">
        My polls
      </Link>
      <form action={signOut}>
        <button type="submit" className="underline">
          Sign out
        </button>
      </form>
    </div>
  );
}
