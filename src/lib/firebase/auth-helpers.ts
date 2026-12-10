"use client";

import { FirebaseError } from "firebase/app";
import {
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { unstable_rethrow } from "next/navigation";
import { createSession } from "@/app/actions/auth";
import { getClientAuth } from "@/lib/firebase/auth";
import {
  type Locale,
  localizedPath,
  type Messages,
  messages,
} from "@/lib/i18n";

export type Notice = { ok: boolean; text: string };

export function messageFor(code: string, fallback: string, t: Messages) {
  switch (code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return null;
    case "auth/invalid-credential":
      return t.invalidCredential;
    case "auth/invalid-email":
      return t.invalidEmail;
    case "auth/user-disabled":
      return t.disabledAccount;
    case "auth/email-already-in-use":
      return t.emailInUse;
    case "auth/weak-password":
      return t.weakPassword;
    case "auth/too-many-requests":
      return t.tooManyAttempts;
    case "auth/network-request-failed":
      return t.networkError;
    case "auth/popup-blocked":
      return t.popupBlocked;
    default:
      return fallback;
  }
}

export function withNext(path: string, next: string | undefined) {
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}

export function verifiedLoginPath(next: string | undefined, locale: Locale) {
  const params = new URLSearchParams({ verified: "1" });

  if (next) params.set("next", next);

  return localizedPath(locale, `/login?${params}`);
}

export async function startSession(
  user: User,
  next: string | undefined,
  locale: Locale,
) {
  const idToken = await user.getIdToken(true);

  await signOut(getClientAuth());

  return createSession(idToken, next, locale);
}

export async function signInWithGoogle(
  next: string | undefined,
  fallback: string,
  locale: Locale,
) {
  const t = messages(locale);

  try {
    const auth = getClientAuth();
    auth.languageCode = locale;
    const { user } = await signInWithPopup(auth, new GoogleAuthProvider());

    return (await startSession(user, next, locale)).message;
  } catch (err) {
    unstable_rethrow(err);

    return messageFor(
      err instanceof FirebaseError ? err.code : "",
      fallback,
      t,
    );
  }
}

export async function sendVerification(
  user: User,
  next: string | undefined,
  locale: Locale,
): Promise<Notice | null> {
  const t = messages(locale);

  try {
    const auth = getClientAuth();
    auth.languageCode = locale;
    await sendEmailVerification(user, {
      url: new URL(verifiedLoginPath(next, locale), window.location.origin)
        .href,
    });

    return null;
  } catch (err) {
    return {
      ok: false,
      text:
        messageFor(
          err instanceof FirebaseError ? err.code : "",
          t.sendEmailFailed,
          t,
        ) ?? "",
    };
  }
}

export async function sendPasswordReset(
  email: string,
  locale: Locale,
  successMessage: string,
  next?: string,
): Promise<Notice> {
  const t = messages(locale);

  try {
    const auth = getClientAuth();
    auth.languageCode = locale;
    await sendPasswordResetEmail(auth, email, {
      url: new URL(
        withNext(localizedPath(locale, "/login"), next),
        window.location.origin,
      ).href,
    });

    return { ok: true, text: successMessage };
  } catch (err) {
    return {
      ok: false,
      text:
        messageFor(
          err instanceof FirebaseError ? err.code : "",
          t.sendEmailFailed,
          t,
        ) ?? "",
    };
  }
}
