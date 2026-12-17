import Link from "next/link";
import { LegalPage, LegalContact } from "@/components/content-legal";
import { LEGAL, operatorName } from "@/lib/content/legal";
import { pageMeta } from "@/lib/content/meta";

export const revalidate = 3600;
export const metadata = pageMeta(
  "Terms of Use and Ticket Purchase Terms",
  "The terms that apply when you use Ticketbarn and buy event tickets: prices and fees, your tickets and QR codes, changes, refunds, and our role as agent.",
  "/terms",
);

export default function TermsPage() {
  const us = operatorName();
  return (
    <LegalPage
      title="Terms of use"
      path="/terms"
      summary={[
        "Ticketbarn sells tickets on behalf of event organizers. The organizer runs the event and is responsible for it.",
        "You see the full price, including any service fee and tax, before you pay.",
        "Your ticket is a QR code. Each ticket can be scanned in once, so keep it to yourself.",
        "Refunds follow the organizer's policy shown on the event page. If a night is cancelled, you are refunded.",
        "Where other times are available, you can move your booking yourself up to 2 hours before your entry time.",
      ]}
    >
      <h2>1. About these terms</h2>
      <p>
        These terms apply when you use ticketbarn.ca or buy a ticket through Ticketbarn. The service is operated by {us} in {LEGAL.province}, Canada. By using the site or completing a purchase, you agree to these terms. If you sell tickets on Ticketbarn, the <Link href="/organizer-terms">organizer terms</Link> also apply to you.
      </p>

      <h2>2. Our role and the organizer&apos;s role</h2>
      <p>
        Ticketbarn is a ticketing agent. We provide the technology that lists the event, takes your order, collects payment and issues your ticket. The event itself is created, run and controlled by the organizer named on the event page. Your right to attend comes from the organizer.
      </p>
      <p>
        The organizer is responsible for the event taking place as described, for the venue and its safety, for age limits and entry rules, and for its own refund policy. Ticketbarn is not the organizer and does not control what happens at the event.
      </p>

      <h2>3. Prices, tax and the service fee</h2>
      <p>All prices are in Canadian dollars.</p>
      <ul>
        <li><strong>Ticket price.</strong> Set by the organizer.</li>
        <li><strong>Service fee.</strong> On some events a service fee is added to your order. It covers Ticketbarn&apos;s fee of $1 for each paid ticket and the cost of card processing. On other events the organizer pays these costs and no service fee is added. Free tickets have no service fee.</li>
        <li><strong>Tax.</strong> If the organizer charges HST on its tickets, it is shown as its own line.</li>
        <li><strong>Who you pay.</strong> Card payments are processed by Stripe. For paid tickets, your payment goes to the organizer&apos;s own Stripe account, and Ticketbarn&apos;s fee is taken from it at the time of sale. Ticketbarn does not hold the ticket money. The charge on your statement may show the organizer&apos;s name.</li>
      </ul>
      <p>
        The per-ticket fee is shown beside each ticket price, and the full total, with every fee and any tax, is shown before you pay. You will not be charged more than the total shown at checkout.
      </p>

      <h2>4. Placing an order</h2>
      <p>
        When you choose tickets, we hold them for 10 minutes so you can check out. If the hold runs out before you pay, the tickets go back on sale and nothing is charged. Your order is complete when payment succeeds and we show and email your tickets. Promo codes are issued by organizers, can have limits and expiry dates, and cannot be applied after an order is paid.
      </p>
      <p>
        Organizers may limit how many tickets one order can include. We may cancel and refund orders that appear to break those limits, that use a stolen card, or that are made to resell tickets without the organizer&apos;s permission.
      </p>

      <h2>5. Your tickets</h2>
      <ul>
        <li><strong>Delivery.</strong> Tickets are delivered by email and on your order page. You can show them on your phone or print them. If you lose the email, use <Link href="/find-tickets">find my tickets</Link>.</li>
        <li><strong>QR codes.</strong> Each ticket has its own QR code. A timed ticket can be scanned in once. A ticket that admits more than one person, such as a family pack, admits that number of people together on one scan. A season pass can be scanned once on each day you visit.</li>
        <li><strong>Keep them private.</strong> Anyone who has a copy of your QR code can use it. The first scan is the one that counts. Do not post your ticket online.</li>
        <li><strong>Sending a ticket to a friend.</strong> You can send a ticket to someone else from your order page, unless it has already been scanned. They receive the ticket by email.</li>
        <li><strong>Entry rules.</strong> The organizer may refuse entry or remove a person who breaks the event&apos;s rules or the law, without a refund.</li>
      </ul>

      <h2>6. Changing your booking</h2>
      <p>
        For events with more than one date or entry time, you can move your booking to another available time from your order page, at no charge, up to 2 hours before your entry time, as long as the tickets have not been scanned and there is room at the new time. After that, contact the organizer.
      </p>

      <h2>7. Refunds and cancelled events</h2>
      <p>
        Each organizer sets its own refund policy, which is shown on the event page and on your receipt. Requests for a refund go to the organizer. If the organizer cancels an event night, the tickets for that night are refunded in full, including the service fee, to the original payment method. Details are in our <Link href="/refund-policy">refund policy</Link>.
      </p>
      <p>
        Please contact the organizer before disputing a charge with your card issuer. A chargeback on a ticket you used, or that was already refunded, may lead to your orders being cancelled.
      </p>

      <h2>8. Waitlists</h2>
      <p>
        If a time is sold out you can ask to be told when places open. Joining a waitlist does not reserve a ticket. When places open, everyone waiting for that time is emailed and tickets are first come, first served.
      </p>

      <h2>9. Acceptable use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>use automated tools to buy, hold or check tickets, or try to get around order limits;</li>
        <li>copy, alter or forge tickets or QR codes;</li>
        <li>resell tickets in a way the organizer does not allow or that breaks the law on ticket sales;</li>
        <li>hold baskets you do not intend to buy in order to block other buyers;</li>
        <li>interfere with the site, test its security without permission, or access another person&apos;s order.</li>
      </ul>

      <h2>10. Event content</h2>
      <p>
        Event descriptions, photos, prices and policies are provided by organizers. We do not check every listing and do not guarantee that an event will be exactly as described. If a listing looks wrong or misleading, please tell us.
      </p>

      <h2>11. Our responsibility to you</h2>
      <p>
        We are responsible for providing the ticketing service with reasonable care: taking your order correctly, charging the amount shown and delivering valid tickets. We are not responsible for the event itself, including its quality, safety, changes, delays or cancellation, or for anything that happens at the venue or on the way to it. Those are the organizer&apos;s responsibility.
      </p>
      <p>
        To the extent the law allows, our total liability to you for any claim connected to an order is limited to the amount you paid for that order, and we are not liable for indirect losses such as travel, accommodation or lost time. Nothing in these terms limits rights you have under consumer protection law that cannot be limited by contract.
      </p>

      <h2>12. Privacy</h2>
      <p>
        Our <Link href="/privacy">privacy policy</Link> explains what we collect and how it is shared with the organizer of your event.
      </p>

      <h2>13. Changes to these terms</h2>
      <p>
        We may update these terms. The date at the top shows the current version. The terms in force when you placed an order apply to that order.
      </p>

      <h2>14. Governing law</h2>
      <p>
        These terms are governed by the laws of the Province of {LEGAL.province} and the federal laws of Canada that apply there. Disputes will be heard in the courts of {LEGAL.province}, unless consumer protection law in your province gives you the right to bring a claim where you live.
      </p>

      <h2>15. Contact</h2>
      <p>For questions about an event, contact the organizer shown on the event page. For questions about ticketing or these terms:</p>
      <LegalContact />
    </LegalPage>
  );
}
