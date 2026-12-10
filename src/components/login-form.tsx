"use client";

import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type UserCredential,
} from "firebase/auth";
import { useState, useTransition } from "react";
import { createSession } from "@/app/actions/auth";
import { getClientAuth } from "@/lib/firebase/client";

export function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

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
          err instanceof Error
            ? err.message.replace(/^Firebase: /, "")
            : "Sign-in failed.",
        );
      }
    });

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    const mode = (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
      "value",
    );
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
        className="rounded-pill border border-border px-5 py-2 disabled:opacity-50"
      >
        Continue with Google
      </button>
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm">
          Email
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="rounded-control border border-border bg-transparent px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Password
          <input
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="current-password"
            className="rounded-control border border-border bg-transparent px-3 py-2"
          />
        </label>
        <div className="flex gap-3">
          <button
            type="submit"
            value="signin"
            disabled={pending}
            className="rounded-pill bg-foreground px-5 py-2 text-background disabled:opacity-50"
          >
            Sign in
          </button>
          <button
            type="submit"
            value="signup"
            disabled={pending}
            className="rounded-pill border border-border px-5 py-2 disabled:opacity-50"
          >
            Create account
          </button>
        </div>
      </form>
      {error && (
        <p role="alert" className="text-sm text-alert">
          {error}
        </p>
      )}
    </div>
  );
}
