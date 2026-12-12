import { NextRequest, NextResponse } from "next/server";
import { estimateFor, formatRange } from "@/lib/estimate";
import { MARKETING_CONSENT_TEXT } from "@/lib/consent";

/**
 * POST /api/contact
 *
 * Accepts multipart/form-data with fields:
 *   name (or first_name + last_name), email, phone, address, city, service,
 *   heard_about, message, website (honeypot), _loaded (page-load ms),
 *   photos[] (0–5 image files, ≤10MB each), token (Turnstile)
 *   lead_type: "estimate" (default) | "consultation"
 *   footage: roofline feet from the instant estimator (optional)
 *   marketing_consent: "yes" when the CASL checkbox was ticked (popup)
 *
 * Validation (short form):
 *   estimate      → name + (phone or email) + (address or footage)
 *   consultation  → email
 * The instant estimate and consent are written into `message` so they reach
 * the same single row in halton_glow_quote_requests (no extra columns needed).
 *
 * Spam protection:
 * 1. Honeypot "website" field — silent 200 if filled.
 * 2. Time-gate — submissions under 3 s after page load are silently dropped.
 *
 * On success: uploads photos to Supabase Storage bucket `halton-glow-photos`,
 * inserts a row into `halton_glow_quote_requests`, then emails the lead
 * (with photo links) to service@masterdecker.com via Resend.
 */

const MIN_FILL_TIME_MS = 3_000;
const MAX_FILES = 5;
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp", "image/heic"]);

type Lead = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  service: string;
  heard_about: string;
  message: string;
};

function escapeHtml(v: string): string {
  return v
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function pickString(form: FormData, key: string): string {
  const v = form.get(key);
  return typeof v === "string" ? v.trim() : "";
}

async function uploadPhotoToSupabase(
  file: File,
  supabaseUrl: string,
  supabaseKey: string
): Promise<string | null> {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `leads/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
  const url = `${supabaseUrl}/storage/v1/object/halton-glow-photos/${path}`;

  const buf = await file.arrayBuffer();
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": file.type || "application/octet-stream",
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      "x-upsert": "false",
    },
    body: buf,
  });

  if (!res.ok) {
    console.error("[contact] Supabase storage upload failed:", res.status, await res.text());
    return null;
  }
  return `${supabaseUrl}/storage/v1/object/public/halton-glow-photos/${path}`;
}

async function sendEmailViaResend(lead: Lead, photoUrls: string[]): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL || "service@masterdecker.com";
  const fromEmail = process.env.CONTACT_FROM_EMAIL || "noreply@haltonglowlighting.ca";
  if (!apiKey) {
    console.warn("[contact] RESEND_API_KEY not set — skipping email notification");
    return;
  }

  const fullName = `${lead.first_name} ${lead.last_name}`.trim();
  const subject = `Halton Glow Lead: ${lead.service || "Estimate"} — ${fullName || lead.email || lead.phone}`;
  const e = (v: string) => escapeHtml(v);

  const photoHtml = photoUrls.length
    ? `<p style="margin-top:16px;"><strong>Customer-provided photos (${photoUrls.length}):</strong></p>
       <ul style="margin:8px 0 0 18px;padding:0;">
         ${photoUrls.map((u, i) => `<li><a href="${u}" style="color:#E8A33D;">Photo ${i + 1}</a></li>`).join("")}
       </ul>
       <div style="margin-top:12px;">
         ${photoUrls
           .slice(0, 3)
           .map(
             (u) => `<img src="${u}" alt="Customer photo" style="max-width:240px;border-radius:8px;margin:4px;border:1px solid #ddd;"/>`
           )
           .join("")}
       </div>`
    : "";

  const html = `
    <h2 style="font-family:sans-serif;color:#0A0E1F;">New Halton Glow Quote Request</h2>
    <table style="font-family:sans-serif;font-size:14px;line-height:1.6;color:#333;border-collapse:collapse;">
      <tr><td style="padding-right:10px;"><strong>Name:</strong></td><td>${e(fullName) || "—"}</td></tr>
      <tr><td style="padding-right:10px;"><strong>Phone:</strong></td><td>${lead.phone ? `<a href="tel:${e(lead.phone)}">${e(lead.phone)}</a>` : "—"}</td></tr>
      <tr><td style="padding-right:10px;"><strong>Email:</strong></td><td>${lead.email ? `<a href="mailto:${e(lead.email)}">${e(lead.email)}</a>` : "—"}</td></tr>
      <tr><td style="padding-right:10px;"><strong>Address:</strong></td><td>${e(lead.address) || "—"}</td></tr>
      <tr><td style="padding-right:10px;"><strong>City:</strong></td><td>${e(lead.city) || "—"}</td></tr>
      <tr><td style="padding-right:10px;"><strong>Service:</strong></td><td>${e(lead.service)}</td></tr>
      <tr><td style="padding-right:10px;"><strong>Heard via:</strong></td><td>${e(lead.heard_about) || "—"}</td></tr>
    </table>
    <p style="font-family:sans-serif;font-size:14px;line-height:1.6;color:#333;margin-top:14px;">
      <strong>Message:</strong><br/>${e(lead.message || "None").replace(/\n/g, "<br/>")}
    </p>
    ${photoHtml}
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ from: fromEmail, to: toEmail, subject, html }),
    });
    if (!res.ok) {
      console.error("[contact] Resend error:", res.status, await res.text());
    }
  } catch (e) {
    console.error("[contact] Resend request failed:", e);
  }
}

