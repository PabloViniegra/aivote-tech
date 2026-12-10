import type { ReactNode } from "react";

const STEPS = [
  "Draft a single-choice question with up to 10 options.",
  "Publish it and share the link with your audience.",
  "Watch counts and hourly velocity update as votes land.",
];

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_minmax(0,var(--container-auth))] lg:gap-20">
      <aside className="hidden flex-col justify-between gap-10 border-r border-border pr-20 lg:flex">
        <div className="flex flex-col gap-4">
          <span className="eyebrow">Live polling for dev events</span>
          <p className="max-w-md text-3xl font-semibold tracking-tight text-balance">
            One question, one link, results the room can watch.
          </p>
        </div>
        <ol className="flex flex-col divide-y divide-border border-y border-border">
          {STEPS.map((step, i) => (
            <li key={step} className="flex gap-4 py-4 text-sm">
              <span className="font-mono text-muted tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </aside>
      <section className="mx-auto flex w-full max-w-auth flex-col gap-8">
        <div className="flex flex-col gap-2">
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="text-muted">{description}</p>
        </div>
        {children}
      </section>
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-4">
      <span className="sr-only">Loading form…</span>
      <div className="h-10 rounded-pill bg-track" />
      <div className="h-10 rounded-control bg-track" />
      <div className="h-10 rounded-control bg-track" />
    </div>
  );
}
