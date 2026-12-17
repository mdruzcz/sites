import { NextResponse } from "next/server";
import { q } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { allow, clientIp } from "@/lib/rate";
import { siteUrl } from "@/lib/site";
import { esc, isEmail } from "@/lib/util";

/** Emails the buyer links to their own orders. The response never says whether any were found. */
export async function POST(req: Request) {
  if (!allow("find:" + clientIp(req), 5, 10 * 60 * 1000)) return NextResponse.json({ error: "Too many tries. Please wait a few minutes." }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  if (!isEmail(email)) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  const orders = await q<{ ref: string; access_token: string; title: string }>(
    "select o.ref, o.access_token, e.title from ticketbarn_orders o join ticketbarn_events e on e.id = o.event_id where lower(o.buyer_email) = $1 and o.status = 'paid' order by o.paid_at desc limit 20",
    [email],
  );
  if (orders.length) {
    const list = orders.map((o) => `<li style="margin:8px 0"><a href="${siteUrl()}/order/${o.ref}?t=${o.access_token}">${esc(o.title)} (order ${o.ref})</a></li>`).join("");
    await sendEmail(email, "Your Ticketbarn tickets", `<div style="font-family:system-ui,Arial,sans-serif"><h1 style="font-size:22px">Your tickets</h1><ul>${list}</ul><p style="color:#7a6a5f;font-size:13px">If you did not ask for this, you can ignore it.</p></div>`);
  }
  return NextResponse.json({ ok: true });
}
