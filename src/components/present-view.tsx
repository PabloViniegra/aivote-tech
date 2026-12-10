"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useLocale } from "@/components/locale-provider";
import { QrCode } from "@/components/qr-code";
import { Distribution, StatusBadge } from "@/components/results";
import { LETTERS } from "@/components/vote-poll";
import { localizedPath, messages } from "@/lib/i18n";
import type { PollOption } from "@/lib/types";
import { useAggregate } from "@/lib/use-aggregate";

export function PresentView({
  pollId,
  question,
  options,
  shareUrl,
}: {
  pollId: string;
  question: string;
  options: PollOption[];
  shareUrl: string;
}) {
  const locale = useLocale();
  const t = messages(locale);
  const router = useRouter();
  const agg = useAggregate(pollId);
  const back = localizedPath(locale, `/dashboard/${pollId}`);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.push(back);
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [router, back]);

  const data = agg.kind === "ready" ? agg.data : null;
  const status = data?.status ?? "draft";
  const closed = status === "closed";

  return (
    <div className="fixed inset-0 z-30 flex flex-col overflow-y-auto bg-background">
      <div className="flex items-center justify-between gap-4 border-b border-border px-[4vw] py-4">
        <div className="flex items-center gap-4">
          <StatusBadge status={status} />
          {data && (
            <p className="font-mono text-lg tabular-nums">
              {data.total} {data.total === 1 ? t.vote : t.votes}
            </p>
          )}
        </div>
        <Link href={back} className="btn-secondary text-sm">
          {t.exitPresent}
        </Link>
      </div>

      <div className="grid flex-1 items-center gap-12 px-[4vw] py-[5vh] lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex flex-col gap-[5vh]">
          {closed && <span className="eyebrow">{t.finalResults}</span>}
          <h1 className="text-[clamp(2rem,4.4vw,4.5rem)] leading-[1.05] font-semibold tracking-tight text-balance">
            {question}
          </h1>
          {data ? (
            <Distribution options={options} data={data} size="stage" />
          ) : (
            <ol className="flex flex-col gap-3 text-[clamp(1.25rem,2.4vw,2.25rem)]">
              {options.map((o, i) => (
                <li key={o.id} className="flex items-center gap-5">
                  <span
                    aria-hidden
                    className="grid size-[1.6em] shrink-0 place-items-center rounded-control border border-border font-mono text-[0.6em] text-muted"
                  >
                    {LETTERS[i]}
                  </span>
                  {o.label}
                </li>
              ))}
            </ol>
          )}
          {agg.kind === "missing" && (
            <p className="text-lg text-muted">{t.waitingToOpen}</p>
          )}
          {agg.kind === "error" && (
            <p role="alert" className="text-lg text-alert">
              {t.liveError}
            </p>
          )}
        </div>

        {!closed && (
          <aside className="flex flex-col items-center gap-4 text-center">
            <QrCode
              value={shareUrl}
              label={`${t.scanToVote}: ${shareUrl}`}
              className="size-[min(36vh,22rem)]"
            />
            <p className="text-xl font-semibold">{t.scanToVote}</p>
            <p className="text-muted">
              {t.orVisit}{" "}
              <span className="font-mono text-foreground">
                {shareUrl.replace(/^https?:\/\//, "")}
              </span>
            </p>
          </aside>
        )}
      </div>
    </div>
  );
}
