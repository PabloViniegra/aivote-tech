import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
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
        <header className="mx-auto flex w-full max-w-page items-center justify-between px-6 py-4">
          <Link href="/" className="font-semibold">
            AIVote
          </Link>
          <Suspense>
            <SessionNav />
          </Suspense>
        </header>
        <main className="mx-auto w-full max-w-page flex-1 px-6 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
