"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function NavLink({
  href,
  className,
  hideWhenCurrent = false,
  children,
}: {
  href: string;
  className: string;
  hideWhenCurrent?: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const current = pathname === href || pathname.startsWith(`${href}/`);

  if (current && hideWhenCurrent) return null;

  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={`${className} ${current ? "bg-track" : ""}`}
    >
      {children}
    </Link>
  );
}
