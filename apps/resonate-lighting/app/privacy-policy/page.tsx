import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${site.name} handles the information you send through our quote form and website.`,
  alternates: { canonical: `${site.url}/privacy-policy` },
  robots: { index: false, follow: true },
};

export default function PrivacyPage() {
  return (
    <section className="py-16 sm:py-24 bg-ink">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 prose-rl">
        <p className="eyebrow">Legal</p>
        <h1 className="h-display text-4xl text-white mb-8">Privacy Policy</h1>
        <p>Last updated: December 2026.</p>
        <h2>What we collect</h2>
        <p>When you submit the quote form we collect the details you enter: name, business or organization, phone, email, project city, type of space, package of interest and your message. The shorter &ldquo;Plan my show&rdquo; form collects your name, an email or phone number, what you want to light up and any optional details you add (size, music and show goals, timing). We also record the time of submission, the page you sent it from and, if you arrived from an ad or tagged link, the campaign tags in that link.</p>
        <h2>How we use it</h2>
        <p>We use this information only to respond to your enquiry and prepare a quote. Submissions are emailed to our service inbox and stored in a secure database so we can follow up. We do not sell or share your information with third parties for marketing.</p>
        <h2>Email updates</h2>
        <p>If you sign up for the show-season checklist, we store your email address together with a record of your consent (the wording you agreed to, and when). We only email you if you tick the consent box, which is never pre-ticked. You can withdraw consent at any time by emailing <a href={site.emailHref}>{site.email}</a>, and every email we send will include a way to unsubscribe.</p>
        <h2>Analytics and advertising</h2>
        <p>We use the Google Ads tag to measure whether our ads lead to enquiries. It may set cookies and send information about your visit (pages viewed and whether a form was sent) to Google. If you submit a form, your email or phone number may be shared with Google in hashed form to match the enquiry to an ad click. We may also use privacy-focused, cookie-free visit statistics to see which pages are useful. You can limit ad personalisation in your Google account settings or block these scripts in your browser.</p>
        <h2>Demo audio</h2>
        <p>The home-page demo can use your microphone if you press Start. The sound is analysed entirely in your browser to drive the simulation and is never recorded, stored or sent to us. The piano and drum sounds are synthesised in your browser.</p>
        <h2>Spam protection</h2>
        <p>Our forms are protected by Cloudflare Turnstile, which may process limited technical information about your browser to confirm you are not a bot.</p>
        <h2>Contact</h2>
        <p>Questions about your data? Email <a href={site.emailHref}>{site.email}</a> or call {site.phone}.</p>
      </div>
    </section>
  );
}
