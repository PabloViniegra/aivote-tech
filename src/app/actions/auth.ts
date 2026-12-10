"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminAuth } from "@/lib/firebase/admin";
import { localizedPath, messages, parseLocale } from "@/lib/i18n";
import { readPreferredLocale } from "@/lib/profile";
import { safeNext } from "@/lib/redirect";
import { SESSION_COOKIE } from "@/lib/session";

const SESSION_MS = 5 * 24 * 60 * 60 * 1000;
const MAX_TOKEN_AGE_S = 5 * 60;

export type SessionFailure = {
  ok: false;
  reason: "expired" | "unverified";
  message: string;
};

export async function createSession(
  idToken: string,
  next: string | undefined,
  locale: string,
): Promise<SessionFailure> {
  const currentLocale = parseLocale(locale);
  const t = messages(currentLocale);
  const decoded = await adminAuth.verifyIdToken(idToken);

  if (Date.now() / 1000 - decoded.auth_time > MAX_TOKEN_AGE_S) {
    return {
      ok: false,
      reason: "expired",
      message: t.signInExpired,
    };
  }

  if (decoded.email_verified !== true) {
    return {
      ok: false,
      reason: "unverified",
      message: t.verifyBeforeSignIn,
    };
  }

  const session = await adminAuth.createSessionCookie(idToken, {
    expiresIn: SESSION_MS,
  });

  (await cookies()).set(SESSION_COOKIE, session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MS / 1000,
  });
  const preferred = await readPreferredLocale(decoded.uid).catch(() => null);
  redirect(localizedPath(preferred ?? currentLocale, safeNext(next)));
}

export async function signOut(locale: string) {
  (await cookies()).delete(SESSION_COOKIE);
  redirect(localizedPath(parseLocale(locale), "/"));
}
