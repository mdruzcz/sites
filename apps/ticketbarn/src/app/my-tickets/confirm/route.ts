import { NextResponse } from "next/server";
import { q1 } from "@/lib/db";
import { startBuyerSession } from "@/lib/buyer";

/** The link in the confirm-your-email message: marks the address confirmed and signs the buyer in. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token") || "";
  if (!/^[A-Za-z0-9]{20,64}$/.test(token)) return NextResponse.redirect(new URL("/my-tickets?confirm=bad", url));
  const row = await q1<{ id: string }>(
    "update ticketbarn_buyers set email_verified_at = coalesce(email_verified_at, now()), verify_token = null where verify_token = $1 returning id",
    [token],
  );
  if (!row) return NextResponse.redirect(new URL("/my-tickets?confirm=bad", url));
  await startBuyerSession(row.id);
  return NextResponse.redirect(new URL("/my-tickets?confirm=ok", url));
}
