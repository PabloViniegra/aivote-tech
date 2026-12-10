import type { Aggregate, PollOption } from "@/lib/types";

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
}: {
  options: PollOption[];
  data: Aggregate;
}) {
  return (
    <ul className="flex flex-col gap-3">
      {options.map((o) => {
        const count = data.counts[o.id] ?? 0;
        const pct = data.total ? Math.round((count / data.total) * 100) : 0;
        return (
          <li key={o.id}>
            <div className="flex justify-between gap-4 text-sm">
              <span>{o.label}</span>
              <span className="tabular-nums text-zinc-600 dark:text-zinc-400">
                {count} · {pct}%
              </span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div
                className="h-2 rounded-full bg-blue-600 transition-[width] duration-500 dark:bg-blue-400"
                style={{ width: `${pct}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function Timeline({ hourly }: { hourly: Aggregate["hourly"] }) {
  const keys = Object.keys(hourly).sort();
  if (!keys.length) {
    return (
      <p className="text-sm text-zinc-600 dark:text-zinc-400">No votes yet.</p>
    );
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
      <figcaption className="mb-2 text-sm text-zinc-600 dark:text-zinc-400">
        Votes per hour (peak {max})
        {keys.length && start > keyToMs(keys[0]) ? `, last ${MAX_HOURS} h` : ""}
      </figcaption>
      <div
        className="flex h-32 items-end gap-0.5 border-b border-zinc-300 dark:border-zinc-700"
        aria-hidden
      >
        {buckets.map((b) => (
          <div
            key={b.key}
            title={`${b.label}: ${b.count} vote${b.count === 1 ? "" : "s"}`}
            className="group flex h-full flex-1 items-end"
          >
            <div
              className="w-full rounded-t bg-blue-600 group-hover:bg-blue-800 dark:bg-blue-400 dark:group-hover:bg-blue-200"
              style={{ height: b.count ? `${(b.count / max) * 100}%` : 0 }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
        <span>{buckets[0].label}</span>
        <span>{buckets[buckets.length - 1].label}</span>
      </div>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer">Show as table</summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr>
              <th className="font-medium">Hour</th>
              <th className="font-medium">Votes</th>
            </tr>
          </thead>
          <tbody>
            {buckets
              .filter((b) => b.count)
              .map((b) => (
                <tr key={b.key}>
                  <td>{b.label}</td>
                  <td className="tabular-nums">{b.count}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
