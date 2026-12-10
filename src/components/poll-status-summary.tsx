import { type Locale, messages } from "@/lib/i18n";
import type { PollStatus } from "@/lib/types";

export function PollStatusSummary({
  locale,
  counts,
}: {
  locale: Locale;
  counts: ReadonlyMap<PollStatus, number>;
}) {
  const t = messages(locale);

  const items: { status: PollStatus; label: string }[] = [
    { status: "open", label: t.live },
    { status: "draft", label: t.drafts },
    { status: "closed", label: t.closedPolls },
  ];

  return (
    <dl className="grid grid-cols-3 divide-x divide-border rounded-control border border-border">
      {items.map(({ status, label }) => (
        <div key={status} className="flex flex-col gap-1 px-5 py-4">
          <dt className="eyebrow">{label}</dt>
          <dd className="text-2xl font-semibold tabular-nums">
            {counts.get(status) ?? 0}
          </dd>
        </div>
      ))}
    </dl>
  );
}
