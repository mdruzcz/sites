import { NextResponse } from "next/server";
import { currentOrganizer } from "@/lib/auth";
import { syncAccount } from "@/lib/connect";
import { siteUrl } from "@/lib/site";

/** Stripe sends the organizer back here after onboarding. Read the account's state and show it. */
export async function GET() {
  const org = await currentOrganizer();
  if (!org) return NextResponse.redirect(`${siteUrl()}/login`, 303);
  try {
    await syncAccount(org);
  } catch (e) {
    console.error("[connect] sync failed", e);
    return NextResponse.redirect(`${siteUrl()}/dashboard/settings?stripe=error#get-paid`, 303);
  }
  return NextResponse.redirect(`${siteUrl()}/dashboard/settings?stripe=back#get-paid`, 303);
}
