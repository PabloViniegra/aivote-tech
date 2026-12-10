"use client";

import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type UserCredential,
} from "firebase/auth";
import Link from "next/link";
import { useState, useTransition } from "react";
import { createSession } from "@/app/actions/auth";
import { getClientAuth } from "@/lib/firebase/client";

export type AuthMode = "signin" | "signup";

const COPY: Record<
  AuthMode,
  {
    google: string;
    submit: string;
    pending: string;
    switchPrompt: string;
    switchLabel: string;
    switchHref: string;
  }
> = {
  signin: {
    google: "Continue with Google",
    submit: "Sign in",
    pending: "Signing in…",
    switchPrompt: "New to AIVote?",
    switchLabel: "Create an account",
    switchHref: "/register",
  },
  signup: {
    google: "Sign up with Google",
    submit: "Create account",
    pending: "Creating account…",
    switchPrompt: "Already have an account?",
    switchLabel: "Sign in",
    switchHref: "/login",
  },
};

function messageFor(code: string, fallback: string) {
  switch (code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return null;
    case "auth/invalid-credential":
      return "That email and password don't match.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/user-disabled":
      return "This account has been disabled.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Sign in instead.";
    case "auth/weak-password":
      return "Use a password with at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Wait a minute and try again.";
    case "auth/network-request-failed":
      return "Can't reach the server. Check your connection and try again.";
    case "auth/popup-blocked":
      return "Your browser blocked the Google window. Allow pop-ups and try again.";
    default:
      return fallback;
  }
}

const fieldClass =
  "rounded-control border border-border bg-transparent px-3 py-2 text-base outline-none transition-colors focus-visible:border-foreground aria-invalid:border-alert";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const copy = COPY[mode];
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const fallback =
    mode === "signup"
      ? "Couldn't create your account. Try again."
      : "Couldn't sign you in. Try again.";

  const complete = (signIn: () => Promise<UserCredential>) =>
    startTransition(async () => {
      setError(null);

      try {
        const { user } = await signIn();
        const idToken = await user.getIdToken();

        await signOut(getClientAuth());
        const res = await createSession(idToken);

        if (res && !res.ok) setError(res.message);
      } catch (err) {
        setError(
          err instanceof FirebaseError
            ? messageFor(err.code, fallback)
            : fallback,
        );
      }
    });

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));

    if (mode === "signup" && password !== String(form.get("confirm"))) {
      setError("Passwords don't match.");

      return;
    }

    complete(() =>
      mode === "signup"
        ? createUserWithEmailAndPassword(getClientAuth(), email, password)
        : signInWithEmailAndPassword(getClientAuth(), email, password),
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          complete(() =>
            signInWithPopup(getClientAuth(), new GoogleAuthProvider()),
          )
        }
        className="flex items-center justify-center gap-3 rounded-pill border border-border px-5 py-2 transition-colors hover:border-foreground disabled:opacity-50"
      >
        <GoogleMark />
        {copy.google}
      </button>

      <div className="flex items-center gap-3 text-sm text-muted">
        <span className="h-px flex-1 bg-border" />
        or with email
        <span className="h-px flex-1 bg-border" />
      </div>

      <form
        onSubmit={onSubmit}
        aria-describedby={error ? "auth-error" : undefined}
        className="flex flex-col gap-4"
      >
        <fieldset disabled={pending} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm">
            Email
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              spellCheck={false}
              aria-invalid={error ? true : undefined}
              className={fieldClass}
            />
          </label>
          <div className="flex flex-col gap-1 text-sm">
            <label className="flex flex-col gap-1">
              Password
              <input
                name="password"
                type="password"
                required
                minLength={6}
                autoComplete={
                  mode === "signup" ? "new-password" : "current-password"
                }
                aria-describedby={
                  mode === "signup" ? "password-hint" : undefined
                }
                aria-invalid={error ? true : undefined}
                className={fieldClass}
              />
            </label>
            {mode === "signup" && (
              <p id="password-hint" className="text-muted">
                At least 6 characters.
              </p>
            )}
          </div>
          {mode === "signup" && (
            <label className="flex flex-col gap-1 text-sm">
              Confirm password
              <input
                name="confirm"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                aria-invalid={error ? true : undefined}
                className={fieldClass}
              />
            </label>
          )}
        </fieldset>
        <button
          type="submit"
          disabled={pending}
          className="mt-2 rounded-pill bg-foreground px-5 py-2 text-background transition-opacity hover:opacity-85 disabled:opacity-50"
        >
          {pending ? copy.pending : copy.submit}
        </button>
      </form>

      {error && (
        <p id="auth-error" role="alert" className="text-sm text-alert">
          {error}
        </p>
      )}

      <p className="border-t border-border pt-6 text-sm text-muted">
        {copy.switchPrompt}{" "}
        <Link
          href={copy.switchHref}
          className="text-foreground underline underline-offset-4"
        >
          {copy.switchLabel}
        </Link>
      </p>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.77.43 3.45 1.18 4.94l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  );
}
