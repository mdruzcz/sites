import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { breadcrumbLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";
import { phoneDisplay, site } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Return & Cancellation Policy",
  description: `How cancellations, deposits, returns and fixes work for permanent lighting installed by ${site.name} in ${site.cityLong}.`,
  path: "/returns",
});

/*
 * REVIEW: drafted as sensible defaults on 2026-12-11. The deposit and cancellation terms below
 * are business decisions and should be confirmed by the owner before the domain goes live.
 */
export default function ReturnsPage() {
  return (
    <>
      <LegalPage
        title="Return & Cancellation Policy"
        path="/returns"
        updated="December 11, 2026"
        intro="Permanent lighting is cut and fitted to one building, so it is not returned the way a boxed product is. This page explains what you can cancel, when, and how problems are put right."
        sections={[
          {
            heading: "Quotes cost nothing",
            body: ["A quote is free and carries no obligation. You can decline it, or simply not reply, at no cost."],
          },
          {
            heading: "Cancelling before installation",
            body: [
              "You may cancel a booked installation at any time before installation day. Any deposit is refunded, less the cost of materials already ordered, cut or colour-matched specifically for your property. We will tell you what that amount is before you decide.",
              "Ontario's consumer protection law also gives you a cooling-off period on agreements signed in your home. During that period you may cancel for any reason and receive a full refund.",
            ],
          },
          {
            heading: "Rescheduling",
            body: ["Weather, illness and life happen. Installation dates can be moved at no charge with as much notice as you can give us, and we will do the same for you if high wind, ice or heavy rain makes roof work unsafe."],
          },
          {
            heading: "After installation",
            body: [
              "Once a system is installed it has been cut, drilled and fitted to your building and cannot be returned for a refund. If something is not right, we fix it:",
            ],
            bullets: [
              "**Workmanship** is covered for 1 year. A loose section, an unsealed connection or wiring that was not secured is corrected at no charge.",
              "**Parts** are covered for 5 years against defects. Defective LEDs, track, controllers and power supplies are replaced at no charge.",
              "**Anything you are unhappy with on the day**, such as a section of track you would like moved, should be raised at the walkthrough so we can deal with it before we leave.",
            ],
          },
          {
            heading: "Add-ons and extensions",
            body: ["Sections added to an existing system later are treated the same way: free to cancel before the work is done, covered by warranty once fitted."],
          },
          {
            heading: "DIY kits",
            body: [`We install; we do not sell kits from this website. Do-it-yourself kits are sold by ${site.system.brand} at foreverlights.ca and are covered by the return policy published there.`],
          },
          {
            heading: "How to cancel or raise a problem",
            body: [`Call ${phoneDisplay ?? "us"} or use the form on the contact page and tell us your name, the property address and what you need. We reply within ${site.responseTime}.`],
          },
        ]}
      />
      <JsonLd data={breadcrumbLd([{ name: "Return & Cancellation Policy", path: "/returns" }])} />
    </>
  );
}
