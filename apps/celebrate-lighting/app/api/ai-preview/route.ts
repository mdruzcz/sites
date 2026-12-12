import { estimateFor, estimateLine, parseFootage } from "@/lib/estimate";
import { site, telHref } from "@/lib/site";
import { attributionHtml, bytesToBase64, dataUrlToBytes, escapeHtml, formatAttribution, makeCode, NOTIFY_TO, sendEmail, storeLead, storePhoto, verifyTurnstile } from "@/lib/leads";

export const runtime = "edge";

const MAX_PHOTO_BYTES = 3_500_000;

/**
 * "Price + picture" lead: Free AI Home Preview and/or instant estimate.
 *
 * Required: name and a phone number OR email. The photo is optional (no
 * photo = an estimate-only lead). Roofline footage, when sent, is priced
 * here from site.pricing (never trusted from the browser) and the range is
 * written into the lead message. Exactly one lead row per submit.
 *
 * 1. Verify captcha + honeypot.
 * 2. If there's a photo, decode it (client-compressed), store it in the private
 *    `light-designs` bucket under celebratelighting/<code>/photo.jpg and
 *    mint a 60-day signed link (skipped gracefully if storage env is missing).
 * 3. Email the team with the photo attached + customer details, email the
 *    customer a confirmation, and write the lead to the CRM table.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }

  if (typeof body.website === "string" && body.website.trim()) return Response.json({ ok: true });

  if (!(await verifyTurnstile(String(body.turnstileToken ?? "")))) {
    return Response.json({ error: "Captcha verification failed. Please try again or call us." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const email = String(body.email ?? "").trim();
  // Older form versions sent `city`; the price + picture form sends `address`.
  const city = String(body.address ?? body.city ?? "").trim().slice(0, 300);
  const colour = String(body.colour ?? "").trim();
  const notes = String(body.notes ?? "").trim();
  if (!name || (!phone && !email)) return Response.json({ error: "Please add your name and a phone number or email." }, { status: 400 });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return Response.json({ error: "That email address doesn't look right." }, { status: 400 });

  const hasPhoto = body.photo !== undefined && body.photo !== null && body.photo !== "";
  const photo = hasPhoto ? dataUrlToBytes(body.photo, MAX_PHOTO_BYTES) : null;
  if (hasPhoto && !photo) return Response.json({ error: "Please attach a photo (JPG or PNG, under 3 MB)." }, { status: 400 });

  const footage = parseFootage(body.footage);
  const estimate = footage ? estimateLine(estimateFor(footage)) : "";

  const code = makeCode();
  const ext = photo?.mime === "image/png" ? "png" : photo?.mime === "image/webp" ? "webp" : "jpg";
  const photoUrl = photo ? await storePhoto(`celebratelighting/${code}/photo.${ext}`, photo.bytes, photo.mime) : null;

  const attribution = formatAttribution(body.attribution);
  const kind = photo ? "Free AI Home Preview" : "Instant Price Estimate";

  const summary = [
    `${kind} request #${code}`,
    estimate,
    `Address / town: ${city || "n/a"}`,
    `Colour preference: ${colour || "n/a"}`,
    notes ? `Notes: ${notes}` : "",
    photo ? (photoUrl ? `Photo: ${photoUrl}` : "Photo: attached to notification email (storage not configured)") : "Photo: none (estimate only)",
    photo && !email ? "No email given: arrange preview delivery by phone." : "",
    body.formId ? `Source: ${body.formId}` : "",
    attribution.text ? `\n--- Ad source ---\n${attribution.text}` : "",
  ].filter(Boolean).join("\n");

  const attachments = photo ? [{ filename: `home-photo-${code}.${ext}`, content: bytesToBase64(photo.bytes) }] : undefined;

  const emailed = await sendEmail({
    to: NOTIFY_TO(),
    replyTo: email || undefined,
    subject: `${photo ? "AI Preview Request" : "Instant Estimate"} #${code} - ${name} (${city || "town n/a"})${footage ? ` ${footage} ft` : ""}${attribution.adSource ? ` [${attribution.adSource}]` : ""}`,
    attachments,
    html: `
      <h2>${kind} request</h2>
      <p>${photo ? "Build the preview and reply to the customer within 1 business day." : "Call or email back to book the free on-site demo and confirm the price."}</p>
      ${estimate ? `<p style="font-size:16px"><strong>${escapeHtml(estimate)}</strong></p>` : ""}
      <p><strong>Name:</strong> ${escapeHtml(name)}<br>
         <strong>Phone:</strong> ${phone ? `<a href="tel:${escapeHtml(phone)}">${escapeHtml(phone)}</a>` : "not given"}<br>
         <strong>Email:</strong> ${email ? `<a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>` : "not given"}<br>
         <strong>Address / town:</strong> ${escapeHtml(city || "n/a")}<br>
         <strong>Colour preference:</strong> ${escapeHtml(colour || "n/a")}</p>
      ${notes ? `<p><strong>Notes:</strong><br>${escapeHtml(notes).replace(/\n/g, "<br>")}</p>` : ""}
      ${photo ? (photoUrl ? `<p><strong>Photo link (60 days):</strong> <a href="${escapeHtml(photoUrl)}">${escapeHtml(photoUrl)}</a></p>` : "<p><em>Photo attached.</em></p>") : "<p><em>No photo sent (estimate only).</em></p>"}
      ${body.formId ? `<p><strong>Source:</strong> ${escapeHtml(body.formId)}</p>` : ""}
      ${attributionHtml(attribution.text)}
      <p style="color:#888">Reference #${code}</p>
    `,
  });

  // Customer confirmation (best effort, only when we have an email).
  if (email && !photo) {
    sendEmail({
      to: email,
      subject: "Your Celebrate Lighting estimate",
      html: `
        <p>Hi ${escapeHtml(name.split(" ")[0])},</p>
        <p>Thanks for checking your price. ${estimate ? `Here's what you saw on the site: <strong>${escapeHtml(estimate.replace(/^Instant estimate: /, ""))}</strong>.` : ""}</p>
        <p>That's a ballpark. We'll be in touch within ${escapeHtml(site.responseTime)} to book your free on-site demo, where we measure your roofline, colour-match your soffit and light up a live sample on your house before you decide.</p>
        <p>Want to see your own home lit up first? Reply with a photo of the front of your house and we'll send back a free AI preview.</p>
        <p>Celebrate Lighting<br>${escapeHtml(site.addressLine)}<br><a href="${site.url}">celebratelighting.ca</a>${site.phone ? `<br><a href="${telHref(site.phone)}">${escapeHtml(site.phone)}</a>` : ""}</p>
        <p style="color:#888;font-size:12px">Reference #${code}</p>
      `,
    }).catch(() => {});
  }
  if (email && photo) sendEmail({
    to: email,
    subject: "We've got your photo — your free lighting preview is coming",
    html: `
      <p>Hi ${escapeHtml(name.split(" ")[0])},</p>
      <p>Thanks for sending a photo of your home. Our team is building your free AI preview showing permanent roofline lighting on your house, and we'll email it to you within 1 business day.</p>
      ${estimate ? `<p>Your ballpark from the site: <strong>${escapeHtml(estimate.replace(/^Instant estimate: /, ""))}</strong>. We confirm the exact price at the free on-site demo.</p>` : ""}
      <p>Want to see it for real? We also do free on-site demos: we colour-match your soffit, mount a live sample section on your house and light it up before you spend a cent. Reply to this email or call <a href="tel:+15192666796">519-266-6796</a> to book one.</p>
      <p>Celebrate Lighting<br>631 Peel Street, Woodstock, ON<br><a href="https://celebratelighting.ca">celebratelighting.ca</a></p>
      <p style="color:#888;font-size:12px">Reference #${code}</p>
    `,
  }).catch(() => {});

  const stored = await storeLead({
    name,
    phone,
    email,
    address: city || null,
    service: kind,
    message: summary,
  });

  if (!emailed && !stored) return Response.json({ error: "Failed to send request" }, { status: 502 });
  return Response.json({ ok: true, code, emailed, stored, photoStored: Boolean(photoUrl) });
}
