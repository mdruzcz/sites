import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { GoogleTagManager } from "@next/third-parties/google";
import "./globals.css";
import { Footer, Header } from "@/components/chrome";
import { TalkButton } from "@/components/talk";
import { fontClass } from "@/lib/fonts";
import { JsonLd, organizationLd } from "@/lib/jsonld";
import { ogBase, twitterImages } from "@/lib/seo";
import { phoneDisplay, phoneHref, site, smsHref } from "@/lib/site";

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

export const viewport: Viewport = { themeColor: site.theme.page };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const t = site.theme;
  const vars = {
    "--page": t.page,
    "--page-2": t.page2,
    "--card": t.card,
    "--ink": t.ink,
    "--muted": t.muted,
    "--line": t.line,
    "--accent": t.accent,
    "--on-accent": t.onAccent,
    "--accent-2": t.accent2,
    "--link": t.link,
    "--dark": t.dark,
    "--on-dark": t.onDark,
    "--muted-on-dark": t.mutedOnDark,
    "--accent-on-dark": t.accentOnDark,
    "--radius": t.radius,
    "--radius-btn": t.radiusBtn,
  } as React.CSSProperties;

  return (
    <html lang="en-CA" data-layout={site.layout} className={fontClass} style={vars}>
      {site.gtmId && <GoogleTagManager gtmId={site.gtmId} />}
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:rounded focus:bg-white focus:px-4 focus:py-3 focus:font-bold focus:text-black">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <TalkButton phone={phoneDisplay} phoneHref={phoneHref} smsHref={smsHref} hours={site.hours} responseTime={site.responseTime} name={site.name} />
        <JsonLd data={organizationLd()} />
        {site.umamiWebsiteId && <Script src="https://analytics.masterdecker.com/script.js" data-website-id={site.umamiWebsiteId} strategy="afterInteractive" />}
      </body>
    </html>
  );
}
