import Link from "next/link";
import { LegalPage, LegalContact } from "@/components/content-legal";
import { LEGAL, operatorName } from "@/lib/content/legal";
import { pageMeta } from "@/lib/content/meta";

export const revalidate = 3600;
export const metadata = pageMeta(
  "Organizer Terms",
  "The agreement for organizers selling tickets on Ticketbarn: the $1 per ticket fee, Stripe Connect payouts, your responsibilities, refunds, chargebacks and data.",
  "/organizer-terms",
);

export default function OrganizerTermsPage() {
  const us = operatorName();
  return (
    <LegalPage
      title="Organizer terms"
      path="/organizer-terms"
      summary={[
        "You pay $1 for each paid ticket sold, plus card processing at cost. Free tickets are free. There are no set-up or monthly fees.",
        "You run the event and are responsible for it, including permits, safety, tax and honouring every valid ticket.",
        "You connect your own Stripe account. Stripe pays your share to your bank every Wednesday for the previous week's cleared sales. Ticketbarn never holds your ticket money.",
        "Paid tickets cannot go on sale until your Stripe setup is complete. Free events can.",
        "If you cancel, you must refund your buyers. Chargebacks are handled on your Stripe account.",
        "Your attendee list is yours. You can export it at any time.",
      ]}
    >
      <h2>1. About this agreement</h2>
      <p>
        This agreement applies when you create an account to list events or sell tickets on Ticketbarn. The service is operated by {us} in {LEGAL.province}, Canada. By creating an organizer account or publishing an event, you agree to these terms on behalf of yourself and the organization you represent, and you confirm you have the authority to do so. The <Link href="/terms">terms of use</Link> and <Link href="/privacy">privacy policy</Link> also apply.
      </p>

      <h2>2. What Ticketbarn provides</h2>
      <p>
        Ticketbarn provides the ticketing tools: event pages, checkout, ticket delivery, your dashboard, reports, gate scanning and statements. Payments are processed by Stripe, Inc. and its affiliates (&quot;Stripe&quot;) through your own connected Stripe account. We are not a co-organizer, promoter or insurer of your event, we are not a bank or money services business, and we do not take on any of your obligations to your guests.
      </p>

      <h2>3. Fees</h2>
      <ul>
        <li><strong>Platform fee.</strong> $1.00 CAD for each paid ticket sold online through Ticketbarn, whatever the ticket price. Add-ons sold as paid tickets count as tickets.</li>
        <li><strong>Free tickets.</strong> Tickets priced at $0 have no platform fee and no processing fee.</li>
        <li><strong>Card processing.</strong> Passed through at cost: 2.9% of the order total plus 30 cents per order, charged by Stripe.</li>
        <li><strong>How fees are collected.</strong> Our platform fee and the card processing cost are taken out automatically by Stripe at the time of each sale, before the rest reaches your Stripe balance. We never invoice you for ticket fees.</li>
        <li><strong>Who pays.</strong> For each event you choose whether fees are added to the buyer&apos;s total as a service fee, or absorbed by you and taken out of your revenue.</li>
        <li><strong>No other fees.</strong> There is no set-up fee, monthly fee, payout fee or charge for scanning.</li>
      </ul>
      <p>
        Fees are shown in your dashboard for every order. Applicable sales tax may apply to our fees. We may change our fees for future sales by giving at least 30 days&apos; notice. A change never applies to tickets already sold.
      </p>

      <h2>4. Your responsibilities</h2>
      <p>You are responsible for your event and for what you promise your guests. In particular, you agree to:</p>
      <ul>
        <li><strong>List accurately.</strong> Describe the event, dates, times, venue, prices, age limits, accessibility and what is included truthfully, and keep the listing up to date.</li>
        <li><strong>Run the event.</strong> Hold the event as advertised and honour every valid ticket issued through Ticketbarn.</li>
        <li><strong>Hold the right permissions.</strong> Obtain and follow every permit, licence, insurance policy and safety requirement that applies, including liquor licensing where alcohol is served.</li>
        <li><strong>Handle your taxes.</strong> Decide whether HST applies to your tickets, register where required, and report and remit any tax you collect. Ticketbarn can add 13% HST to your tickets at your instruction, but does not remit it for you and does not give tax advice.</li>
        <li><strong>Set and honour a refund policy.</strong> Publish a clear refund policy on your event page and follow it.</li>
        <li><strong>Follow anti-spam law.</strong> Only send marketing email to buyers who opted in, identify yourself, and include a working unsubscribe, as CASL requires. Messages about an event a guest has booked, such as a weather notice, are service messages.</li>
        <li><strong>Protect guest information.</strong> Use attendee information only to run your events and, where the guest opted in, to tell them about your future events. Keep it secure and follow privacy law.</li>
        <li><strong>Keep your account secure.</strong> Keep your password and your door scanning link private. You are responsible for activity on your account.</li>
      </ul>

      <h2>5. Stripe Connect and payouts</h2>
      <p>
        To sell paid tickets you must connect a Stripe account through Ticketbarn (Stripe Connect Express) and accept the <a href="https://stripe.com/connect-account/legal" rel="noopener noreferrer">Stripe Connected Account Agreement</a>, which includes the Stripe Services Agreement. That agreement is between you and Stripe. Stripe verifies your identity and bank details, and may ask you for more information. Paid tickets cannot go on sale until your Stripe setup is complete. Free events do not need Stripe.
      </p>
      <p>
        You authorize us to share information about you and your sales with Stripe, and to instruct Stripe to take our platform fee from each sale. When a buyer pays, Stripe processes the card and the money goes to your Stripe account, less our platform fee and the card processing cost. We never receive or hold your ticket revenue.
      </p>
      <ul>
        <li><strong>Payout schedule.</strong> Stripe pays your available balance to your bank account every Wednesday for the previous week&apos;s cleared sales. Stripe may delay or hold a payout under its own terms, for example while it verifies your account or reviews a risk.</li>
        <li><strong>Statements.</strong> Your dashboard shows an itemized statement for each week, with sales, tax collected, refunds and fees, and a CSV download. Your Stripe dashboard is the record of what Stripe actually paid you.</li>
        <li><strong>Refund costs.</strong> When an order is refunded, the buyer gets back the full amount they paid and we return our platform fee for that order. The card processor does not return its processing cost, so that cost is taken from your Stripe balance and shows as a deduction on your next payout.</li>
        <li><strong>Negative balance.</strong> If refunds or disputes are larger than your Stripe balance, Stripe may take the difference from future sales or from your bank account under its agreement with you.</li>
        <li><strong>Door sales.</strong> Money you take yourself at the door through box office mode is recorded for your reports but does not pass through Stripe or Ticketbarn.</li>
        <li><strong>Payout details.</strong> You keep your bank and business details current in your Stripe account.</li>
        <li><strong>Errors.</strong> Tell us about any statement you think is wrong within 60 days so we can look into it.</li>
      </ul>

      <h2>6. Refunds, changes and cancellations</h2>
      <ul>
        <li>You can refund any order from your dashboard. Refunds return the full amount the buyer paid, including any service fee, to the original payment method.</li>
        <li>If you cancel an event or an event night, you must refund every affected ticket in full, including any service fee the buyer paid. The dashboard can cancel a night, refund its orders and notify the ticket holders in one step.</li>
        <li>If you move or materially change an event, you must tell ticket holders and offer a refund to anyone who cannot attend.</li>
        <li>If you do not refund buyers of a cancelled event within a reasonable time, we may issue the refunds on your behalf and recover the amounts from you.</li>
        <li>Guests can move their own booking to another available time up to 2 hours before entry.</li>
      </ul>

      <h2>7. Chargebacks</h2>
      <p>
        Disputes, also called chargebacks, are handled on your Stripe account. If a buyer disputes a charge with their card issuer, Stripe tells you and takes the disputed amount and its dispute fee from your Stripe balance while the dispute is open. You can respond with evidence through Stripe, and your dashboard has the order and scan records to help. The card issuer makes the final decision. If you win, Stripe returns the disputed amount under its terms.
      </p>

      <h2>8. Events we do not accept</h2>
      <p>You may not use Ticketbarn for:</p>
      <ul>
        <li>events that are illegal, or that promote hatred, violence or discrimination;</li>
        <li>lotteries, raffles or games of chance that require a licence you do not hold;</li>
        <li>events with no real intention or ability to take place;</li>
        <li>selling anything other than admission and related add-ons for a real event;</li>
        <li>listings that mislead buyers about the organizer, performers, price or what is included.</li>
      </ul>
      <p>We may unpublish a listing, pause sales or refund buyers if we reasonably believe an event breaks these terms or the law.</p>

      <h2>9. Your content</h2>
      <p>
        You keep ownership of the text, photos and branding you upload. You give us permission to display them on Ticketbarn and in ticket emails in order to sell your tickets, and you confirm you have the right to use them.
      </p>

      <h2>10. Your data</h2>
      <p>
        Your attendee list belongs to you. You can export it from your dashboard at any time, including each guest&apos;s marketing choice. We use buyer information to provide the service and as described in the <Link href="/privacy">privacy policy</Link>. We do not market other organizers&apos; events to your buyers by email.
      </p>

      <h2>11. Ending this agreement</h2>
      <p>
        You can stop using Ticketbarn at any time. Tickets already sold must still be honoured or refunded, and Stripe pays any remaining balance under its agreement with you. You can disconnect your Stripe account once there are no open refunds or disputes. We may suspend or close an account that breaks these terms, puts buyers at risk, or has unresolved amounts owing. We may also stop providing the service by giving reasonable notice.
      </p>

      <h2>12. Liability</h2>
      <p>
        You are responsible for claims that arise from your event, your listing, your use of guest information or your breach of these terms, and you agree to cover our reasonable costs if such a claim is made against us. We provide the service with reasonable care but do not promise it will be free of interruptions or errors. To the extent the law allows, our total liability to you is limited to the platform fees you paid us in the 12 months before the claim, and we are not liable for lost profits or indirect losses.
      </p>

      <h2>13. Changes to these terms</h2>
      <p>
        We may update these terms. We will give notice of significant changes by email or in your dashboard at least 30 days before they take effect. Continuing to sell tickets after that date means you accept the new terms.
      </p>

      <h2>14. Governing law</h2>
      <p>
        This agreement is governed by the laws of the Province of {LEGAL.province} and the federal laws of Canada that apply there, and disputes will be heard in the courts of {LEGAL.province}.
      </p>

      <h2>15. Contact</h2>
      <LegalContact />
    </LegalPage>
  );
}
