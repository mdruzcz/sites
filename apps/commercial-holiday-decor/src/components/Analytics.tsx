import Script from "next/script";
import { GoogleTagManager } from "@next/third-parties/google";

/** Umami website id for commercialholidaydecor.ca (analytics.masterdecker.com). */
const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID ?? "47a763d1-154b-495e-88fd-cbd0c0d25e78";
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

/**
 * Site analytics. Umami always loads; Google Tag Manager only loads once a
 * container id is set in the environment, so ad conversion tracking can be
 * switched on without a code change.
 */
export function Analytics() {
  return (
    <>
      <Script
        src="https://analytics.masterdecker.com/script.js"
        data-website-id={UMAMI_ID}
        strategy="afterInteractive"
      />
      {GTM_ID && <GoogleTagManager gtmId={GTM_ID} />}
    </>
  );
}
