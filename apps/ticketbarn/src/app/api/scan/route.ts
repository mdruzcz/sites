import { eventByScanToken } from "@/lib/organizer";
import { scanGet, scanJson, scanPost } from "@/lib/scan";

export const dynamic = "force-dynamic";

const GONE = "This scanning link is no longer valid. Ask the organizer for the new one.";

/**
 * Door scanner API for the event's scanning link. The scan token is the only credential.
 *   POST {token, code, force, session}  -> {result, message, ticket, stats}
 *   POST {token, sync: [{code, at, force}]} -> {results, stats}   (scans made offline)
 *   GET  ?token=                         -> {stats}
 *   GET  ?token=&q=smith                 -> {tickets}
 *   GET  ?token=&manifest=1              -> {generatedAt, tickets}  (for offline checking)
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return scanJson({ error: "Bad request" }, 400);
  }
  if (!body || typeof body !== "object") return scanJson({ error: "Bad request" }, 400);
  const event = await eventByScanToken(String(body.token ?? ""));
  if (!event) return scanJson({ error: GONE }, 404);
  return scanPost(event, body, { via: "link" });
}

export async function GET(req: Request) {
  const event = await eventByScanToken(new URL(req.url).searchParams.get("token") ?? "");
  if (!event) return scanJson({ error: GONE }, 404);
  return scanGet(event, req);
}
