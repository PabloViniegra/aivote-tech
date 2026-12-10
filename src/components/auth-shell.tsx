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

export function FormSkeleton({ label }: { label: string }) {
  return (
    <div aria-busy className="flex flex-col gap-4">
      <span className="sr-only">{label}</span>
      <div className="h-10 rounded-pill bg-track motion-safe:animate-pulse" />
      <div className="h-10 rounded-control bg-track motion-safe:animate-pulse" />
      <div className="h-10 rounded-control bg-track motion-safe:animate-pulse" />
    </div>
  );
}
