// Server-side lead delivery for the short "Plan my show" form and the popup.
// Same path as /api/quote: Turnstile via the shared verify Worker, the row via
// the shared forms-submit Worker (resonatelighting.com -> resonatelighting_quote_requests,
// which QuickQuote syncs), and a Resend email when RESEND_API_KEY is set.

export const LEAD_HOSTNAME = "resonatelighting.com";
export const LEAD_SITE_NAME = "Resonate Lighting";

export const clip = (v: unknown, max: number): string => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Cloudflare Turnstile via the shared verify Worker (the secret lives only in the Worker). */
export async function verifyTurnstile(token: string): Promise<"ok" | "failed" | "unavailable"> {
  try {
    const res = await fetch(process.env.TURNSTILE_VERIFY_ENDPOINT ?? "https://turnstile.masterdecker.com", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, hostname: LEAD_HOSTNAME }),
    });
    const out = (await res.json()) as { success?: boolean };
    return out.success ? "ok" : "failed";
  } catch {
    return "unavailable";
  }
}

/**
 * The "Ad source" block QuickQuote parses out of the message
 * (one `key: value` per line), from what the browser captured on landing.
 */
export function attributionLines(attr: unknown): string[] {
  if (!attr || typeof attr !== "object") return [];
  const lines = Object.entries(attr as Record<string, unknown>)
    .filter(([k, v]) => /^[a-z_]{2,20}$/.test(k) && typeof v === "string" && v.trim())
    .slice(0, 12)
    .map(([k, v]) => `${k}: ${String(v).trim().slice(0, 200)}`);
  return lines.length ? ["--- Ad source ---", ...lines] : [];
}

/**
 * Insert one row into resonatelighting_quote_requests through the forms Worker.
 * Tries with a `source` column first; if the table does not have it yet,
 * retries with the existing columns only (the source is also in `package`).
 */
export async function storeLeadRow(row: Record<string, unknown>, source: string): Promise<boolean> {
  const endpoint = process.env.FORMS_SUBMIT_ENDPOINT ?? "https://forms.masterdecker.com";
  const send = async (r: Record<string, unknown>) => {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostname: LEAD_HOSTNAME, row: r }),
      });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean };
      return Boolean(out.ok);
    } catch {
      return false;
    }
  };
  return (await send({ ...row, source })) || (await send(row));
}

/** Notification email via Resend. Returns false when not configured or on failure. */
export async function emailLead(opts: {
  subject: string;
  replyTo?: string;
  heading: string;
  rows: [string, string][];
  stored: boolean;
}): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) return false;
  const tableRows = opts.rows
    .map(
      ([k, v]) =>
        `<tr><td valign="top"><strong>${escapeHtml(k)}:</strong></td><td style="white-space:pre-wrap">${escapeHtml(v || "Not provided")}</td></tr>`,
    )
    .join("");
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || `${LEAD_SITE_NAME} <noreply@masterdecker.com>`,
        to: process.env.CONTACT_TO_EMAIL || "service@masterdecker.com",
        ...(opts.replyTo ? { reply_to: opts.replyTo } : {}),
        subject: opts.subject,
        html: `
          <h2 style="font-family:system-ui;color:#0B0F1A">${escapeHtml(opts.heading)}</h2>
          <table style="font-family:system-ui;font-size:14px;line-height:1.6">
            ${tableRows}
            <tr><td><strong>Stored in Supabase:</strong></td><td>${opts.stored ? "yes" : "no (check forms-submit Worker mapping)"}</td></tr>
          </table>
          <p style="font-family:system-ui;font-size:12px;color:#8E98B4">Sent from ${LEAD_HOSTNAME}</p>
        `,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
