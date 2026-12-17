import Link from "next/link";
import { LegalPage, LegalContact } from "@/components/content-legal";
import { pageMeta } from "@/lib/content/meta";

export const revalidate = 3600;
export const metadata = pageMeta(
  "Accessibility Statement",
  "Ticketbarn's commitment to accessible ticket buying: what we do to follow WCAG 2.1 AA, how to report a barrier, and how to ask for help booking tickets.",
  "/accessibility",
);

export default function AccessibilityPage() {
  return (
    <LegalPage
      title="Accessibility"
      path="/accessibility"
      summary={[
        "We want everyone to be able to buy a ticket and get through the gate without help.",
        "We build to the WCAG 2.1 Level AA guidelines and keep working on it. We do not claim to be perfect.",
        "If something gets in your way, tell us and we will help you book another way and fix the problem.",
        "Questions about access at the venue itself go to the event organizer.",
      ]}
    >
      <h2>Our commitment</h2>
      <p>
        Ticketbarn is built for community events, and a community includes people who use screen readers, keyboards, voice control, magnification and other assistive tools. Our target is the Web Content Accessibility Guidelines (WCAG) 2.1 at Level AA, and we keep Ontario&apos;s accessibility law (the AODA) in mind as we build.
      </p>
      <p>
        This is a statement of what we aim for and what we do. It is not a certificate, and Ticketbarn has not been independently audited.
      </p>

      <h2>What we do</h2>
      <ul>
        <li><strong>Keyboard use.</strong> Choosing a date, a time and tickets, checking out and finding your tickets are built to work with a keyboard, with a visible focus outline.</li>
        <li><strong>Clear structure.</strong> Pages use real headings, landmarks, lists, labelled form fields and buttons, so assistive tools can describe them.</li>
        <li><strong>Contrast and size.</strong> Text and controls are designed for AA contrast, and the layout adapts when text is enlarged or the page is zoomed.</li>
        <li><strong>Touch targets.</strong> Buttons, links and form controls are designed to be at least 44 by 44 pixels.</li>
        <li><strong>Text alternatives.</strong> Photos have descriptions, and decorative art is hidden from screen readers. Each ticket shows its code as text as well as a QR code.</li>
        <li><strong>Plain language.</strong> Prices, fees and policies are written in plain words, with the full total shown before you pay.</li>
        <li><strong>Errors you can fix.</strong> Form errors are announced and explain what to change.</li>
      </ul>

      <h2>Known limits</h2>
      <ul>
        <li>The checkout holds your tickets for 10 minutes. If you need more time, contact us or the organizer and we will help you book.</li>
        <li>Event descriptions, photos and their descriptions are written by organizers, so their quality varies.</li>
        <li>Camera scanning at the gate is used by event staff. Staff can also check a guest in by typing the ticket code or searching by name.</li>
      </ul>

      <h2>Access at the event</h2>
      <p>
        Each organizer is responsible for the venue and for access at its event. Many organizers describe terrain, parking, washrooms and other access details in the &quot;Good to know&quot; section of the event page. If you need to know more, or need an accommodation at the event, contact the organizer using the details on the event page.
      </p>

      <h2>Report a barrier or ask for help</h2>
      <p>
        If any part of Ticketbarn is hard to use, or you would like help buying, changing or finding tickets, please tell us. Let us know the page you were on and what you were trying to do.
      </p>
      <LegalContact />
      <p>
        You can also read our <Link href="/help">help centre</Link>.
      </p>
    </LegalPage>
  );
}
