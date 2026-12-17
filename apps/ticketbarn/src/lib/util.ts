/** Small helpers that are safe on both server and client. */

export function slugify(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "event";
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I
export function randomCode(len: number): string {
  const bytes = new Uint8Array(len);
  globalThis.crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < len; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

/** "2026-12-19" + "17:30" in a named zone -> the UTC instant. */
export function zonedToUtc(date: string, time: string, tz: string): Date {
  const guess = new Date(`${date}T${time}:00Z`);
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(guess);
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const shown = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return new Date(guess.getTime() - (shown - guess.getTime()));
}

/** Calendar day (YYYY-MM-DD) of an instant in a zone. */
export function dayKey(d: Date | string, tz: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(d));
}
export function fmtTime(d: Date | string, tz: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(d)).replace(/\./g, "").toUpperCase();
}
export function fmtDate(d: Date | string, tz: string, long = true): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, weekday: long ? "long" : "short", month: long ? "long" : "short", day: "numeric", year: long ? "numeric" : undefined }).format(new Date(d));
}
export function fmtDateTime(d: Date | string, tz: string): string {
  return `${fmtDate(d, tz, false)}, ${fmtTime(d, tz)}`;
}

export function isEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
}
export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Value for an <input type="datetime-local"> showing an instant in a named zone. */
export function toLocalInput(d: Date | string | null | undefined, tz: string): string {
  if (!d) return "";
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(d));
  const g = (t: string) => parts.find((x) => x.type === t)!.value;
  return `${g("year")}-${g("month")}-${g("day")}T${g("hour")}:${g("minute")}`;
}
/** Parse a datetime-local value typed in a named zone. Returns null when empty or malformed. */
export function fromLocalInput(v: string, tz: string): Date | null {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(v);
  return m ? zonedToUtc(m[1], m[2], tz) : null;
}
/** "in 3 days", "in 5 hours", "tomorrow" for a future instant. */
export function untilLabel(d: Date | string): string {
  const ms = new Date(d).getTime() - Date.now();
  if (ms <= 0) return "now";
  const h = ms / 3600000;
  if (h < 1) return "in under an hour";
  if (h < 24) return `in ${Math.round(h)} hour${Math.round(h) === 1 ? "" : "s"}`;
  const days = Math.round(h / 24);
  return days === 1 ? "tomorrow" : `in ${days} days`;
}

/** The instant n days from now, as an ISO string. */
export function isoInDays(n: number): string {
  return new Date(Date.now() + n * 86400000).toISOString();
}

/** Today as YYYY-MM-DD in a named zone. */
export function todayKey(tz: string): string {
  return dayKey(new Date(), tz);
}
