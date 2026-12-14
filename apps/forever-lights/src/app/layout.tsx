import Script from "next/script";
import type { Metadata, Viewport } from 'next';
import { Inter, Archivo } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { MobileActionBar } from '@/components/MobileActionBar';
import { SeasonalPopup } from '@/components/SeasonalPopup';
import { CartProvider } from '@/components/CartProvider';
import { AdsTracking } from '@/components/AdsTracking';
import { GOOGLE_ADS_ID } from '@/lib/gtm';
import { site, serviceAreas, testimonials } from '@/lib/site';

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });
const archivo = Archivo({ subsets: ['latin'], display: 'swap', variable: '--font-archivo', weight: ['500', '600', '700', '800'] });

const BASE = `https://${site.domain}`;

// viewport-fit=cover lets the mobile action bar read env(safe-area-inset-bottom)
// and sit above the iPhone home indicator.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  metadataBase: new URL(BASE),
  title: {
    default: `${site.name} | Permanent Roofline Lighting — London, Ontario`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: {
    siteName: site.name,
    locale: 'en_CA',
    type: 'website',
    images: [{ url: '/images/og-default.jpg', width: 1200, height: 630, alt: 'Forever Lights - Permanent Roofline Lighting' }],
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
};

const avgRating = (testimonials.reduce((sum, t) => sum + t.rating, 0) / testimonials.length).toFixed(1);

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${BASE}/#business`,
    name: site.name,
    description: site.description,
    url: BASE,
    telephone: site.phone,
    logo: `${BASE}/images/brand/logo-stacked.png`,
    image: `${BASE}/images/og-default.jpg`,
    address: { '@type': 'PostalAddress', addressLocality: 'London', addressRegion: 'ON', addressCountry: 'CA' },
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '17:00' },
    ],
    areaServed: serviceAreas.map(a => ({ '@type': 'City', name: `${a.city}, Ontario` })),
    priceRange: '$$',
    slogan: site.tagline,
    aggregateRating: { '@type': 'AggregateRating', ratingValue: avgRating, reviewCount: testimonials.length, bestRating: 5, worstRating: 1 },
    review: testimonials.map(t => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: t.name },
      reviewRating: { '@type': 'Rating', ratingValue: t.rating, bestRating: 5 },
      reviewBody: t.text,
    })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${BASE}/#website`,
    url: BASE,
    name: site.name,
    publisher: { '@id': `${BASE}/#business` },
    inLanguage: 'en-CA',
  },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" className={`${inter.variable} ${archivo.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] btn btn-dark btn-sm">Skip to content</a>
        <CartProvider>
          <Navbar />
          <main id="main">{children}</main>
          <Footer />
          <MobileActionBar />
          <SeasonalPopup />
        </CartProvider>
        <AdsTracking />
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`} strategy="afterInteractive" />
        <Script id="google-ads-tag" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GOOGLE_ADS_ID}',{allow_enhanced_conversions:true});`}
        </Script>
        {/* OpenAI Ads (ChatGPT ads) pixel, from Ads Manager. lead_created fires from pushConversion for quote and kit requests. */}
        <Script id="openai-ads-pixel" strategy="afterInteractive">
          {`!function(w,d,s,u){if(w.oaiq)return;var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;var j=d.createElement(s);j.async=1;j.src=u;var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(j,f);}(window,document,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");oaiq("init",{pixelId:"9GzN4kQG29YvbTVf4uJPWy",debug:true});`}
        </Script>
              <Script defer src="https://analytics.masterdecker.com/script.js" data-website-id="c70e8c5b-580b-48d7-a6be-e6fa895b1b80" strategy="afterInteractive" />
      </body>
    </html>
  );
}
