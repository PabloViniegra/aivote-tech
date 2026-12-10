import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { SessionNav } from "@/components/session-nav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AIVote",
  description: "Create polls and watch results arrive live.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-20 focus:rounded-pill focus:bg-foreground focus:px-4 focus:py-2 focus:text-background"
        >
          Skip to content
        </a>
        <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur-sm">
          <div className="mx-auto flex h-14 w-full max-w-wide items-center justify-between gap-4 px-6">
            <Link href="/" aria-label="AIVote home">
              <Logo />
            </Link>
            <Suspense fallback={<div className="h-9" />}>
              <SessionNav />
            </Suspense>
          </div>
        </header>
        <main
          id="main"
          className="mx-auto w-full max-w-wide flex-1 px-6 py-10 sm:py-14"
        >
          {children}
        </main>
        <footer className="border-t border-border">
          <div className="mx-auto flex w-full max-w-wide flex-wrap items-center justify-between gap-2 px-6 py-6 text-sm text-muted">
            <Logo />
            <p>Live polls for developer events.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
