import type { Metadata, Viewport } from "next";
import { Gelasio, Inter_Tight, Montserrat } from "next/font/google";
import Script from "next/script";
import { GoogleTagManager } from "@next/third-parties/google";
import "./globals.css";
import { Footer, Header } from "@/components/chrome";
import { JsonLd, organizationLd } from "@/lib/jsonld";
import { ogBase, twitterImages } from "@/lib/seo";
import { phoneHref, site } from "@/lib/site";

const interTight = Inter_Tight({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--font-inter-tight" });
const gelasio = Gelasio({ subsets: ["latin"], weight: ["400"], style: ["normal", "italic"], display: "swap", variable: "--font-gelasio" });
const montserrat = Montserrat({ subsets: ["latin"], weight: ["500", "600", "700"], display: "swap", variable: "--font-montserrat" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.homeTitle, template: `%s | ${site.name}` },
  description: site.metaDescription,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: { ...ogBase, url: site.url, title: site.homeTitle, description: site.metaDescription },
  twitter: { card: "summary_large_image", title: site.homeTitle, description: site.metaDescription, images: twitterImages },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: site.theme.page2 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const t = site.theme;
  const vars = {
    "--page": t.page,
    "--page-2": t.page2,
    "--card": t.card,
    "--ink": t.ink,
    "--muted": t.muted,
    "--line": t.line,
    "--gold": t.gold,
    "--gold-ink": t.goldInk,
    "--link": t.link,
    "--dark": t.dark,
    "--on-dark": t.onDark,
    "--gold-on-dark": t.goldOnDark,
  } as React.CSSProperties;

  return (
    <html lang="en-CA" className={`${interTight.variable} ${gelasio.variable} ${montserrat.variable}`} style={vars}>
      {site.gtmId && <GoogleTagManager gtmId={site.gtmId} />}
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:bg-white focus:px-4 focus:py-3 focus:font-bold">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        {site.phone && phoneHref && (
          <a
            href={phoneHref}
            aria-label={`Call ${site.name} at ${site.phone}`}
            className="fixed bottom-4 right-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-[var(--gold)] text-black shadow-[0_12px_30px_-10px_rgba(0,0,0,0.6)] lg:hidden"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.58 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.58 3.6a1 1 0 0 1-.25 1L6.6 10.8Z" />
            </svg>
          </a>
        )}
        <JsonLd data={organizationLd()} />
        {site.umamiWebsiteId && <Script src="https://analytics.masterdecker.com/script.js" data-website-id={site.umamiWebsiteId} strategy="afterInteractive" />}
      </body>
    </html>
  );
}
