import { escapeHtml, NOTIFY_TO, sendEmail, storeLead, verifyTurnstile } from "@/lib/leads";
import { site } from "@/lib/site";

export const runtime = "edge";

const s = (v: unknown, max = 400) => String(v ?? "").trim().slice(0, max);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }

  // Honeypot: pretend success.
  if (typeof body.website === "string" && body.website.trim()) return Response.json({ ok: true });

  // Bots submit instantly; a person takes at least a few seconds to fill the form.
  const elapsed = Number(body.elapsedMs);
  if (Number.isFinite(elapsed) && elapsed < 3000) return Response.json({ ok: true });

  if (!(await verifyTurnstile(s(body.turnstileToken, 4000)))) {
    return Response.json({ error: "Captcha verification failed. Please refresh and try again." }, { status: 400 });
  }

  const name = s(body.name);
  const email = s(body.email);
  const phone = s(body.phone);
  if (!name || !phone || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return Response.json({ error: "Please enter your name, a valid email and a phone number." }, { status: 400 });
  }

  const items = (Array.isArray(body.items) ? body.items : [])
    .slice(0, 60)
    .map((i) => {
      const it = (i ?? {}) as Record<string, unknown>;
      return { sku: s(it.sku, 40), name: s(it.name, 120), qty: Math.max(1, Math.min(999, Math.floor(Number(it.qty)) || 1)) };
    })
    .filter((i) => i.sku);
  const itemsText = items.map((i) => `${i.qty} x ${i.sku} ${i.name}`).join("\n");

  const row = {
    name,
    email,
    phone,
    company: s(body.company) || null,
    industry: s(body.industry) || null,
    role: s(body.role) || null,
    city: s(body.city) || null,
    province: s(body.province, 40) || null,
    postal_code: s(body.postal, 12) || null,
    items: items.length ? items : null,
    message: s(body.message, 4000) || null,
    source: s(body.formId) || "quote",
  };

  const line = (label: string, value: string | null) =>
    `<tr><td style="padding-right:16px" valign="top"><strong>${label}</strong></td><td>${escapeHtml(value || "Not provided").replace(/\n/g, "<br>")}</td></tr>`;
  const emailed = await sendEmail({
    to: NOTIFY_TO(),
    replyTo: email,
    // Matt's mail filters match this exact subject format.
    subject: `Quote Request from ${name} - ${site.name}`,
    html: `
      <h2 style="font-family:system-ui">New quote request, ${escapeHtml(site.name)}</h2>
      <table style="font-family:system-ui;font-size:14px;line-height:1.6">
        ${line("Name", name)}
        ${line("Title", row.role)}
        <tr><td><strong>Phone</strong></td><td><a href="tel:${escapeHtml(phone)}">${escapeHtml(phone)}</a></td></tr>
        <tr><td><strong>Email</strong></td><td><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
        ${line("Company", row.company)}
        ${line("Industry", row.industry)}
        ${line("Deliver to", [row.city, row.province, row.postal_code].filter(Boolean).join(", "))}
        ${line("Products", itemsText || "None added to the list")}
        ${line("Details", row.message)}
      </table>
      <p style="font-family:system-ui;font-size:12px;color:#6b7280">Sent from ${escapeHtml(site.domain)}${body.page ? ` (came from ${escapeHtml(s(body.page))})` : ""}</p>
    `,
  });
  // Email is the critical path; the database row is the backup.
  const stored = await storeLead(row);

  if (!emailed && !stored) {
    return Response.json({ error: "We could not send your request right now. Please call us instead." }, { status: 502 });
  }
  return Response.json({ ok: true, emailed, stored });
}
