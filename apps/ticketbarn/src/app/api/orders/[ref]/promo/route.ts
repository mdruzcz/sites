import { NextResponse } from "next/server";
import { applyPromo } from "@/lib/store";
import { allow, clientIp } from "@/lib/rate";

export async function POST(req: Request, { params }: { params: Promise<{ ref: string }> }) {
  if (!allow("promo:" + clientIp(req), 20, 10 * 60 * 1000)) return NextResponse.json({ error: "Too many tries. Please wait a few minutes." }, { status: 429 });
  const { ref } = await params;
  const body = await req.json().catch(() => ({}));
  const r = await applyPromo(ref, String(body.token || ""), String(body.code || ""));
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: 400 });
  const o = r.order;
  return NextResponse.json({ promoCode: o.promo_code, discountCents: o.discount_cents, taxCents: o.tax_cents, buyerFeeCents: o.buyer_fee_cents, totalCents: o.total_cents, platformFeeCents: o.platform_fee_cents, processingFeeCents: o.processing_fee_cents });
}
