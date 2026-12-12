import {
  EMAIL_RE,
  LEAD_SITE_NAME,
  attributionLines,
  clip,
  emailLead,
  storeLeadRow,
  verifyTurnstile,
} from "@/lib/leads";
import { CHECKLIST_CONSENT_TEXT } from "@/lib/show-plan";

export const runtime = "edge";

// Short-form leads: "plan-my-show" (home page form) and "show-checklist" (popup).
// Both land in resonatelighting_quote_requests with a distinct source.
type Body = {
  kind?: string;
  website?: string; // honeypot
  token?: string;
  page?: string;
  attribution?: unknown;
  // plan-my-show
  name?: string;
  contact?: string;
  lightUp?: string;
  siteSize?: string;
  goals?: string;
  timing?: string;
  // show-checklist
  email?: string;
  consent?: boolean;
};

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  if (clip(body.website, 200)) return Response.json({ ok: true }); // bots

  const kind = body.kind === "show-checklist" ? "show-checklist" : body.kind === "plan-my-show" ? "plan-my-show" : null;
  if (!kind) return Response.json({ error: "Invalid request." }, { status: 400 });

  // Validate before spending a Turnstile check.
  let name = "";
  let email = "";
  let phone = "";
  if (kind === "plan-my-show") {
    name = clip(body.name, 200);
    const contact = clip(body.contact, 200);
    if (EMAIL_RE.test(contact)) email = contact;
    else if (contact.replace(/\D/g, "").length >= 10) phone = contact;
    if (!name || !(email || phone) || !clip(body.lightUp, 120)) {
      return Response.json(
        { error: "Please add your name, an email or phone number (with area code), and what you want to light up." },
        { status: 400 },
      );
    }
  } else {
    email = clip(body.email, 200);
    if (!EMAIL_RE.test(email)) return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
    if (body.consent !== true) {
      return Response.json({ error: "Please tick the consent box so we can email you." }, { status: 400 });
    }
  }

  const token = clip(body.token, 4000);
  if (!token) return Response.json({ error: "Please wait for the spam check to finish." }, { status: 400 });
  const captcha = await verifyTurnstile(token);
  if (captcha === "failed") {
    return Response.json({ error: "Spam check failed. Please refresh the page and try again." }, { status: 400 });
  }
  if (captcha === "unavailable") {
    return Response.json({ error: "Spam check unavailable right now." }, { status: 502 });
  }

  const page = clip(body.page, 200);
  const submittedAt = new Date().toISOString();
  const adSource = attributionLines(body.attribution);

  let row: Record<string, unknown>;
  let emailRows: [string, string][];
  let subject: string;
  let heading: string;

  if (kind === "plan-my-show") {
    const lightUp = clip(body.lightUp, 120);
    const siteSize = clip(body.siteSize, 120);
    const goals = clip(body.goals, 3000);
    const timing = clip(body.timing, 120);
    const message = [
      `What to light up: ${lightUp}`,
      siteSize ? `House / site size: ${siteSize}` : "",
      timing ? `Timing: ${timing}` : "",
      goals ? `Music & show goals: ${goals}` : "",
      page ? `Form: Plan my show (${page})` : "Form: Plan my show",
      ...adSource,
    ]
      .filter(Boolean)
      .join("\n");
    // name / phone / email are NOT NULL in the table: send "" for the one not given.
    row = {
      name,
      phone,
      email,
      venue_type: lightUp,
      package: "Plan my show (quick form)",
      message,
    };
    emailRows = [
      ["Name", name],
      ["Email", email],
      ["Phone", phone],
      ["Light up", lightUp],
      ["House / site size", siteSize],
      ["Timing", timing],
      ["Music & show goals", goals],
      ["Page", page],
      ["Ad source", adSource.slice(1).join("\n")],
    ];
    subject = `New show plan: ${lightUp} - ${name} (${LEAD_SITE_NAME})`;
    heading = `Plan my show - ${LEAD_SITE_NAME}`;
  } else {
    const message = [
      "Popup signup: show-season build checklist + kit news.",
      `Consent (CASL, express, checkbox unticked by default): "${CHECKLIST_CONSENT_TEXT}"`,
      `Consent given: ${submittedAt}${page ? ` on ${page}` : ""}`,
      ...adSource,
    ].join("\n");
    row = {
      name: "",
      phone: "",
      email,
      venue_type: "Email signup (popup)",
      package: "Show-season checklist signup",
      message,
    };
    emailRows = [
      ["Email", email],
      ["Consent", `${CHECKLIST_CONSENT_TEXT} (${submittedAt})`],
      ["Page", page],
      ["Ad source", adSource.slice(1).join("\n")],
    ];
    subject = `New email signup: ${email} (${LEAD_SITE_NAME})`;
    heading = `Show-season checklist signup - ${LEAD_SITE_NAME}`;
  }

  const stored = await storeLeadRow(row, kind);
  const emailed = await emailLead({ subject, heading, replyTo: email || undefined, rows: emailRows, stored });

  if (!stored && !emailed) {
    return Response.json({ error: "We could not save your request right now." }, { status: 502 });
  }
  return Response.json({ ok: true });
}
