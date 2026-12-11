"use client";

import { useState, useTransition } from "react";
import { ButtonLabel } from "@/components/button-label";
import { useLocale } from "@/components/locale-provider";
import type { Notice } from "@/lib/firebase/auth-helpers";
import { messages } from "@/lib/i18n";

export function PasswordResetButton({ email }: { email: string }) {
  const locale = useLocale();
  const t = messages(locale);
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<Notice | null>(null);

  const sendLink = () =>
    startTransition(async () => {
      setNotice(null);
      // Loaded on click to keep the Firebase Auth SDK out of the profile page bundle.
      const { sendPasswordReset } = await import("@/lib/firebase/auth-helpers");
      setNotice(await sendPasswordReset(email, locale, t.passwordLinkSent));
    });

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={sendLink}
        disabled={pending}
        className="btn-secondary text-sm"
      >
        <ButtonLabel
          idle={t.changePassword}
          active={t.sending}
          pending={pending}
        />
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
