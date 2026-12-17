import { scanGet, scanJson, scanPost } from "@/lib/scan";
import { currentStaff, staffCanWork } from "@/lib/staff";

export const dynamic = "force-dynamic";

const SIGNED_OUT = "You are signed out. Sign in again to keep scanning.";
const NOT_YOURS = "You are not set up to scan this event. Ask the organizer.";

/**
 * Same contract as /api/scan, for a signed-in team member. The eventId takes the place of the
 * scan token, and the member must be assigned to that event. Each scan is logged under their name.
 */
export async function POST(req: Request) {
  const staff = await currentStaff();
  if (!staff) return scanJson({ error: SIGNED_OUT }, 401);
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return scanJson({ error: "Bad request" }, 400);
  }
  if (!body || typeof body !== "object") return scanJson({ error: "Bad request" }, 400);
  const event = await staffCanWork(staff, String(body.eventId ?? ""));
  if (!event) return scanJson({ error: NOT_YOURS }, 404);
  return scanPost(event, body, { via: "staff", staffId: staff.id, label: staff.name });
}

export async function GET(req: Request) {
  const staff = await currentStaff();
  if (!staff) return scanJson({ error: SIGNED_OUT }, 401);
  const event = await staffCanWork(staff, new URL(req.url).searchParams.get("eventId") ?? "");
  if (!event) return scanJson({ error: NOT_YOURS }, 404);
  return scanGet(event, req);
}
