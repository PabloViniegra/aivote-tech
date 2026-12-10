"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { unstable_rethrow } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  Divider,
  Field,
  GoogleButton,
  SwitchLink,
} from "@/components/auth-primitives";
import { FormError } from "@/components/form-error";
import { useLocale } from "@/components/locale-provider";
import { useEmailVerification } from "@/components/verify-email";
import {
  authSchemas,
  PASSWORD_RULES,
  type SignInValues,
  type SignUpValues,
} from "@/lib/auth-schemas";
import { getClientAuth } from "@/lib/firebase/auth";
import {
  messageFor,
  type Notice,
  sendPasswordReset,
  sendVerification,
  signInWithGoogle,
  startSession,
  withNext,
} from "@/lib/firebase/auth-helpers";
import { localizedPath, messages } from "@/lib/i18n";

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

      setResetNotice(
        await sendPasswordReset(getValues("email"), locale, t.resetSent, next),
      );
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
