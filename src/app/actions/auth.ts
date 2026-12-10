"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminAuth } from "@/lib/firebase/admin";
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
  next?: string,
): Promise<SessionFailure> {
  const decoded = await adminAuth.verifyIdToken(idToken);

  if (Date.now() / 1000 - decoded.auth_time > MAX_TOKEN_AGE_S) {
    return {
      ok: false,
      reason: "expired",
      message: "Sign-in expired, try again.",
    };
  }

  if (decoded.email_verified !== true) {
    return {
      ok: false,
      reason: "unverified",
      message: "Verify your email before signing in.",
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
  redirect(safeNext(next));
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/");
}
