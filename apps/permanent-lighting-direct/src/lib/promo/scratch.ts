// Christmas scratch card: the server rolls one prize per visitor and keeps it in a
// signed, httpOnly cookie. The checkout reads the same cookie, so the browser can
// never pick its own discount, and refreshing or scratching again never re-rolls.
// Prize table and end date live in SCRATCH_PROMO (lib/orders/policy.ts).

import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { SCRATCH_PROMO, isScratchPct, scratchPromoActive } from "@/lib/orders/policy";

export const SCRATCH_COOKIE = "pld_xmas_scratch";

function secret(): string {
  return process.env.SCRATCH_PROMO_SECRET || process.env.RECOVERY_LINK_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(`scratch:${payload}`).digest("base64url").slice(0, 32);
}

/** Cookie value "<pct>.<nonce>.<sig>" back to the prize, or null if missing or forged. */
export function readScratchValue(value: string | undefined | null): number | null {
  if (!value || !secret()) return null;
  const [pctRaw, nonce, sig] = value.split(".");
  if (!pctRaw || !nonce || !sig) return null;
  const want = sign(`${pctRaw}.${nonce}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(want);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const pct = Number(pctRaw);
  return isScratchPct(pct) ? pct : null;
}

function roll(): number {
  const total = SCRATCH_PROMO.prizes.reduce((n, p) => n + p.weight, 0);
  let r = randomInt(total);
  for (const p of SCRATCH_PROMO.prizes) {
    if (r < p.weight) return p.pct;
    r -= p.weight;
  }
  return SCRATCH_PROMO.prizes[0].pct;
}

/** The visitor's prize while the promo runs (null when none yet, or the promo is over). */
export async function currentScratchPct(): Promise<number | null> {
  if (!scratchPromoActive()) return null;
  const jar = await cookies();
  return readScratchValue(jar.get(SCRATCH_COOKIE)?.value);
}

/** Existing prize, or roll one and store it. Only call from a route handler (it sets a cookie). */
export async function claimScratchPct(): Promise<number | null> {
  if (!scratchPromoActive() || !secret()) return null;
  const existing = await currentScratchPct();
  if (existing != null) return existing;
  const pct = roll();
  const nonce = randomBytes(9).toString("base64url");
  const jar = await cookies();
  jar.set(SCRATCH_COOKIE, `${pct}.${nonce}.${sign(`${pct}.${nonce}`)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(new Date(SCRATCH_PROMO.endsAt).getTime() + 86_400_000)
  });
  return pct;
}
