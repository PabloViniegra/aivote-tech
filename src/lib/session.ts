import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { cache } from "react";
import { adminAuth } from "@/lib/firebase/admin";

// Firebase-fronted hosting only forwards a cookie named __session.
export const SESSION_COOKIE = "__session";

export const getSessionUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;

  if (!token) return null;
  // verifySessionCookie reads Date.now() to check expiry, which Cache Components rejects during prerender.
  await io();

  try {
    const decoded = await adminAuth.verifySessionCookie(token, true);

    return {
      uid: decoded.uid,
      email: decoded.email ?? null,
      name: decoded.name ?? null,
      provider: decoded.firebase.sign_in_provider,
      emailVerified: decoded.email_verified === true,
    };
  } catch {
    return null;
  }
});
