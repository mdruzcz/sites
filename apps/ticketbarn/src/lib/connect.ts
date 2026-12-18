import "server-only";
import type Stripe from "stripe";
import { q, q1 } from "./db";
import { stripe } from "./payments";
import { paymentMode, siteUrl } from "./site";
import { randomCode } from "./util";
import type { Organizer } from "./types";

/**
 * Stripe Connect (Express). Each organizer has their own Stripe account: buyers' money is
 * settled to it, and Stripe pays the organizer's bank every Wednesday. Ticketbarn never
 * holds ticket money; it only keeps its fee on each charge.
 *
 * In test mode (no STRIPE_SECRET_KEY) nothing is sent to Stripe: connecting makes a fake
 * acct_test_ id and marks it ready, so the whole flow can be tried locally.
 */

export type ConnectState = "none" | "onboarding" | "ready" | "payouts_paused";
type ConnectFields = Pick<Organizer, "payout_mode" | "stripe_account_id" | "stripe_charges_enabled" | "stripe_payouts_enabled" | "stripe_details_submitted">;

export function connectState(o: ConnectFields): ConnectState {
  if (!o.stripe_account_id) return "none";
  if (!o.stripe_charges_enabled || !o.stripe_details_submitted) return "onboarding";
  return o.stripe_payouts_enabled ? "ready" : "payouts_paused";
}

/** Whether buyers can pay this organizer by card right now. Free tickets never need this. */
export function canSellPaid(o: ConnectFields): boolean {
  if (o.payout_mode === "weekly") return true; // staff fallback: Ticketbarn collects and pays by hand
  return !!o.stripe_account_id && o.stripe_charges_enabled;
}

/** Stripe pays connected accounts every Wednesday (anchor set when the account is made). */
export const PAYOUT_SCHEDULE = { interval: "weekly", weekly_anchor: "wednesday" } as const;

async function saveFlags(orgId: string, charges: boolean, payouts: boolean, details: boolean): Promise<void> {
  await q(
    `update ticketbarn_organizers set stripe_charges_enabled = $2, stripe_payouts_enabled = $3, stripe_details_submitted = $4,
       stripe_connected_at = case when $2 then coalesce(stripe_connected_at, now()) else stripe_connected_at end where id = $1`,
    [orgId, charges, payouts, details],
  );
}

/** Copy what Stripe says about an account onto whichever organizer owns it. */
export async function syncFromAccount(account: Stripe.Account): Promise<void> {
  const org = await q1<{ id: string }>("select id from ticketbarn_organizers where stripe_account_id = $1", [account.id]);
  if (org) await saveFlags(org.id, !!account.charges_enabled, !!account.payouts_enabled, !!account.details_submitted);
}

/** Ask Stripe for the account's current state and store it. */
export async function syncAccount(org: Organizer): Promise<void> {
  if (!org.stripe_account_id || paymentMode() === "off") return;
  if (paymentMode() === "test") {
    if (org.stripe_account_id.startsWith("acct_test_")) await saveFlags(org.id, true, true, true);
    return;
  }
  await syncFromAccount(await stripe().accounts.retrieve(org.stripe_account_id));
}

/**
 * Where to send the organizer to connect (or finish connecting) their Stripe account.
 * Makes the Express account the first time, with weekly Wednesday payouts.
 */
export async function onboardingUrl(org: Organizer): Promise<string> {
  const base = siteUrl();
  if (paymentMode() === "off") throw new Error("Stripe is not connected on this server yet");
  if (paymentMode() === "test") {
    if (!org.stripe_account_id) await q("update ticketbarn_organizers set stripe_account_id = $2 where id = $1", [org.id, "acct_test_" + randomCode(12)]);
    return `${base}/api/stripe/connect/return`;
  }
  let account = org.stripe_account_id;
  if (!account) {
    const created = await stripe().accounts.create(
      {
        type: "express",
        country: "CA",
        email: org.email,
        business_profile: {
          name: org.name,
          url: org.website ?? undefined,
          product_description: "Tickets to local events, sold online through Ticketbarn.",
        },
        capabilities: { card_payments: { requested: true }, transfers: { requested: true } },
        settings: { payouts: { schedule: PAYOUT_SCHEDULE } },
        metadata: { ticketbarn_organizer: org.id },
      },
      { idempotencyKey: "connect-" + org.id },
    );
    account = created.id;
    // Only set it if still empty, so a double click cannot leave two accounts behind.
    await q("update ticketbarn_organizers set stripe_account_id = $2 where id = $1 and stripe_account_id is null", [org.id, account]);
    account = (await q1<{ a: string }>("select stripe_account_id as a from ticketbarn_organizers where id = $1", [org.id]))!.a;
  }
  const link = await stripe().accountLinks.create({
    account,
    type: "account_onboarding",
    refresh_url: `${base}/api/stripe/connect/refresh`,
    return_url: `${base}/api/stripe/connect/return`,
  });
  return link.url;
}

/** One-time sign-in link to the organizer's Stripe Express dashboard (payouts, bank details, tax forms). */
export async function dashboardUrl(org: Organizer): Promise<string | null> {
  if (!org.stripe_account_id || !org.stripe_details_submitted || paymentMode() === "off") return null;
  if (paymentMode() === "test") return `${siteUrl()}/dashboard/settings?stripe=test-dashboard#get-paid`;
  const link = await stripe().accounts.createLoginLink(org.stripe_account_id);
  return link.url;
}

/** Stripe stopped this platform's access to the account (rare for Express). */
export async function markDisconnected(accountId: string): Promise<void> {
  await q("update ticketbarn_organizers set stripe_charges_enabled = false, stripe_payouts_enabled = false where stripe_account_id = $1", [accountId]);
}
