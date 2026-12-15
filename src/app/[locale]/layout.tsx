import type { Metadata, Viewport } from "next";
import { Martian_Mono, Mona_Sans } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { LanguageLink } from "@/components/language-link";
import { LocaleContext } from "@/components/locale-provider";
import { Logo } from "@/components/logo";
import { SessionNav } from "@/components/session-nav";
import { LANGUAGE_NAMES, LOCALES, localizedPath, messages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { getSessionUser } from "@/lib/session";
import { SITE_URL, sharedOpenGraph } from "@/lib/site";
import "../globals.css";

const monaSans = Mona_Sans({
  variable: "--font-mona-sans",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "optional",
});

const martianMono = Martian_Mono({
  variable: "--font-martian-mono",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "optional",
  preload: false,
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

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
            <div className="mx-auto grid min-h-14 w-full max-w-wide grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-2 px-6 py-2 max-[24rem]:grid-cols-1 sm:gap-x-4">
              <Link href={localizedPath(locale, "/")} aria-label={t.home}>
                <Logo compact />
              </Link>
              <div className="flex min-h-9 min-w-0 justify-end pointer-coarse:min-h-11 max-[24rem]:justify-start">
                <Suspense>
                  <SessionNav locale={locale} />
                </Suspense>
              </div>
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
              <Suspense
                fallback={
                  <span
                    className="invisible inline-flex items-center pointer-coarse:min-h-11"
                    aria-hidden
                  >
                    {LANGUAGE_NAMES[locale === "en" ? "es" : "en"]}
                  </span>
                }
              >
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
