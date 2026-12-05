import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal-page";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMeta({
    title: "Privacy Policy",
    description: `How ${site.name} collects, uses and protects the information you send through our request form and website, and how to ask us to correct or delete it.`,
    path: "/privacy",
  }),
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" path="/privacy" updated="December 4, 2026">
      <p>
        {site.name} ({site.domain}) respects your privacy. This page explains what we collect and why.
      </p>
      <h2>What we collect</h2>
      <p>When you send a request we collect the details you enter: your name, role, organization, email, phone number, town and the information you give us about your project.</p>
      <p>We also collect basic, anonymous usage statistics such as pages viewed and the type of device used. These do not identify you personally.</p>
      <h2>How we use it</h2>
      <ul>
        <li>To prepare design options, spec packages and quotes.</li>
        <li>To answer your questions and plan installation if you go ahead.</li>
        <li>To understand which pages are useful so we can improve the site.</li>
      </ul>
      <p>We do not sell your information. We share it only with the service providers needed to run this site and deliver your project, such as our email provider and hosting provider, and with a pole owner or engineer when you ask us to prepare an approval on your behalf.</p>
      <h2>Spam protection</h2>
      <p>Our forms use Cloudflare Turnstile to block automated submissions. Turnstile may process technical information about your browser to tell people from bots.</p>
      <h2>Keeping and deleting your information</h2>
      <p>
        We keep requests for as long as needed to serve you and to meet legal and accounting requirements. You can ask us to correct or delete your information at any time through the <Link href="/contact">contact page</Link>.
      </p>
      <h2>Changes</h2>
      <p>If this policy changes we will post the new version here with a new date.</p>
    </LegalPage>
  );
}
