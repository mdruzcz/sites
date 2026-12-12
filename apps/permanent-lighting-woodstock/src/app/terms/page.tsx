import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { breadcrumbLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Terms of Service",
  description: `Terms for using ${site.domain}: how to read the prices and estimates shown, what our quotes cover, and the law that applies to ${site.name}.`,
  path: "/terms",
});

export default function TermsPage() {
  return (
    <>
      <LegalPage
        title="Terms of Service"
        path="/terms"
        updated="December 11, 2026"
        intro={`The terms that apply when you use ${site.domain}.`}
        sections={[
          {
            heading: "About this website",
            body: [
              `${site.domain} is operated by ${site.name}, the ${site.system.brand} Certified Contractor and installer for ${site.cityLong}. By using the site you agree to these terms.`,
            ],
          },
          {
            heading: "Prices and estimates on this site",
            body: [
              "Prices shown on this site are typical installed prices before tax. They are there to help you budget and are not an offer. The price for your property is the one in the written quote we give you after measuring.",
              "Written quotes are valid for 30 days unless the quote says otherwise.",
            ],
          },
          {
            heading: "Installation agreements",
            body: [
              "Installation work is covered by the written agreement and warranty you receive with your quote and invoice. Where that agreement and this website differ, the agreement governs.",
            ],
          },
          {
            heading: "Photos and content",
            body: [
              `The text, photos and design of this site belong to ${site.name} or are used with permission. ${site.system.brand} and ${site.system.app} are names of the lighting system and its app and belong to their owners. Please ask before reusing anything from this site.`,
            ],
          },
          {
            heading: "Accuracy",
            body: [
              "We work to keep this site accurate and current, but product details, prices and availability can change. Information here is general and does not replace the advice we give after seeing your property.",
            ],
          },
          {
            heading: "Liability",
            body: [
              "To the extent the law allows, we are not liable for loss arising from use of this website itself. Nothing here limits the rights you have under Ontario's consumer protection law or under your installation agreement and warranty.",
            ],
          },
          {
            heading: "Governing law",
            body: ["These terms are governed by the laws of Ontario and the laws of Canada that apply there."],
          },
        ]}
      />
      <JsonLd data={breadcrumbLd([{ name: "Terms of Service", path: "/terms" }])} />
    </>
  );
}
