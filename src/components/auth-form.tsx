"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
  updateProfile,
} from "firebase/auth";
import Link from "next/link";
import { unstable_rethrow, useRouter } from "next/navigation";
import {
  type ComponentProps,
  type ReactNode,
  useId,
  useState,
  useTransition,
} from "react";
import { useForm, useWatch } from "react-hook-form";
import { createSession } from "@/app/actions/auth";
import {
  PASSWORD_RULES,
  type SignInValues,
  type SignUpValues,
  signInSchema,
  signUpSchema,
} from "@/lib/auth-schemas";
import { getClientAuth } from "@/lib/firebase/client";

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
      return "Choose a stronger password.";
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

function withNext(path: string, next: string | undefined) {
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}

function verifiedLoginPath(next: string | undefined) {
  const params = new URLSearchParams({ verified: "1" });

  if (next) params.set("next", next);

  return `/login?${params}`;
}

function verificationSettings(next: string | undefined) {
  return { url: new URL(verifiedLoginPath(next), window.location.origin).href };
}

type Notice = { ok: boolean; text: string };

type PendingVerification = { user: User; notice: Notice | null };

async function startSession(user: User, next: string | undefined) {
  const idToken = await user.getIdToken(true);

  await signOut(getClientAuth());

  return createSession(idToken, next);
}

async function signInWithGoogle(next: string | undefined, fallback: string) {
  try {
    const { user } = await signInWithPopup(
      getClientAuth(),
      new GoogleAuthProvider(),
    );

    return (await startSession(user, next)).message;
  } catch (err) {
    unstable_rethrow(err);

    return messageFor(err instanceof FirebaseError ? err.code : "", fallback);
  }
}

