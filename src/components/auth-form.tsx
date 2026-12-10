"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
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
import { FormError } from "@/components/form-error";
import { useLocale } from "@/components/locale-provider";
import {
  authSchemas,
  PASSWORD_RULES,
  type SignInValues,
  type SignUpValues,
} from "@/lib/auth-schemas";
import { getClientAuth } from "@/lib/firebase/auth";
import {
  type Locale,
  localizedPath,
  type Messages,
  messages,
} from "@/lib/i18n";

function messageFor(code: string, fallback: string, t: Messages) {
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

function withNext(path: string, next: string | undefined) {
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}

function verifiedLoginPath(next: string | undefined, locale: Locale) {
  const params = new URLSearchParams({ verified: "1" });

  if (next) params.set("next", next);

  return localizedPath(locale, `/login?${params}`);
}

function verificationSettings(next: string | undefined, locale: Locale) {
  return {
    url: new URL(verifiedLoginPath(next, locale), window.location.origin).href,
  };
}

type Notice = { ok: boolean; text: string };

type PendingVerification = {
  user: User;
  notice: Notice | null;
  sent: boolean;
};

async function startSession(
  user: User,
  next: string | undefined,
  locale: Locale,
) {
  const idToken = await user.getIdToken(true);

  await signOut(getClientAuth());

  return createSession(idToken, next, locale);
}

async function signInWithGoogle(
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

function useEmailVerification(next: string | undefined) {
  const [unverified, setUnverified] = useState<PendingVerification | null>(
    null,
  );

  const verification = unverified && (
    <VerifyEmail
      user={unverified.user}
      initialNotice={unverified.notice}
      sent={unverified.sent}
      next={next}
      onBack={() => {
        setUnverified(null);
        void signOut(getClientAuth());
      }}
    />
  );

  return { verification, setUnverified };
}

export function SignInForm({
  next,
  verified,
}: {
  next?: string;
  verified: boolean;
}) {
  const locale = useLocale();
  const t = messages(locale);
  const { verification, setUnverified } = useEmailVerification(next);
  const [googlePending, startGoogle] = useTransition();
  const [resetPending, startReset] = useTransition();
  const [resetNotice, setResetNotice] = useState<Notice | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    getValues,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(authSchemas[locale].signIn),
    mode: "onSubmit",
    defaultValues: { email: "", password: "" },
  });

  const fallback = t.signInError;
  const busy = isSubmitting || googlePending || resetPending;

  const fail = (message: string | null) =>
    message && setError("root", { message });

  const resetPassword = () =>
    startReset(async () => {
      setResetNotice(null);

      if (!(await trigger("email"))) {
        setResetNotice({ ok: false, text: t.enterEmailForReset });

        return;
      }

      try {
        const auth = getClientAuth();
        auth.languageCode = locale;
        await sendPasswordResetEmail(auth, getValues("email"), {
          url: new URL(
            withNext(localizedPath(locale, "/login"), next),
            window.location.origin,
          ).href,
        });
        setResetNotice({ ok: true, text: t.resetSent });
      } catch (err) {
        setResetNotice({
          ok: false,
          text:
            messageFor(
              err instanceof FirebaseError ? err.code : "",
              t.sendEmailFailed,
              t,
            ) ?? "",
        });
      }
    });

  const onSubmit = handleSubmit(async ({ email, password }) => {
    try {
      const { user } = await signInWithEmailAndPassword(
        getClientAuth(),
        email,
        password,
      );

      if (!user.emailVerified) {
        setUnverified({ user, notice: null, sent: false });

        return;
      }

      const res = await startSession(user, next, locale);

      fail(res.message);
    } catch (err) {
      unstable_rethrow(err);
      fail(
        messageFor(err instanceof FirebaseError ? err.code : "", fallback, t),
      );
    }
  });

  if (verification) return verification;

  return (
    <div className="flex flex-col gap-6">
      {verified && (
        <output className="rounded-control border border-border bg-surface px-4 py-3 text-sm">
          {t.verifiedEmail}
        </output>
      )}

      <GoogleButton
        label={t.continueGoogle}
        disabled={busy}
        onClick={() =>
          startGoogle(async () => {
            fail(await signInWithGoogle(next, fallback, locale));
          })
        }
      />

      <Divider />

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <fieldset disabled={busy} className="flex flex-col gap-4">
          <Field
            label={t.email}
            type="email"
            autoComplete="email"
            inputMode="email"
            spellCheck={false}
            error={errors.email?.message}
            {...register("email")}
          />
          <Field
            label={t.password}
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />
        </fieldset>
        <div className="-mt-2 flex flex-col items-end gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={resetPassword}
            className="text-sm text-muted underline underline-offset-4 hover:text-foreground pointer-coarse:min-h-11"
          >
            {resetPending ? t.sending : t.forgotPassword}
          </button>
          {resetNotice && (
            <p
              role={resetNotice.ok ? "status" : "alert"}
              className={`self-stretch text-sm ${resetNotice.ok ? "text-muted" : "text-alert"}`}
            >
              {resetNotice.text}
            </p>
          )}
        </div>
        {errors.root?.message && <FormError message={errors.root.message} />}
        <button type="submit" disabled={busy} className="btn-primary mt-2">
          {isSubmitting ? t.signingIn : t.signIn}
        </button>
      </form>

      <SwitchLink
        prompt={t.newToAivote}
        label={t.createAnAccount}
        href={withNext(localizedPath(locale, "/register"), next)}
      />
    </div>
  );
}

