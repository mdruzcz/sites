import { NextResponse } from "next/server";
import { currentOrganizer } from "@/lib/auth";
import { onboardingUrl } from "@/lib/connect";
import { siteUrl } from "@/lib/site";

/** Settings "Connect with Stripe" / "Finish setting up" button: off to Stripe's own onboarding. */
export async function POST() {
  const org = await currentOrganizer();
  if (!org) return NextResponse.redirect(`${siteUrl()}/login`, 303);
  try {
    return NextResponse.redirect(await onboardingUrl(org), 303);
  } catch (e) {
    console.error("[connect] start failed", e);
    return NextResponse.redirect(`${siteUrl()}/dashboard/settings?stripe=error#get-paid`, 303);
  }
}
