import type { ReactNode } from "react";

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="mx-auto flex w-full max-w-auth flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="text-muted">{description}</p>
      </div>
      {children}
    </section>
  );
}

export function FormSkeleton({
  label,
  registration = false,
}: {
  label: string;
  registration?: boolean;
}) {
  const fields = registration
    ? ["name", "email", "password"]
    : ["email", "password"];

  return (
    <div aria-busy className="flex flex-col gap-6">
      <span className="sr-only">{label}</span>
      <div
        aria-hidden
        className="flex flex-col gap-6 motion-safe:animate-pulse"
      >
        <div className="h-10 rounded-pill bg-track pointer-coarse:h-11" />
        <div className="flex h-4 items-center">
          <span className="h-px w-full bg-border" />
        </div>
        <div className="flex flex-col gap-4">
          {fields.map((field) => (
            <div key={field} className="flex flex-col gap-1.5">
              <span className="h-5 w-24 rounded-bar bg-track" />
              <span className="h-10 rounded-control bg-track pointer-coarse:h-11" />
              {registration && field === "password" && (
                <span className="h-4 w-3/4 rounded-bar bg-track" />
              )}
              <span className="h-5" />
            </div>
          ))}
          {!registration && (
            <span className="h-5 w-32 self-end rounded-bar bg-track pointer-coarse:h-11" />
          )}
          <div className="mt-2 h-10 rounded-pill bg-track pointer-coarse:h-11" />
          {registration && <div className="h-8 w-5/6 rounded-bar bg-track" />}
        </div>
        <div className="border-t border-border pt-6">
          <div className="h-5 w-3/4 rounded-bar bg-track" />
        </div>
      </div>
    </div>
  );
}
