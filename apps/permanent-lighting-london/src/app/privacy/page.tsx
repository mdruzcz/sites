import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { breadcrumbLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";
import { phoneDisplay, site } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Privacy Policy",
  description: `How ${site.name} collects, uses and protects the personal information you send through ${site.domain}, and how to ask for it to be corrected or deleted.`,
  path: "/privacy",
});

const reach = `call ${phoneDisplay ?? "us"} or use the form on the contact page`;

export default function PrivacyPage() {
  return (
    <>
      <LegalPage
        title="Privacy Policy"
        path="/privacy"
        updated="December 11, 2026"
        intro={`What ${site.name} collects through ${site.domain}, why, and what you can ask us to do with it.`}
        sections={[
          {
            heading: "What we collect",
            body: ["We collect only what you choose to send us through a quote or contact form:"],
            bullets: ["Your name, email address and phone number", "The address or town of the property you want quoted", "The type of property, what you are interested in and any notes you add"],
          },
          {
            heading: "Why we collect it",
            body: [
              "We use this information to reply to you, measure and price your project, book and carry out the installation, and look after your warranty afterward. We do not sell or rent personal information, and we do not use it for advertising by anyone else.",
            ],
          },
          {
            heading: "Who handles it for us",
            body: ["A small number of service providers process information on our behalf so the site and our quoting can work:"],
            bullets: [
              "**Website hosting** by Vercel",
              "**Form storage** in a Supabase database hosted in Canada",
              "**Email delivery** of form notifications by Resend",
              "**Spam protection** by Cloudflare Turnstile, which checks that a form was sent by a person",
              `**${site.system.brand}**, the maker of the lighting system, receives the details needed to register your warranty once a system is installed`,
            ],
          },
          {
            heading: "Cookies and analytics",
            body: [
              "We measure visits with a self-hosted analytics tool that does not use cookies and does not identify individual visitors. If we run advertising in future, measurement tags from Google may set cookies; this page will be updated before that happens.",
            ],
          },
          {
            heading: "How long we keep it",
            body: [
              "Quote requests that do not become projects are kept for up to two years so we can pick up a conversation where it left off. Customer records are kept for the length of the warranty and for as long as tax and business law requires.",
            ],
          },
          {
            heading: "Your choices",
            body: [
              `You can ask to see the personal information we hold about you, have it corrected, or have it deleted where the law allows. To do so, ${reach}. We answer privacy requests within 30 days.`,
              "This policy follows Canada's Personal Information Protection and Electronic Documents Act (PIPEDA). If you are not satisfied with our answer you may contact the Office of the Privacy Commissioner of Canada.",
            ],
          },
          {
            heading: "Changes",
            body: ["If this policy changes, the new version will be posted on this page with a new date at the top."],
          },
        ]}
      />
      <JsonLd data={breadcrumbLd([{ name: "Privacy Policy", path: "/privacy" }])} />
    </>
  );
}
