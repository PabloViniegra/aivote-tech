"use client";

import { FirebaseError } from "firebase/app";
import { signOut, type User } from "firebase/auth";
import { unstable_rethrow, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ButtonLabel } from "@/components/button-label";
import { useLocale } from "@/components/locale-provider";
import { getClientAuth } from "@/lib/firebase/auth";
import {
  messageFor,
  type Notice,
  sendVerification,
  startSession,
  verifiedLoginPath,
} from "@/lib/firebase/auth-helpers";
import { messages } from "@/lib/i18n";

type PendingVerification = {
  user: User;
  notice: Notice | null;
  sent: boolean;
};

export function useEmailVerification(next: string | undefined) {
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
          <ButtonLabel
            idle={t.confirmed}
            active={t.checking}
            pending={pending}
          />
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
