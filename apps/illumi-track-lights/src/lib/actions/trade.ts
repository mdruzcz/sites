"use server";

import { getStore } from "@/lib/catalog";
import { getServiceSupabase } from "@/lib/supabase/server";
import { checkCaptcha, sendLeadEmail, HELP, type LeadResult } from "@/lib/actions/lead-helpers";

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const clip = (v: string | null | undefined, n = 200) => (v ?? "").trim().slice(0, n);

/**
 * Both trade capture points write through the same path as the contact form:
 * a Resend notification to the shop inbox (which is how leads reach the
 * QuickQuote CRM) AND a row in ecom_contact_messages for the admin. Only both
 * halves failing is an error for the visitor.
 */
async function storeMessage(row: { name: string; email: string; phone: string | null; subject: string; message: string; source: string }): Promise<boolean> {
  try {
    const store = await getStore();
    if (!store) {
      console.error("ecom_contact_messages insert skipped: store not found");
      return false;
    }
    const { error } = await getServiceSupabase().from("ecom_contact_messages").insert({
      store_id: store.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      province: null,
      subject: row.subject,
      message: row.message,
      source: row.source
    });
    if (error) {
      console.error("ecom_contact_messages insert failed:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error("ecom_contact_messages insert threw:", err);
    return false;
  }
}

/* ------------------------------------------------------------------------- */

export interface TradeAccountInput {
  company: string;
  contact_name: string;
  /** Email or phone: one of the two is required. */
  email: string;
  phone: string;
  trade_type: string;
  service_area: string;
  annual_volume: string;
  /** Page the form was sent from. */
  page: string;
  website: string; // honeypot
  turnstile_token: string | null;
}

/** "Apply for a trade account / get the trade price list". Source: trade-account. */
export async function submitTradeAccount(input: TradeAccountInput): Promise<LeadResult> {
  if (input.website) return { ok: true }; // bot filled the honeypot

  const company = clip(input.company);
  const contact = clip(input.contact_name);
  const email = clip(input.email).toLowerCase();
  const phone = clip(input.phone, 40);

  if (!company) return { ok: false, error: "Please enter your company name." };
  if (!contact) return { ok: false, error: "Please enter a contact name." };
  if (!email && !phone) return { ok: false, error: "Please give us an email address or a phone number so we can send the price list." };
  if (email && !EMAIL_RE.test(email)) return { ok: false, error: "That email address doesn't look right. Check it, or leave it blank and give a phone number." };
  if (!email && phone.replace(/\D/g, "").length < 10) return { ok: false, error: "Please enter a 10-digit phone number, including the area code." };

  const captchaError = await checkCaptcha(input.turnstile_token, "submit");
  if (captchaError) return { ok: false, error: captchaError };

  const lines = [
    `Company: ${company}`,
    `Contact: ${contact}`,
    `Email: ${email || "-"}`,
    `Phone: ${phone || "-"}`,
    `Trade: ${clip(input.trade_type) || "-"}`,
    `Service area: ${clip(input.service_area) || "-"}`,
    `Expected volume: ${clip(input.annual_volume) || "-"}`,
    `Sent from: ${clip(input.page) || "-"}`,
    "",
    "Wants: trade account + trade price list."
  ];

  const emailed = await sendLeadEmail({
    subject: `Trade account request: ${company}`,
    replyTo: email || undefined,
    lines
  });

  const stored = await storeMessage({
    name: `${contact} (${company})`,
    email,
    phone: phone || null,
    subject: `Illumi Track Lights — Trade account request: ${company}`,
    message: lines.join("\n"),
    source: "trade-account"
  });

  if (!emailed && !stored) {
    return { ok: false, error: `Something went wrong on our end and your request didn't send. ${HELP}` };
  }
  return { ok: true };
}

/* ------------------------------------------------------------------------- */

export interface TradePackInput {
  email: string;
  /** CASL express consent to ongoing trade emails. Unticked by default. */
  consent: boolean;
  page: string;
  website: string; // honeypot
}

/**
 * Popup: "send me the trade price list and spec sheet pack". Sending what was
 * asked for needs no marketing consent; the checkbox only covers future
 * emails. With consent the row is filed as a newsletter signup (segment
 * "Trade") so it lands on the store's list in QuickQuote; without it, as a
 * one-off trade-price-list request.
 */
export async function submitTradePack(input: TradePackInput): Promise<LeadResult> {
  if (input.website) return { ok: true };
  const email = clip(input.email).toLowerCase();
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Please enter a valid email address." };

  const page = clip(input.page) || "-";
  const consentLine = input.consent
    ? `CASL consent: YES. Ticked "send me trade updates" on ${new Date().toISOString()}.`
    : "CASL consent: no. Send the requested price list and spec sheets only; do not add to marketing emails.";
  const message = `Requested the trade price list and spec sheet pack via popup on ${page}.\n${consentLine}`;

  const emailed = await sendLeadEmail({
    subject: "Trade price list + spec sheet pack request",
    replyTo: email,
    lines: [`Email: ${email}`, `Page: ${page}`, "", message]
  });

  const stored = await storeMessage({
    name: input.consent ? "Newsletter (Trade)" : "Trade price list request",
    email,
    phone: null,
    subject: "Illumi Track Lights — Trade price list + spec sheet pack",
    message,
    source: input.consent ? "newsletter" : "trade-price-list"
  });

  if (!emailed && !stored) {
    return { ok: false, error: `Something went wrong on our end. ${HELP}` };
  }
  return { ok: true };
}
