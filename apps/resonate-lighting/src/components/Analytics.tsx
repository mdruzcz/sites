import Script from "next/script";
import { GOOGLE_ADS_ID, UMAMI_SRC, UMAMI_WEBSITE_ID } from "@/lib/analytics";
import { AttributionCapture } from "./AttributionCapture";

/** Google Ads tag on every page; Umami only once a website id exists. */
export function Analytics() {
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`} strategy="afterInteractive" />
      <Script id="gtag-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GOOGLE_ADS_ID}',{allow_enhanced_conversions:true});`}
      </Script>
      {UMAMI_WEBSITE_ID ? (
        <Script src={UMAMI_SRC} data-website-id={UMAMI_WEBSITE_ID} strategy="afterInteractive" />
      ) : null}
      <AttributionCapture />
    </>
  );
}
