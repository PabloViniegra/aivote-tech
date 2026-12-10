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

const hourFormat = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function Distribution({
  options,
  data,
  highlightId = null,
}: {
  options: PollOption[];
  data: Aggregate;
  highlightId?: string | null;
}) {
  const top = Math.max(...options.map((o) => data.counts[o.id] ?? 0));

  return (
    <ul className="flex flex-col gap-4">
      {options.map((o) => {
        const count = data.counts[o.id] ?? 0;
        const pct = data.total ? Math.round((count / data.total) * 100) : 0;
        const leading = count > 0 && count === top;
        const mine = o.id === highlightId;

        return (
          <li key={o.id} className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-4">
              <span className={leading ? "font-medium" : undefined}>
                {o.label}
                {mine && (
                  <span className="ml-2 rounded-pill border border-signal px-2 py-0.5 align-middle text-xs text-signal">
                    Your vote
                  </span>
                )}
              </span>
              <span className="shrink-0 font-mono text-sm tabular-nums">
                {pct}%<span className="ml-2 text-muted">{count}</span>
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-pill bg-track">
              <div
                className={`h-full rounded-pill transition-[width] duration-500 ease-telemetry ${leading || mine ? "bg-signal" : "bg-signal/60"}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function StatusBadge({ status }: { status: PollStatus }) {
  if (status === "open") {
    return (
      <span className="flex items-center gap-2 rounded-pill border border-border px-3 py-1 text-sm">
        <span
          aria-hidden
          className="size-2 rounded-pill bg-signal motion-safe:animate-pulse"
        />
        Live
      </span>
    );
  }

  return (
    <span
      className={`rounded-pill border px-3 py-1 text-sm ${status === "draft" ? "border-dashed border-border text-muted" : "border-border text-muted"}`}
    >
      {status === "draft" ? "Draft" : "Closed"}
    </span>
  );
}

export function Timeline({ hourly }: { hourly: Aggregate["hourly"] }) {
  const keys = Object.keys(hourly).sort();

  if (!keys.length) {
    return <p className="text-sm text-muted">No votes yet.</p>;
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

  return (
    <figure>
      <figcaption className="mb-3 font-mono text-xs text-muted">
        Votes per hour (peak {max})
        {keys.length && start > keyToMs(keys[0]) ? `, last ${MAX_HOURS} h` : ""}
      </figcaption>
      <div
        className="flex h-40 items-end gap-0.5 border-b border-border"
        aria-hidden
      >
        {buckets.map((b) => (
          <div
            key={b.key}
            title={`${b.label}: ${b.count} vote${b.count === 1 ? "" : "s"}`}
            className="group flex h-full flex-1 items-end"
          >
            <div
              className="w-full rounded-t-bar bg-signal group-hover:bg-signal-hover"
              style={{ height: b.count ? `${(b.count / max) * 100}%` : 0 }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between font-mono text-xs text-muted">
        <span>{buckets[0].label}</span>
        <span>{buckets[buckets.length - 1].label}</span>
      </div>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-muted hover:text-foreground">
          Show as table
        </summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr>
              <th className="font-medium">Hour</th>
              <th className="font-medium">Votes</th>
            </tr>
          </thead>
          <tbody>
            {buckets.flatMap((b) =>
              b.count
                ? [
                    <tr key={b.key}>
                      <td>{b.label}</td>
                      <td className="tabular-nums">{b.count}</td>
                    </tr>,
                  ]
                : [],
            )}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
