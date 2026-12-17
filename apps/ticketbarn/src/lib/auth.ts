import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { q1 } from "./db";
import { ORGANIZER_COLS, type Organizer } from "./types";

const COOKIE = "tb_session";

function secret(): Uint8Array {
  const s = process.env.AUTH_SECRET;
  if (!s && process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET is not set");
  return new TextEncoder().encode(s || "ticketbarn-local-dev-secret-not-for-production");
}

export function hashPassword(pw: string): string {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${scryptSync(pw, salt, 64).toString("hex")}`;
}
export function verifyPassword(pw: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const a = scryptSync(pw, Buffer.from(salt, "hex"), 64);
  const b = Buffer.from(hash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function startSession(organizerId: string): Promise<void> {
  const token = await new SignJWT({ sub: organizerId }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("30d").sign(secret());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
}
export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function currentOrganizer(): Promise<Organizer | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return await q1<Organizer>(`select ${ORGANIZER_COLS} from ticketbarn_organizers where id = $1`, [payload.sub]);
  } catch {
    return null;
  }
}

/** For dashboard pages: send signed-out visitors to the login page. */
export async function requireOrganizer(): Promise<Organizer> {
  const o = await currentOrganizer();
  if (!o) redirect("/login");
  return o;
}
