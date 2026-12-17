import Link from "next/link";
import { LegalPage, LegalContact } from "@/components/content-legal";
import { LEGAL, operatorName } from "@/lib/content/legal";
import { pageMeta } from "@/lib/content/meta";

export const revalidate = 3600;
export const metadata = pageMeta(
  "Privacy Policy",
  "How Ticketbarn collects, uses and shares personal information when you buy or sell event tickets in Canada, and how to see, correct or delete your data.",
  "/privacy",
);

export default function PrivacyPage() {
  const us = operatorName();
  return (
    <LegalPage
      title="Privacy policy"
      path="/privacy"
      summary={[
        "We collect what is needed to sell you a ticket and get you through the gate: your name, email, an optional phone number and your order.",
        "The organizer of the event you book receives your details so they can run the event. They may only send you their news if you ticked the box.",
        "Ticketbarn does not send marketing email to ticket buyers and does not sell personal information.",
        "We never see or store your full card number. Stripe, our payment processor, handles it.",
        "You can ask to see, correct or delete your information at any time.",
      ]}
    >
      <h2>Who we are</h2>
      <p>
        Ticketbarn is an online ticketing service operated by {us} in {LEGAL.province}, Canada. Event organizers use Ticketbarn to sell tickets, and ticket buyers use it to book and receive them. In this policy, &quot;we&quot; and &quot;us&quot; mean {us}.
      </p>
      <p>
        This policy is written with Canada&apos;s federal privacy law for the private sector (PIPEDA) and Canada&apos;s anti-spam law (CASL) in mind. It covers ticketbarn.ca and the tickets, emails and tools that are part of the service.
      </p>

      <h2>Two roles: Ticketbarn and the organizer</h2>
      <p>
        When you buy a ticket, two parties handle your information. Ticketbarn processes the order and delivers the ticket. The event organizer, named on the event page, receives your details so they can run the event and look after you as their guest. The organizer is responsible for how it uses the information it receives, including any email it sends you. If you have a question about an organizer&apos;s own use of your information, contact that organizer.
      </p>

      <h2>What we collect from ticket buyers</h2>
      <ul>
        <li><strong>Contact details:</strong> your name and email address, and a mobile number if you choose to give one.</li>
        <li><strong>Order details:</strong> the event, date and time, the tickets and add-ons you chose, any promo code, the amounts charged, and whether a ticket has been scanned, moved, sent to someone else or refunded.</li>
        <li><strong>Answers to the organizer&apos;s questions:</strong> some organizers ask extra questions at checkout, or ask you to accept a waiver. We record your answers and pass them to that organizer.</li>
        <li><strong>Your marketing choice:</strong> whether you ticked the box to hear about future events from that organizer.</li>
        <li><strong>Technical details:</strong> your IP address and basic request information, used to prevent fraud, limit abuse and keep the service running.</li>
        <li><strong>Messages:</strong> what you send us through the contact form or by email.</li>
      </ul>

      <h2>What we collect from organizers</h2>
      <ul>
        <li><strong>Account details:</strong> your organization name, your email address and a password, which we store only in a hashed form.</li>
        <li><strong>Public profile details:</strong> the contact email, phone number, website and description you choose to show on your event pages.</li>
        <li><strong>Stripe account details:</strong> your connected Stripe account ID and its status, such as whether payouts are enabled. Stripe collects your identity and bank details directly under its own privacy policy, and we do not store your bank account number.</li>
        <li><strong>Event content:</strong> the listings, photos, ticket types, prices, policies and messages you create.</li>
      </ul>

      <h2>What we never store</h2>
      <p>
        We do not store full payment card numbers or card security codes. Card payments are handled by Stripe, which receives your card details directly. We receive a confirmation that the payment succeeded and a reference number for the transaction.
      </p>

      <h2>How we use personal information</h2>
      <ul>
        <li>To take your order, hold your tickets while you check out, charge the right amount and issue your tickets.</li>
        <li>To send you service messages about your order: your tickets, changes you make, notices from the organizer about your event such as a weather change or cancellation, a waitlist notice you asked for, and refunds.</li>
        <li>To let the organizer check you in at the gate and see who has arrived.</li>
        <li>To give organizers their sales reports, attendee lists and weekly payout statements.</li>
        <li>To prevent fraud and abuse, fix problems and keep records we are required to keep.</li>
        <li>To answer your questions.</li>
      </ul>
      <p>We do not use your information to build advertising profiles, and we do not sell it.</p>

      <h2>Email and consent</h2>
      <p>
        Messages about an order you placed, such as your tickets or a notice that your event night has changed, are service messages. We send them because you bought a ticket.
      </p>
      <p>
        Marketing is different. Ticketbarn does not send marketing email to ticket buyers. At checkout you can tick a box to receive news about future events from the organizer you are buying from. If you tick it, that organizer may contact you, and that organizer is responsible for following CASL, including identifying itself and giving you a working way to unsubscribe. If you do not tick it, the organizer is told you did not opt in.
      </p>

      <h2>Who we share information with</h2>
      <ul>
        <li><strong>The event organizer.</strong> The organizer of the event you booked receives your name, email, phone number if given, your order, your answers to its questions and your marketing choice.</li>
        <li><strong>Someone you send a ticket to.</strong> If you send a ticket to a friend, they see the name of the person who booked and the order reference on that ticket.</li>
        <li><strong>Service providers.</strong> We use service providers such as Stripe for payments, an email delivery service and a hosting provider, which may process data in Canada or the United States. They may use the information only to provide their service to us.</li>
        <li><strong>When the law requires it.</strong> We may disclose information to comply with a legal obligation, or to protect the safety or rights of a person.</li>
        <li><strong>A change of ownership.</strong> If the business is sold or merged, information may transfer to the new owner under the same protections.</li>
      </ul>
      <p>
        Information processed outside Canada is subject to the laws of that country, and may be available to its courts and authorities under those laws.
      </p>

      <h2>Cookies</h2>
      <p>
        Ticket buyers do not need an account and we do not set advertising cookies. Organizers who sign in receive one essential cookie that keeps them signed in to their dashboard. It is not used for tracking. If we add privacy-friendly traffic measurement in future, we will update this section first.
      </p>
      <p>
        Organizers can share tracking links, which add a short code to the event page address so they can see which poster, post or newsletter a sale came from. The code identifies the link, not the person.
      </p>

      <h2>How long we keep information</h2>
      <p>
        We keep order and ticket records for as long as they are needed to deliver the service, support refunds and disputes, and meet tax and accounting rules, which is generally up to seven years. Baskets that are started and never paid for are kept only briefly. Contact form messages are kept for as long as needed to deal with the request. When information is no longer needed, we delete it or make it anonymous.
      </p>

      <h2>How we protect it</h2>
      <p>
        We use encrypted connections, hashed passwords, access limits and unguessable ticket and order links. Organizers can only see orders for their own events. No system is perfectly secure, so please keep your ticket links and QR codes to yourself: anyone who has a ticket&apos;s QR code can use it.
      </p>

      <h2>Your choices and rights</h2>
      <ul>
        <li><strong>See or correct your information.</strong> Ask us for a copy of the personal information we hold about you, or ask us to fix something that is wrong.</li>
        <li><strong>Delete your information.</strong> Ask us to delete it. We will do so unless we need to keep it for a legal reason, such as tax records for a completed purchase.</li>
        <li><strong>Withdraw marketing consent.</strong> Unsubscribe from an organizer&apos;s email using the link in that email, or ask the organizer directly.</li>
        <li><strong>Complain.</strong> If you are not satisfied with our answer, you can contact the Office of the Privacy Commissioner of Canada.</li>
      </ul>
      <p>We answer privacy requests within 30 days. We may need to confirm your identity first, usually by replying from the email address on the order.</p>

      <h2>Children</h2>
      <p>
        Many events on Ticketbarn welcome families, but tickets must be bought by an adult. We do not knowingly collect personal information directly from children under 13. If you believe a child has given us information, contact us and we will remove it.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        If we change this policy we will update the date at the top of this page. If a change is significant, we will give notice on the site or by email before it takes effect.
      </p>

      <h2>Contact our privacy team</h2>
      <LegalContact email={LEGAL.privacyEmail} />
      <p>
        See also our <Link href="/terms">terms of use</Link> and <Link href="/refund-policy">refund policy</Link>.
      </p>
    </LegalPage>
  );
}
