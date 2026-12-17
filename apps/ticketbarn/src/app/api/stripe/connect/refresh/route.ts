import { NextResponse } from "next/server";
import { currentOrganizer } from "@/lib/auth";
import { onboardingUrl } from "@/lib/connect";
import { siteUrl } from "@/lib/site";

/** Stripe sends the organizer here when an onboarding link has expired: make a fresh one. */
export async function GET() {
  const org = await currentOrganizer();
  if (!org) return NextResponse.redirect(`${siteUrl()}/login`, 303);
  try {
    return NextResponse.redirect(await onboardingUrl(org), 303);
  } catch (e) {
    console.error("[connect] refresh failed", e);
    return NextResponse.redirect(`${siteUrl()}/dashboard/settings?stripe=error#get-paid`, 303);
  }
}
