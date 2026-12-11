"use client";

import Link from "next/link";
import { type ComponentProps, type ReactNode, useId, useState } from "react";
import { useLocale } from "@/components/locale-provider";
import { messages } from "@/lib/i18n";

type FieldProps = Omit<ComponentProps<"input">, "aria-describedby"> & {
  label: string;
  error?: string;
  hint?: ReactNode;
  describedBy?: string;
};

export function Field({
  label,
  error,
  hint,
  describedBy,
  type,
  ...input
}: FieldProps) {
  const locale = useLocale();
  const t = messages(locale);
  const id = useId();
  const errorId = `${id}-error`;
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isPassword && revealed ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            [error && errorId, describedBy].filter(Boolean).join(" ") ||
            undefined
          }
          className={`field ${isPassword ? "pr-16" : ""}`}
          {...input}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((r) => !r)}
            aria-label={revealed ? t.hidePassword : t.showPassword}
            className="absolute inset-y-1 right-1 rounded-control px-2 text-xs text-muted hover:text-foreground pointer-coarse:inset-y-0 pointer-coarse:right-0 pointer-coarse:px-3"
          >
            {revealed ? t.hide : t.show}
          </button>
        )}
      </div>
      {hint && <div className="text-xs">{hint}</div>}
      <div className="min-h-5">
        {error && (
          <p id={errorId} className="text-alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export function Divider() {
  const locale = useLocale();
  const t = messages(locale);

  return (
    <div className="flex items-center gap-3 text-xs text-muted">
      <span className="h-px flex-1 bg-border" />
      {t.orEmail}
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

export function SwitchLink({
  prompt,
  label,
  href,
}: {
  prompt: string;
  label: string;
  href: string;
}) {
  return (
    <p className="border-t border-border pt-6 text-sm text-muted">
      {prompt}{" "}
      <Link
        href={href}
        className="text-foreground underline underline-offset-4"
      >
        {label}
      </Link>
    </p>
  );
}

export function GoogleButton({
  label,
  disabled,
  onClick,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="btn-secondary gap-3"
    >
      <GoogleMark />
      {label}
    </button>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.77.43 3.45 1.18 4.94l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  );
}
