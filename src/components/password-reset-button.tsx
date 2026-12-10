"use client";

import { sendPasswordResetEmail } from "firebase/auth";
import { useState, useTransition } from "react";
import { useLocale } from "@/components/locale-provider";
import { getClientAuth } from "@/lib/firebase/auth";
import { localizedPath, messages } from "@/lib/i18n";

export function PasswordResetButton({ email }: { email: string }) {
  const locale = useLocale();
  const t = messages(locale);

  const [pending, startTransition] = useTransition();

  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  const sendLink = () =>
    startTransition(async () => {
      setNotice(null);

      try {
        const auth = getClientAuth();
        auth.languageCode = locale;
        await sendPasswordResetEmail(auth, email, {
          url: new URL(localizedPath(locale, "/login"), window.location.origin)
            .href,
        });
        setNotice({ ok: true, text: t.passwordLinkSent });
      } catch {
        setNotice({ ok: false, text: t.sendEmailFailed });
      }
    });

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={sendLink}
        disabled={pending}
        className="btn-secondary text-sm"
      >
        {pending ? t.sending : t.changePassword}
      </button>
      <output className="text-sm text-pretty">
        {notice?.ok && notice.text}
      </output>
      {notice?.ok === false && (
        <p role="alert" className="text-sm text-alert">
          {notice.text}
        </p>
      )}
    </div>
  );
}
