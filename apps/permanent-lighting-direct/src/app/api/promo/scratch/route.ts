import { NextResponse } from "next/server";
import { SCRATCH_PROMO, scratchPromoActive } from "@/lib/orders/policy";
import { claimScratchPct, currentScratchPct } from "@/lib/promo/scratch";

export const dynamic = "force-dynamic";

/** GET: the visitor's prize if they have scratched already (never rolls). */
export async function GET() {
  if (!scratchPromoActive()) return NextResponse.json({ active: false, pct: null });
  return NextResponse.json({ active: true, pct: await currentScratchPct(), endsLabel: SCRATCH_PROMO.endsLabel });
}

/** POST: scratching started. Returns the locked-in prize, rolling one the first time. */
export async function POST() {
  if (!scratchPromoActive()) return NextResponse.json({ active: false, pct: null });
  const pct = await claimScratchPct();
  if (pct == null) return NextResponse.json({ active: false, pct: null }, { status: 503 });
  return NextResponse.json({ active: true, pct, endsLabel: SCRATCH_PROMO.endsLabel });
}
