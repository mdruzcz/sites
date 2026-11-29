import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { JsonLd } from "@/components/JsonLd";
import { Analytics } from "@/components/Analytics";
import { businessGraph } from "@/lib/seo";
import { site } from "@/lib/site";

// Both wired through CSS variables — naming a font literally in globals.css
// never matches next/font's generated family.
const inter = Inter({ subsets: ["latin"], variable: "--font-sans-loaded", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-display-loaded", display: "swap" });

const TITLE = "Commercial Christmas Decor & Installation | SW Ontario";
const DESCRIPTION =
  "Commercial Christmas decor for malls, retailers, offices, government buildings and towns in Southwestern Ontario. Designed, installed, serviced and stored.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: TITLE, template: `%s | ${site.name}` },
  description: DESCRIPTION,
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  publisher: site.name,
  category: "Commercial holiday lighting & decor",
  formatDetection: { telephone: true, email: true, address: true },
  alternates: { canonical: site.url },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/favicon.ico", sizes: "any" }],
    apple: [{ url: "/icon.svg" }]
  },
  openGraph: {
    type: "website",
    locale: "en_CA",
    siteName: site.name,
    url: site.url,
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "Large decorated commercial Christmas tree lit at night in a shopping plaza, by Commercial Holiday Decor"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og.jpg"]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 }
  }
};

export const viewport: Viewport = {
  themeColor: "#0d1511",
  colorScheme: "light"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" className={`${inter.variable} ${manrope.variable}`}>
      <body>
        <JsonLd data={businessGraph()} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[var(--color-green)] focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
