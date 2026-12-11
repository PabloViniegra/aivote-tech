"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { publishPoll } from "@/app/actions/polls";
import { ButtonLabel } from "@/components/button-label";
import { useLocale } from "@/components/locale-provider";
import { messages } from "@/lib/i18n";

export function PublishButton({
  pollId,
  describedBy,
}: {
  pollId: string;
  describedBy?: string;
}) {
  const locale = useLocale();
  const t = messages(locale);
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <>
      {error && (
        <p role="alert" className="text-xs text-alert">
          {error}
        </p>
      )}
      <button
        type="button"
        disabled={pending}
        aria-describedby={describedBy}
        onClick={() =>
          startTransition(async () => {
            const result = await publishPoll(pollId, locale);

            setError(result?.ok ? null : (result?.message ?? null));

            if (result?.ok) router.refresh();
          })
        }
        className="btn-secondary text-sm"
      >
        <ButtonLabel idle={t.publish} active={t.publishing} pending={pending} />
      </button>
    </>
  );
}
