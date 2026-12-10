import type { ReactNode } from "react";
import { type Locale, messages } from "@/lib/i18n";

export function AuthShell({
  locale,
  eyebrow,
  title,
  description,
  children,
}: {
  locale: Locale;
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  const t = messages(locale);
  const steps = [t.authDraftStep, t.authShareStep, t.authWatchStep];

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_minmax(0,var(--container-auth))] lg:gap-20">
      <aside className="hidden flex-col justify-between gap-10 border-r border-border pr-20 lg:flex">
        <div className="flex flex-col gap-4">
          <span className="eyebrow">{t.authTagline}</span>
          <p className="max-w-md text-3xl font-semibold tracking-tight text-balance">
            {t.authPitch}
          </p>
        </div>
        <ol className="flex flex-col divide-y divide-border border-y border-border">
          {steps.map((step, i) => (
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

export function FormSkeleton({ label }: { label: string }) {
  return (
    <div aria-busy className="flex flex-col gap-4">
      <span className="sr-only">{label}</span>
      <div className="h-10 rounded-pill bg-track" />
      <div className="h-10 rounded-control bg-track" />
      <div className="h-10 rounded-control bg-track" />
    </div>
  );
}