export async function POST(req: NextRequest) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data." }, { status: 400 });
  }

  // Honeypot
  const website = pickString(form, "website");
  if (website) return NextResponse.json({ success: true });

  // Time-gate
  const loadedStr = pickString(form, "_loaded");
  if (loadedStr) {
    const loaded = Number(loadedStr);
    if (Number.isFinite(loaded) && Date.now() - loaded < MIN_FILL_TIME_MS) {
      return NextResponse.json({ success: true });
    }
  }

  const leadType = pickString(form, "lead_type") === "consultation" ? "consultation" : "estimate";

  // Name: single "name" field (short form) or legacy first_name/last_name.
  const fullNameInput = pickString(form, "name").replace(/\s+/g, " ");
  let first_name = pickString(form, "first_name");
  let last_name = pickString(form, "last_name");
  if (fullNameInput && !first_name) {
    const [first, ...rest] = fullNameInput.split(" ");
    first_name = first;
    last_name = rest.join(" ");
  }

  const email = pickString(form, "email");
  const phone = pickString(form, "phone");
  const address = pickString(form, "address");

  const footageRaw = Number(pickString(form, "footage"));
  const estimate = Number.isFinite(footageRaw) && footageRaw > 0 ? estimateFor(footageRaw) : null;

  const consent = pickString(form, "marketing_consent") === "yes";

  const emailValid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  const phoneValid = phone.replace(/\D/g, "").length >= 7;

  const errors: string[] = [];
  if (email && !emailValid) errors.push("Please check your email address.");
  if (phone && !phoneValid) errors.push("Please check your phone number.");
  if (leadType === "consultation") {
    if (!email) errors.push("Your email is required.");
  } else {
    if (`${first_name} ${last_name}`.trim().length < 2) errors.push("Your name is required.");
    if (!email && !phone) errors.push("Please add a phone number or email so we can reach you.");
    if (!address && !estimate) errors.push("Please add your address or roofline footage.");
  }
  if (errors.length) {
    return NextResponse.json({ error: errors.join(" ") }, { status: 400 });
  }

  // Everything the CRM needs lands in the one `message` column of the one row.
  const notes: string[] = [];
  if (leadType === "consultation") {
    notes.push("[Source: website popup — private design consultation / spring install planning]");
    notes.push(
      consent
        ? `Email marketing consent (CASL): YES — box ticked ${new Date().toISOString()}. Consent text: "${MARKETING_CONSENT_TEXT}"`
        : "Email marketing consent (CASL): NOT given — reply to the consultation request only."
    );
  } else {
    notes.push("[Source: website instant estimate]");
    notes.push(
      estimate
        ? `Roofline footage (customer-entered): ${estimate.feet} ft — typical investment shown: ${formatRange(estimate)} CAD installed`
        : "Roofline footage: not provided — measure from the address."
    );
  }
  const customerMessage = pickString(form, "message");
  if (customerMessage) notes.push("", "Customer notes:", customerMessage);

  const defaultService =
    leadType === "consultation" ? "Design Consultation (popup)" : "Instant Price Estimate";

  const lead: Lead = {
    first_name,
    last_name,
    email,
    phone,
    address,
    city: pickString(form, "city"),
    service: pickString(form, "service") || defaultService,
    heard_about: pickString(form, "heard_about"),
    message: notes.join("\n"),
  };

  const token = pickString(form, "token");
  if (!token) {
    return NextResponse.json({ error: "Captcha required" }, { status: 400 });
  }
  const verifyRes = await fetch(
    process.env.TURNSTILE_VERIFY_ENDPOINT ?? "https://turnstile.masterdecker.com",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, hostname: "haltonglowlighting.ca" }),
    },
  );
  const verify = (await verifyRes.json()) as { success: boolean };
  if (!verify.success) {
    return NextResponse.json({ error: "Captcha verification failed" }, { status: 400 });
  }

  // Photo uploads
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const rawFiles = form.getAll("photos").filter((v): v is File => v instanceof File && v.size > 0);
  const files = rawFiles.slice(0, MAX_FILES).filter((f) => {
    if (f.size > MAX_FILE_SIZE) return false;
    if (!ALLOWED_MIME.has(f.type)) return false;
    return true;
  });

  const photoUrls: string[] = [];
  if (supabaseUrl && supabaseKey && files.length) {
    for (const f of files) {
      const url = await uploadPhotoToSupabase(f, supabaseUrl, supabaseKey);
      if (url) photoUrls.push(url);
    }
  }

  // Save lead via shared forms Worker
  const formsEndpoint = process.env.FORMS_SUBMIT_ENDPOINT ?? "https://forms.masterdecker.com";
  const response = await fetch(formsEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      hostname: "haltonglowlighting.ca",
      row: {
        first_name: lead.first_name,
        last_name: lead.last_name,
        email: lead.email,
        phone: lead.phone,
        address: lead.address || null,
        city: lead.city || null,
        service: lead.service,
        heard_about: lead.heard_about || null,
        message: lead.message || null,
        photo_urls: photoUrls.length ? photoUrls : null,
        status: "new",
      },
    }),
  });
  if (!response.ok) {
    console.error("[contact] Forms worker insert error:", response.status, await response.text());
  }

  await sendEmailViaResend(lead, photoUrls);

  return NextResponse.json({ success: true }, { status: 200 });
}
