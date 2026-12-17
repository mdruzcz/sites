import { NextResponse } from "next/server";
import { currentOrganizer } from "@/lib/auth";
import { dashboardUrl } from "@/lib/connect";
import { siteUrl } from "@/lib/site";

/** "Open your Stripe dashboard": a one-time sign-in link Stripe makes for the organizer's Express account. */
export async function POST() {
  const org = await currentOrganizer();
  if (!org) return NextResponse.redirect(`${siteUrl()}/login`, 303);
  try {
    const url = await dashboardUrl(org);
    return NextResponse.redirect(url ?? `${siteUrl()}/dashboard/settings?stripe=not-ready#get-paid`, 303);
  } catch (e) {
    console.error("[connect] dashboard link failed", e);
    return NextResponse.redirect(`${siteUrl()}/dashboard/settings?stripe=error#get-paid`, 303);
  }
}