export function SignUpForm({ next }: { next?: string }) {
  const locale = useLocale();
  const t = messages(locale);
  const { verification, setUnverified } = useEmailVerification(next);
  const [googlePending, startGoogle] = useTransition();

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({
    resolver: zodResolver(authSchemas[locale].signUp),
    mode: "onSubmit",
    defaultValues: { name: "", email: "", password: "" },
  });

  const password = useWatch({ control, name: "password" });
  const rulesId = useId();
  const fallback = t.signUpError;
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

      if (name) await updateProfile(user, { displayName: name });

      setUnverified({
        user,
        notice: await sendVerification(user, next, locale),
        sent: true,
      });
    } catch (err) {
      unstable_rethrow(err);

      const code = err instanceof FirebaseError ? err.code : "";
      const message = messageFor(code, fallback, t);

      if (code === "auth/email-already-in-use" && message) {
        setError("email", { message });

        return;
      }

      fail(message);
    }
  });

  if (verification) return verification;

  return (
    <div className="flex flex-col gap-6">
      <GoogleButton
        label={t.signUpGoogle}
        disabled={busy}
        onClick={() =>
          startGoogle(async () => {
            fail(await signInWithGoogle(next, fallback, locale));
          })
        }
      />

      <Divider />

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <fieldset disabled={busy} className="flex flex-col gap-4">
          <Field
            label={t.nameOptional}
            autoComplete="name"
            error={errors.name?.message}
            {...register("name")}
          />
          <Field
            label={t.email}
            type="email"
            autoComplete="email"
            inputMode="email"
            spellCheck={false}
            error={errors.email?.message}
            {...register("email")}
          />
          <Field
            label={t.password}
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
                        className={`size-1.5 rounded-pill ${met ? "bg-foreground" : "bg-border"}`}
                      />
                      {t[rule.label]}
                      <span className="sr-only">{met ? t.ruleMet : ""}</span>
                    </li>
                  );
                })}
              </ul>
            }
            {...register("password")}
          />
        </fieldset>
        {errors.root?.message && <FormError message={errors.root.message} />}
        <button type="submit" disabled={busy} className="btn-primary mt-2">
          {isSubmitting ? t.creatingAccount : t.createAccount}
        </button>
        <p className="text-xs text-pretty text-muted">{t.verifyRequirement}</p>
      </form>

      <SwitchLink
        prompt={t.alreadyAccount}
        label={t.signIn}
        href={withNext(localizedPath(locale, "/login"), next)}
      />
    </div>
  );
}

async function sendVerification(
  user: User,
  next: string | undefined,
  locale: Locale,
): Promise<Notice | null> {
  const t = messages(locale);

  try {
    getClientAuth().languageCode = locale;
    await sendEmailVerification(user, verificationSettings(next, locale));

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

function VerifyEmail({
  user,
  initialNotice,
  sent,
  next,
  onBack,
}: {
  user: User;
  initialNotice: Notice | null;
  sent: boolean;
  next: string | undefined;
  onBack: () => void;
}) {
  const locale = useLocale();
  const t = messages(locale);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState(initialNotice);

  const resend = () =>
    startTransition(async () => {
      setNotice(
        (await sendVerification(user, next, locale)) ?? {
          ok: true,
          text: `${t.newEmailLink} ${user.email}.`,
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
            text: t.notConfirmed,
          });

          return;
        }

        const res = await startSession(user, next, locale);

        if (res.reason === "expired") {
          onBack();
          router.push(verifiedLoginPath(next, locale));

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
              t.continueFailed,
              t,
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
        <span className="eyebrow">{t.lastStep}</span>
        <h2 id="verify-title" className="text-lg font-semibold">
          {t.checkInbox}
        </h2>
        <p className="text-sm text-muted">
          {sent ? t.sentEmailLink : t.pendingEmailLink}{" "}
          <span className="font-medium text-foreground">{user.email}</span>.{" "}
          {sent ? t.openToContinue : t.openOrResend}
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
          {pending ? t.checking : t.confirmed}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={resend}
          className="btn-secondary"
        >
          {t.resendEmail}
        </button>
      </div>

      <p className="border-t border-border pt-6 text-sm text-muted">
        {t.wrongAddress}{" "}
        <button
          type="button"
          onClick={onBack}
          className="text-foreground underline underline-offset-4"
        >
          {t.differentAccount}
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
  const locale = useLocale();
  const t = messages(locale);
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
            aria-label={revealed ? t.hidePassword : t.showPassword}
            className="absolute inset-y-1 right-1 rounded-control px-2 text-xs text-muted hover:text-foreground pointer-coarse:inset-y-0 pointer-coarse:right-0 pointer-coarse:px-3"
          >
            {revealed ? t.hide : t.show}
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

function Divider() {
  const locale = useLocale();
  const t = messages(locale);

  return (
    <div className="flex items-center gap-3 text-xs text-muted">
      <span className="h-px flex-1 bg-border" />
      {t.orEmail}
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
