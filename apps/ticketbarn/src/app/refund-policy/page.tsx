import Link from "next/link";
import { LegalPage, LegalContact } from "@/components/content-legal";
import { pageMeta } from "@/lib/content/meta";

export const revalidate = 3600;
export const metadata = pageMeta(
  "Refund Policy and Booking Changes",
  "How refunds and date changes work for tickets bought on Ticketbarn: organizer refund policies, moving your booking yourself, and cancelled event nights.",
  "/refund-policy",
);

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Refund policy"
      path="/refund-policy"
      summary={[
        "Each organizer sets its own refund policy. It is shown on the event page before you buy and on your receipt.",
        "You can move your booking to another available date or time yourself, free, up to 2 hours before your entry time.",
        "If the organizer cancels your night, you are refunded in full, including the service fee.",
        "Approved refunds go back to the card you paid with. How fast they appear depends on your card issuer.",
      ]}
    >
      <h2>Who decides on refunds</h2>
      <p>
        The organizer of your event decides its refund policy and approves refunds. The refund is sent through Stripe, the payment processor, back to the card you paid with. You can read the policy in the &quot;Refunds and changes&quot; box on the event page, at checkout and on your receipt.
      </p>
      <p>
        Some organizers offer refunds up to a certain date. Some offer a change of date instead. Some sell tickets as final sale. Please read the policy before you buy.
      </p>

      <h2>Changing your date or time yourself</h2>
      <p>
        If your event runs on more than one date or entry time, you often do not need a refund at all. Open your order page from your ticket email, choose &quot;Change date or time&quot; and pick another time with room. It is free, and your QR codes stay the same.
      </p>
      <ul>
        <li>You can do this up to 2 hours before your current entry time.</li>
        <li>Tickets that have already been scanned cannot be moved.</li>
        <li>The new time must have enough places for everyone on your order.</li>
      </ul>
      <p>Inside the last 2 hours, or if you need something different, contact the organizer.</p>

      <h2>If the organizer cancels</h2>
      <p>
        When an organizer cancels an event night, for weather or any other reason, the tickets for that night are refunded in full to the original payment method. That includes the ticket price, any tax and the service fee. You are emailed when this happens and you do not need to ask. Snow, ice and wind are part of the season for outdoor events, so an event that goes ahead in winter weather is not cancelled unless the organizer says so.
      </p>

      <h2>If the event changes</h2>
      <p>
        If an organizer moves an event to a new date or makes a major change, it must tell ticket holders and offer a refund to anyone who cannot attend. If that has happened and you have not heard from the organizer, contact them using the details on your ticket email.
      </p>

      <h2>When a refund is approved</h2>
      <ul>
        <li>The ticket price and the fees you paid are returned to the original payment method. We cannot send a refund to a different card.</li>
        <li>You are refunded the amount you paid. If you used a promo code, the discount is not paid out.</li>
        <li>Refunded tickets stop working straight away and will not scan at the gate.</li>
        <li>How quickly the money appears is set by your card issuer and is outside our control. It can take several business days.</li>
      </ul>

      <h2>Free tickets</h2>
      <p>
        Free tickets have nothing to refund. If you cannot come, please let the organizer know so someone else can have your place.
      </p>

      <h2>Tickets you sent to someone else</h2>
      <p>
        If you sent a ticket to a friend and the order is later refunded, the refund goes to the person who paid, and the ticket your friend holds stops working.
      </p>

      <h2>How to ask for a refund</h2>
      <ul>
        <li>Find the organizer&apos;s contact details on the event page or at the bottom of your ticket email.</li>
        <li>Give them your order number, which starts with TB.</li>
        <li>If you cannot find your order, use <Link href="/find-tickets">find my tickets</Link>.</li>
      </ul>
      <p>
        If you cannot reach the organizer, or you believe an event was cancelled and you were not refunded, contact us and we will follow up with the organizer.
      </p>
      <LegalContact />
      <p>
        This policy forms part of our <Link href="/terms">terms of use</Link>.
      </p>
    </LegalPage>
  );
}
