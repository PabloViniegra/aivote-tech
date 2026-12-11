import type { Metadata } from "next";
import { Martian_Mono, Mona_Sans } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { LanguageLink } from "@/components/language-link";
import { LocaleContext } from "@/components/locale-provider";
import { Logo } from "@/components/logo";
import { SessionNav } from "@/components/session-nav";
import { LOCALES, localizedPath, messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { getSessionUser } from "@/lib/session";
import { SITE_URL, sharedOpenGraph } from "@/lib/site";
import "../globals.css";

const monaSans = Mona_Sans({
  variable: "--font-mona-sans",
  subsets: ["latin"],
  axes: ["wdth"],
});

const martianMono = Martian_Mono({
  variable: "--font-martian-mono",
  subsets: ["latin"],
  axes: ["wdth"],
  preload: false,
});

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: "AIVote", template: "%s · AIVote" },
    description: messages(locale).siteDescription,
    openGraph: {
      ...sharedOpenGraph(locale),
      type: "website",
    },
    twitter: { card: "summary" },
  };
}

export default async function RootLayout({
  children,
}: LayoutProps<"/[locale]">) {
  const locale = await getLocale();
  const t = messages(locale);

  return (
    <html
      lang={locale}
      className={`${monaSans.variable} ${martianMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <LocaleContext value={locale}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-20 focus:rounded-pill focus:bg-foreground focus:px-4 focus:py-2 focus:text-background"
          >
            {t.skip}
          </a>
          <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur-sm">
            <div className="mx-auto flex min-h-14 w-full max-w-wide flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 sm:px-6">
              <Link href={localizedPath(locale, "/")} aria-label={t.home}>
                <Logo />
              </Link>
              <Suspense fallback={<div className="h-9 pointer-coarse:h-11" />}>
                <SessionNav locale={locale} />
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
              <p className="text-pretty">{t.tagline}</p>
              <Suspense>
                <FooterLanguageLink />
              </Suspense>
            </div>
          </footer>
        </LocaleContext>
      </body>
    </html>
  );
}

async function FooterLanguageLink() {
  const user = await getSessionUser();

  return <LanguageLink signedIn={user !== null} />;
}
