import { attributionHtml, escapeHtml, formatAttribution, NOTIFY_TO, sendEmail, storeLead, verifyTurnstile } from "@/lib/leads";

export const runtime = "edge";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }

  // Honeypot: pretend success.
  if (typeof body.website === "string" && body.website.trim()) return Response.json({ ok: true });

  if (!(await verifyTurnstile(String(body.turnstileToken ?? "")))) {
    return Response.json({ error: "Captcha verification failed. Please try again or call us." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const email = String(body.email ?? "").trim();
  const service = String(body.service ?? "").trim();
  // The full forms send name + phone + email; the AI preview popup sends an
  // email (and optional first name) only. A way to reach them is the minimum.
  if (!service || (!phone && !email)) {
    return Response.json({ error: "All required fields must be filled." }, { status: 400 });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return Response.json({ error: "That email address doesn't look right." }, { status: 400 });
  }

  const extras: string[] = [];
  if (body.preferredContact) extras.push(`Preferred contact: ${body.preferredContact}`);
  if (body.formId) extras.push(`Source: ${body.formId}`);
  // CASL: record exactly what was (or wasn't) agreed to, and when.
  if (typeof body.consent === "boolean") {
    extras.push(
      body.consent
        ? `Marketing email consent (CASL): YES, checkbox ticked ${new Date().toISOString()}${body.consentText ? ` - "${String(body.consentText).slice(0, 300)}"` : ""}`
        : "Marketing email consent (CASL): no (only reply about this request)"
    );
  }
  const message = [String(body.message ?? "").trim(), ...extras].filter(Boolean).join("\n") || null;
  const attribution = formatAttribution(body.attribution);

  const row = {
    name: name || "Website visitor",
    phone,
    email,
    address: body.address ? String(body.address) : null,
    service,
    message: [message, attribution.text && `--- Ad source ---\n${attribution.text}`].filter(Boolean).join("\n\n") || null,
  };

  // Email is the critical path; the DB row is the backup.
  const emailed = await sendEmail({
    to: NOTIFY_TO(),
    replyTo: email || undefined,
    subject: `New Lead: ${service} - ${name || email || phone}${attribution.adSource ? ` [${attribution.adSource}]` : ""}`,
    html: `
      <h2>New Lead — Celebrate Lighting</h2>
      <p><strong>Name:</strong> ${escapeHtml(name || "not given")}</p>
      <p><strong>Phone:</strong> <a href="tel:${escapeHtml(phone)}">${escapeHtml(phone)}</a></p>
      <p><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
      <p><strong>Address:</strong> ${escapeHtml(row.address ?? "Not provided")}</p>
      <p><strong>Service:</strong> ${escapeHtml(service)}</p>
      <p><strong>Message:</strong><br>${escapeHtml(message ?? "None").replace(/\n/g, "<br>")}</p>
      ${attributionHtml(attribution.text)}
    `,
  });
  const stored = await storeLead(row);

  if (!emailed && !stored) return Response.json({ error: "Failed to send request" }, { status: 502 });
  return Response.json({ ok: true, emailed, stored });
}
