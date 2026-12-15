"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/locale-provider";
import { OptionIcon } from "@/components/option-icon";
import { formatNumber, messages } from "@/lib/i18n";
import type { Aggregate, PollOption, PollStatus } from "@/lib/types";

const MAX_HOURS = 48;
const HOUR_MS = 3_600_000;

function keyToMs(key: string) {
  return Date.UTC(
    +key.slice(0, 4),
    +key.slice(4, 6) - 1,
    +key.slice(6, 8),
    +key.slice(8, 10),
  );
}

function msToKey(ms: number) {
  return new Date(ms).toISOString().slice(0, 13).replace(/\D/g, "");
}

export function leadingOptions(options: PollOption[], data: Aggregate) {
  const top = Math.max(...options.map((o) => data.counts[o.id] ?? 0));

  return top > 0 ? options.filter((o) => data.counts[o.id] === top) : [];
}

export function Distribution({
  options,
  data,
  highlightId = null,
  fresh = false,
  size = "default",
}: {
  options: PollOption[];
  data: Aggregate | null;
  highlightId?: string | null;
  fresh?: boolean;
  size?: "default" | "preview" | "stage";
}) {
  const locale = useLocale();
  const t = messages(locale);

  const leaders = new Set(
    data ? leadingOptions(options, data).map((o) => o.id) : [],
  );

  const stage = size === "stage";
  const preview = size === "preview";
  const listGap = stage ? "gap-7" : preview ? "gap-2" : "gap-4";

  return (
    <ul aria-busy={!data || undefined} className={`flex flex-col ${listGap}`}>
      {options.map((o) => {
        const count = data?.counts[o.id] ?? 0;
        const pct = data?.total ? Math.round((count / data.total) * 100) : 0;
        const leading = leaders.has(o.id);
        const mine = o.id === highlightId;

        return (
          <li
            key={o.id}
            className={`flex flex-col ${preview ? "min-h-13.5 justify-center" : ""} ${stage ? "gap-3" : "gap-1.5"} ${mine && fresh ? "-mx-2 rounded-control px-2 py-1 -my-1 animate-flash" : ""}`}
          >
            <div
              className={`flex items-start justify-between gap-2 ${stage ? "text-[clamp(1.25rem,2.4vw,2.25rem)] leading-tight" : ""}`}
            >
              <span
                className={`inline-flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 ${leading ? "font-semibold" : ""}`}
              >
                {o.icon && (
                  <OptionIcon src={o.icon} size={stage ? "stage" : "default"} />
                )}
                <span className="min-w-0 wrap-break-word">{o.label}</span>
                {mine && (
                  <span className="shrink-0 whitespace-nowrap rounded-pill border border-signal px-2 py-0.5 align-middle text-xs font-normal text-signal">
                    {t.yourVote}
                  </span>
                )}
              </span>
              <span
                className={`flex shrink-0 gap-2 text-right font-mono tabular-nums ${stage ? "font-semibold" : "text-sm"}`}
              >
                <span className="min-w-[4ch]">{!data ? "–" : `${pct}%`}</span>
                <span
                  className={`min-w-[3ch] text-muted ${stage ? "font-normal" : ""}`}
                >
                  {!data ? "–" : formatNumber(locale, count)}
                  {data && (
                    <span className="sr-only">
                      {" "}
                      {count === 1 ? t.vote : t.votes}
                    </span>
                  )}
                </span>
              </span>
            </div>
            <div
              className={`overflow-hidden rounded-pill bg-track ${stage ? "h-4" : "h-2"}`}
            >
              <div
                className={`h-full translate-x-(--bar) rounded-pill transition-[translate] duration-500 ease-out starting:-translate-x-full motion-reduce:transition-none ${leading || mine ? "bg-signal" : "bg-signal/60"}`}
                style={{ "--bar": `${pct - 100}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function TotalAnnouncer({ total }: { total: number }) {
  const locale = useLocale();
  const t = messages(locale);
  const [announced, setAnnounced] = useState(total);
  const latest = useRef(total);
  const stale = total !== announced;

  useEffect(() => {
    latest.current = total;
  }, [total]);

  // Throttled rather than debounced, so a steady stream of votes still gets announced.
  useEffect(() => {
    if (!stale) return;

    const id = setTimeout(() => setAnnounced(latest.current), 5000);

    return () => clearTimeout(id);
  }, [stale]);

  return (
    <output aria-live="polite" className="sr-only">
      {formatNumber(locale, announced)} {announced === 1 ? t.vote : t.votes}
    </output>
  );
}

export function StatusBadge({
  status,
  total,
}: {
  status: PollStatus;
  total?: number;
}) {
  const locale = useLocale();
  const t = messages(locale);

  if (status === "open") {
    return (
      <span className="flex shrink-0 items-center gap-2 rounded-pill border border-border px-3 py-1 text-sm whitespace-nowrap">
        <span
          key={total}
          aria-hidden
          className="size-2 rounded-pill bg-signal motion-safe:animate-beat"
        />
        {t.live}
      </span>
    );
  }

  return (
    <span
      className={`rounded-pill border px-3 py-1 text-sm ${status === "draft" ? "border-dashed border-border text-muted" : "border-track bg-track"}`}
    >
      {status === "draft" ? t.draft : t.closed}
    </span>
  );
}

export function Timeline({ hourly }: { hourly: Aggregate["hourly"] }) {
  const locale = useLocale();
  const t = messages(locale);
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const hourFormat = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const keys = Object.keys(hourly).sort();

  if (!keys.length) {
    return <p className="text-sm text-muted">{t.noVotes}.</p>;
  }

  const end = Math.max(
    keyToMs(msToKey(Date.now())),
    keyToMs(keys[keys.length - 1]),
  );

  const start = Math.max(keyToMs(keys[0]), end - (MAX_HOURS - 1) * HOUR_MS);
  const buckets: { key: string; label: string; count: number }[] = [];

  for (let t = start; t <= end; t += HOUR_MS) {
    const key = msToKey(t);
    buckets.push({ key, label: hourFormat.format(t), count: hourly[key] ?? 0 });
  }

  const max = Math.max(...buckets.map((b) => b.count), 1);

  const active =
    buckets.find((b) => b.key === activeKey) ??
    buckets.findLast((b) => b.count === max) ??
    buckets[buckets.length - 1];

  return (
    <figure>
      <figcaption className="mb-3 font-mono text-xs text-muted">
        {t.votesPerHour} ({t.peak} {formatNumber(locale, max)})
        {start > keyToMs(keys[0]) ? `, ${t.last} ${MAX_HOURS} h` : ""}
      </figcaption>
      <p aria-hidden className="mb-2 font-mono text-sm tabular-nums">
        {active.label}: {formatNumber(locale, active.count)}{" "}
        {active.count === 1 ? t.vote : t.votes}
      </p>
      <div
        className="flex h-40 touch-pan-y items-end gap-0.5 border-b border-border"
        aria-hidden
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setActiveKey(null);
        }}
      >
        {buckets.map((b) => (
          <div
            key={b.key}
            onPointerEnter={() => setActiveKey(b.key)}
            onPointerDown={() => setActiveKey(b.key)}
            className="flex h-full flex-1 items-end"
          >
            <div
              className={`h-full w-full origin-bottom rounded-t-bar ${b.key === active.key ? "bg-signal-hover" : "bg-signal"}`}
              style={{ scale: `1 ${b.count / max}` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between font-mono text-xs text-muted">
        <span>{buckets[0].label}</span>
        <span>{buckets[buckets.length - 1].label}</span>
      </div>
      <details className="group mt-4 text-sm">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-bar text-muted transition-colors hover:text-foreground pointer-coarse:py-3 [&::-webkit-details-marker]:hidden">
          <svg
            viewBox="0 0 16 16"
            className="size-3.5 shrink-0 transition-transform duration-150 ease-out group-open:rotate-90 motion-reduce:transition-none"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 4 4 4-4 4" />
          </svg>
          {t.showTable}
        </summary>
        <div className="mt-3 max-h-72 overflow-y-auto rounded-control border border-border">
          <table className="w-full border-separate border-spacing-0 text-left">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="eyebrow sticky top-0 border-b border-border bg-surface px-4 py-2.5 font-normal"
                >
                  {t.hour}
                </th>
                <th
                  scope="col"
                  className="eyebrow sticky top-0 border-b border-border bg-surface px-4 py-2.5 text-right font-normal"
                >
                  {t.votesHeading}
                </th>
              </tr>
            </thead>
            <tbody
              className="[&_tr:not(:last-child)_td]:border-b [&_tr:not(:last-child)_td]:border-border"
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse") setActiveKey(null);
              }}
            >
              {buckets.map((b) =>
                b.count ? (
                  <tr
                    key={b.key}
                    onPointerEnter={() => setActiveKey(b.key)}
                    className={`transition-colors hover:bg-surface ${
                      b.key === activeKey ? "bg-surface" : ""
                    }`}
                  >
                    <td className="px-4 py-2.5 font-mono text-xs tabular-nums text-foreground sm:text-sm">
                      {b.label}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-sm font-medium tabular-nums text-foreground">
                      {formatNumber(locale, b.count)}
                    </td>
                  </tr>
                ) : null,
              )}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