export function SignInForm({
  next,
  verified,
}: {
  next?: string;
  verified: boolean;
}) {
  const [unverified, setUnverified] = useState<PendingVerification | null>(
    null,
  );

  const [googlePending, startGoogle] = useTransition();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "" },
  });

  const fallback = "Couldn't sign you in. Try again.";
  const busy = isSubmitting || googlePending;

  const fail = (message: string | null) =>
    message && setError("root", { message });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    try {
      const { user } = await signInWithEmailAndPassword(
        getClientAuth(),
        email,
        password,
      );

      if (!user.emailVerified) {
        setUnverified({ user, notice: await sendVerification(user, next) });

        return;
      }

      const res = await startSession(user, next);

      fail(res.message);
    } catch (err) {
      unstable_rethrow(err);
      fail(messageFor(err instanceof FirebaseError ? err.code : "", fallback));
    }
  });

  if (unverified) {
    return (
      <VerifyEmail
        user={unverified.user}
        initialNotice={unverified.notice}
        next={next}
        onBack={() => {
          setUnverified(null);
          void signOut(getClientAuth());
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {verified && (
        <output className="rounded-control border border-border bg-surface px-4 py-3 text-sm">
          Email verified. Sign in to continue.
        </output>
      )}

      <GoogleButton
        label="Continue with Google"
        disabled={busy}
        onClick={() =>
          startGoogle(async () => {
            fail(await signInWithGoogle(next, fallback));
          })
        }
      />

      <Divider />

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <fieldset disabled={busy} className="flex flex-col gap-4">
          <Field
            label="Email"
            type="email"
            autoComplete="email"
            inputMode="email"
            spellCheck={false}
            error={errors.email?.message}
            {...register("email")}
          />
          <Field
            label="Password"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />
        </fieldset>
        <FormError message={errors.root?.message} />
        <button type="submit" disabled={busy} className="btn-primary mt-2">
          {isSubmitting ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <SwitchLink
        prompt="New to AIVote?"
        label="Create an account"
        href={withNext("/register", next)}
      />
    </div>
  );
}

export function SignUpForm({ next }: { next?: string }) {
  const [unverified, setUnverified] = useState<PendingVerification | null>(
    null,
  );

  const [googlePending, startGoogle] = useTransition();

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", password: "", confirm: "" },
  });

  const password = useWatch({ control, name: "password" });
  const rulesId = useId();
  const fallback = "Couldn't create your account. Try again.";
  const busy = isSubmitting || googlePending;

  const fail = (message: string | null) =>
    message && setError("root", { message });

  const onSubmit = handleSubmit(async ({ name, email, password }) => {
    try {
      const { user } = await createUserWithEmailAndPassword(
        getClientAuth(),
        email,
        password,
      );

      await updateProfile(user, { displayName: name });
      setUnverified({ user, notice: await sendVerification(user, next) });
    } catch (err) {
      unstable_rethrow(err);

      const code = err instanceof FirebaseError ? err.code : "";
      const message = messageFor(code, fallback);

      if (code === "auth/email-already-in-use" && message) {
        setError("email", { message });

        return;
      }

      fail(message);
    }
  });

  if (unverified) {
    return (
      <VerifyEmail
        user={unverified.user}
        initialNotice={unverified.notice}
        next={next}
        onBack={() => {
          setUnverified(null);
          void signOut(getClientAuth());
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <GoogleButton
        label="Sign up with Google"
        disabled={busy}
        onClick={() =>
          startGoogle(async () => {
            fail(await signInWithGoogle(next, fallback));
          })
        }
      />

      <Divider />

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <fieldset disabled={busy} className="flex flex-col gap-4">
          <Field
            label="Name"
            autoComplete="name"
            error={errors.name?.message}
            {...register("name")}
          />
          <Field
            label="Email"
            type="email"
            autoComplete="email"
            inputMode="email"
            spellCheck={false}
            error={errors.email?.message}
            {...register("email")}
          />
          <Field
            label="Password"
            type="password"
            autoComplete="new-password"
            error={errors.password?.message}
            describedBy={rulesId}
            hint={
              <ul id={rulesId} className="flex flex-wrap gap-x-4 gap-y-1">
                {PASSWORD_RULES.map((rule) => {
                  const met = rule.test(password);

                  return (
                    <li
                      key={rule.id}
                      className={`flex items-center gap-1.5 ${met ? "text-foreground" : "text-muted"}`}
                    >
                      <span
                        aria-hidden
                        className={`size-1.5 rounded-pill ${met ? "bg-signal" : "bg-border"}`}
                      />
                      {rule.label}
                      <span className="sr-only">{met ? "(met)" : ""}</span>
                    </li>
                  );
                })}
              </ul>
            }
            {...register("password")}
          />
          <Field
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            error={errors.confirm?.message}
            {...register("confirm")}
          />
        </fieldset>
        <FormError message={errors.root?.message} />
        <button type="submit" disabled={busy} className="btn-primary mt-2">
          {isSubmitting ? "Creating account…" : "Create account"}
        </button>
        <p className="text-xs text-muted">
          We'll email you a link to confirm your address before you can vote or
          run polls.
        </p>
      </form>

      <SwitchLink
        prompt="Already have an account?"
        label="Sign in"
        href={withNext("/login", next)}
      />
    </div>
  );
}

async function sendVerification(
  user: User,
  next: string | undefined,
): Promise<Notice | null> {
  try {
    await sendEmailVerification(user, verificationSettings(next));

    return null;
  } catch (err) {
    return {
      ok: false,
      text:
        messageFor(
          err instanceof FirebaseError ? err.code : "",
          "Couldn't send the email. Try again.",
        ) ?? "",
    };
  }
}

function VerifyEmail({
  user,
  initialNotice,
  next,
  onBack,
}: {
  user: User;
  initialNotice: Notice | null;
  next: string | undefined;
  onBack: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState(initialNotice);

  const resend = () =>
    startTransition(async () => {
      setNotice(
        (await sendVerification(user, next)) ?? {
          ok: true,
          text: `We sent a new link to ${user.email}.`,
        },
      );
    });

  const confirm = () =>
    startTransition(async () => {
      try {
        await user.reload();

        if (!user.emailVerified) {
          setNotice({
            ok: false,
            text: "We haven't seen the confirmation yet. Open the link in the email, then try again.",
          });

          return;
        }

        const res = await startSession(user, next);

        if (res.reason === "expired") {
          onBack();
          router.push(verifiedLoginPath(next));

          return;
        }

        setNotice({ ok: false, text: res.message });
      } catch (err) {
        unstable_rethrow(err);
        setNotice({
          ok: false,
          text:
            messageFor(
              err instanceof FirebaseError ? err.code : "",
              "Couldn't continue. Try again.",
            ) ?? "",
        });
      }
    });

  return (
    <section
      aria-labelledby="verify-title"
      className="animate-rise flex flex-col gap-6"
    >
      <div className="flex flex-col gap-3 rounded-control border border-border bg-surface p-5">
        <span className="eyebrow">Step 2 of 2</span>
        <h2 id="verify-title" className="text-lg font-semibold">
          Check your inbox
        </h2>
        <p className="text-sm text-muted">
          We sent a confirmation link to{" "}
          <span className="font-medium text-foreground">{user.email}</span>.
          Open it, then come back here to continue.
        </p>
      </div>

      {notice && (
        <p
          role={notice.ok ? "status" : "alert"}
          className={`text-sm ${notice.ok ? "text-muted" : "text-alert"}`}
        >
          {notice.text}
        </p>
      )}

      <div className="flex flex-col gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={confirm}
          className="btn-primary"
        >
          {pending ? "Checking…" : "I've confirmed my email"}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={resend}
          className="btn-secondary"
        >
          Resend email
        </button>
      </div>

      <p className="border-t border-border pt-6 text-sm text-muted">
        Wrong address?{" "}
        <button
          type="button"
          onClick={onBack}
          className="text-foreground underline underline-offset-4"
        >
          Use a different account
        </button>
      </p>
    </section>
  );
}

type FieldProps = Omit<ComponentProps<"input">, "aria-describedby"> & {
  label: string;
  error?: string;
  hint?: ReactNode;
  describedBy?: string;
};

function Field({
  label,
  error,
  hint,
  describedBy,
  type,
  ...input
}: FieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isPassword && revealed ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            [error && errorId, describedBy].filter(Boolean).join(" ") ||
            undefined
          }
          className={`field ${isPassword ? "pr-16" : ""}`}
          {...input}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((r) => !r)}
            aria-pressed={revealed}
            aria-label={revealed ? "Hide password" : "Show password"}
            className="absolute inset-y-1 right-1 rounded-control px-2 text-xs text-muted hover:text-foreground"
          >
            {revealed ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {hint && <div className="text-xs">{hint}</div>}
      {error && (
        <p id={errorId} className="text-alert">
          {error}
        </p>
      )}
    </div>
  );
}

function FormError({ message }: { message: string | undefined }) {
  if (!message) return null;

  return (
    <p
      role="alert"
      className="rounded-control border border-alert/40 px-4 py-3 text-sm text-alert"
    >
      {message}
    </p>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3 text-xs text-muted">
      <span className="h-px flex-1 bg-border" />
      or with email
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

function SwitchLink({
  prompt,
  label,
  href,
}: {
  prompt: string;
  label: string;
  href: string;
}) {
  return (
    <p className="border-t border-border pt-6 text-sm text-muted">
      {prompt}{" "}
      <Link
        href={href}
        className="text-foreground underline underline-offset-4"
      >
        {label}
      </Link>
    </p>
  );
}

function GoogleButton({
  label,
  disabled,
  onClick,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="btn-secondary gap-3"
    >
      <GoogleMark />
      {label}
    </button>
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
