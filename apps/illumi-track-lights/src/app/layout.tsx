import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { UIProvider } from "@/components/ui-context";
import { MiniCartDrawer } from "@/components/mini-cart-drawer";
import { MobileActionBar } from "@/components/mobile-action-bar";
import { TradePopup } from "@/components/trade-popup";
import { INSTALL_CITIES } from "@/lib/installation";
import { BRAND, POSTAL_ADDRESS, SITE_URL } from "@/lib/utils";

const sans = Barlow({ subsets: ["latin"], variable: "--font-sans-loaded", display: "swap", weight: ["400", "500", "600", "700"] });
const display = Barlow_Condensed({ subsets: ["latin"], variable: "--font-display-loaded", display: "swap", weight: ["600", "700"] });


export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Illumi Track Lights | Permanent LED Track Lighting Supply for Contractors",
    template: "%s | Illumi Track Lights"
  },
  description: "Trade supply of permanent 12V LED track lighting for roofers, eavestrough and soffit crews, electricians and lighting installers. Run-length kits and parts, stocked in Woodstock, Ontario.",
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    url: SITE_URL,
    locale: "en_CA",
    images: [{ url: "/images/photos/install-eder.webp", alt: "Installer on a ladder mounting a lighting controller under a dark soffit lined with lit puck lights" }]
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: SITE_URL },
  robots: { index: true, follow: true, "max-image-preview": "large" }
};

export const viewport: Viewport = { themeColor: "#1b1f24", viewportFit: "cover" };

const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "OnlineStore"],
      "@id": `${SITE_URL}/#organization`,
      name: BRAND.name,
      url: SITE_URL,
      email: BRAND.email,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/images/logo.jpg` },
      description: "Trade supplier of permanent 12V LED track lighting kits and parts for contractors: roofers, eavestrough and soffit installers, electricians, landscape and holiday lighting companies. Stocked in Woodstock, Ontario and shipped across Canada.",
      slogan: "Permanent lighting stock for the trades.",
      address: POSTAL_ADDRESS,
      areaServed: { "@type": "Country", name: "Canada" },
      currenciesAccepted: "CAD",
      hasMerchantReturnPolicy: { "@type": "MerchantReturnPolicy", applicableCountry: "CA", returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow", merchantReturnDays: 30, returnMethod: "https://schema.org/ReturnByMail", returnFees: "https://schema.org/ReturnShippingFees" }
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: BRAND.name,
      url: SITE_URL,
      inLanguage: "en-CA",
      publisher: { "@id": `${SITE_URL}/#organization` },
      potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/shop?q={search_term_string}` }, "query-input": "required name=search_term_string" }
    },
    {
      "@type": ["LocalBusiness", "HomeAndConstructionBusiness"],
      "@id": `${SITE_URL}/#installer`,
      name: `${BRAND.name} Installation`,
      url: `${SITE_URL}/installation`,
      parentOrganization: { "@id": `${SITE_URL}/#organization` },
      address: POSTAL_ADDRESS,
      areaServed: INSTALL_CITIES.map((c) => ({ "@type": "City", name: `${c.city}, Ontario` })),
      priceRange: "$$"
    }
  ]
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" className={`${sans.variable} ${display.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }} />
        <UIProvider>
          <Header />
          <main className="min-h-[60vh]">{children}</main>
          <Footer />
          <MiniCartDrawer />
          <MobileActionBar />
          <TradePopup />
        </UIProvider>
        <Script defer src="https://analytics.masterdecker.com/script.js" data-website-id="edace73f-1d92-424c-a877-8c2c71212636" strategy="afterInteractive" />
      </body>
    </html>
  );
}
