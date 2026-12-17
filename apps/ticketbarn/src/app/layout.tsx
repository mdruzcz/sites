import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";
import { site, siteUrl, paymentMode } from "@/lib/site";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Shell } from "@/components/shell";

const display = Bricolage_Grotesque({ subsets: ["latin"], display: "swap", variable: "--font-bricolage" });
const body = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "Ticketbarn | Event Ticketing for $1 a Ticket", template: "%s | Ticketbarn" },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", locale: "en_CA", title: "Ticketbarn | Event Ticketing for $1 a Ticket", description: site.description, url: "/" },
  twitter: { card: "summary_large_image", title: "Ticketbarn | Event Ticketing for $1 a Ticket", description: site.description },
  alternates: { canonical: "/" },
};
export const viewport: Viewport = { themeColor: "#0b1324", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const test = paymentMode() === "test";
  return (
    <html lang="en-CA" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen flex flex-col">
        <Shell
          header={<Header />}
          footer={<Footer />}
          banner={test ? <div className="bg-night text-white text-center text-xs sm:text-sm py-1.5 px-3">Test mode: no real cards are charged and nothing here is live.</div> : null}
        >
          {children}
        </Shell>
      </body>
    </html>
  );
}
