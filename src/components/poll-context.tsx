import { io } from "next/cache";
import Link from "next/link";
import { localizeFeaturedPoll } from "@/lib/featured-localized";
import { type Locale, localizedPath, messages } from "@/lib/i18n";
import { readPoll } from "@/lib/polls";

export async function PollContext({
  next,
  locale,
}: {
  next: string | undefined;
  locale: Locale;
}) {
  const match = next && /^\/p\/([^/?#]+)(?:\?([^#]*))?/.exec(next);

  if (!match) return null;

  await io();
  // Crafted ids can make Firestore throw; context is optional, so it must never take down the auth form.
  const stored = await readPoll(match[1]).catch(() => null);

  if (stored?.status !== "open") return null;
  const t = messages(locale);
  const poll = localizeFeaturedPoll(stored, locale);
  const choiceId = new URLSearchParams(match[2]).get("choice");
  const pick = poll.options.find((o) => o.id === choiceId);

  return (
    <div className="flex flex-col gap-1.5 rounded-control border border-border bg-surface px-4 py-3">
      <span className="eyebrow">{t.votingOn}</span>
      <p className="font-medium text-pretty">{poll.question}</p>
      {pick && (
        <p className="text-sm text-muted">
          {t.yourPick}: “{pick.label}” ·{" "}
          <Link
            href={localizedPath(
              locale,
              `/p/${poll.id}?choice=${encodeURIComponent(pick.id)}`,
            )}
            className="text-foreground underline underline-offset-2 hover:no-underline"
          >
            {t.changePick}
          </Link>
        </p>
      )}
    </div>
  );
}
