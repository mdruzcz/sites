import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Terms of Use",
  description: `Terms for using ${site.domain}: how design drawings, spec information, planning guidance and quotes published on this website should be read and relied on.`,
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use" path="/terms" updated="December 4, 2026">
      <p>By using {site.domain} you agree to these terms.</p>
      <h2>Information on this site</h2>
      <p>Drawings and photos on this site illustrate design families and past work. The spec package and written quote we send you are what define a product, its size, its ratings and its certification.</p>
      <h2>Quotes</h2>
      <p>A request is not an order and does not commit you to buy. Quotes are valid for the period stated on them. Scope, prices and schedules are confirmed in writing before any order is accepted.</p>
      <h2>Approvals</h2>
      <p>Attachments to poles need the pole owner&rsquo;s written approval. Guidance on this site about approvals, wind loading and electrical work is general information, not engineering or legal advice. Where an engineer&rsquo;s letter is required, it is provided by a licensed professional engineer for the specific poles and motifs involved.</p>
      <h2>Liability</h2>
      <p>This site is provided as is. To the extent the law allows, {site.name} is not liable for losses that come from relying on general information published here.</p>
      <h2>Contact</h2>
      <p>
        Questions about these terms can be sent through the <Link href="/contact">contact page</Link>.
      </p>
    </LegalPage>
  );
}
