import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { q1 } from "@/lib/db";
import { currentOrganizer } from "@/lib/auth";
import { MAX_PHOTOS, MAX_UPLOAD_BYTES, deleteMedia, listMedia, saveEventPhoto, setCover } from "@/lib/media";
import type { EventRow } from "@/lib/types";

async function owned(id: string): Promise<EventRow | null> {
  const org = await currentOrganizer();
  if (!org || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  return q1<EventRow>("select * from ticketbarn_events where id = $1 and organizer_id = $2", [id, org.id]);
}

/** Upload one photo (multipart field "file"). The first photo becomes the cover. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const event = await owned((await params).id);
  if (!event) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a photo to upload." }, { status: 400 });
  if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type)) return NextResponse.json({ error: "Photos must be JPG, PNG, WebP or HEIC." }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return NextResponse.json({ error: "That photo is over 12 MB. Please use a smaller one." }, { status: 400 });
  const existing = await listMedia(event.id);
  if (existing.length >= MAX_PHOTOS) return NextResponse.json({ error: `An event can have up to ${MAX_PHOTOS} photos. Remove one first.` }, { status: 400 });
  try {
    const alt = String(form?.get("alt") || "").trim() || `${event.title} at ${event.venue_name || event.city} in ${event.city}, ${event.province}`;
    const media = await saveEventPhoto(event.id, Buffer.from(await file.arrayBuffer()), alt);
    if (!event.cover_image) await setCover(event.id, media.id);
    revalidatePath(`/dashboard/events/${event.id}`, "layout");
    return NextResponse.json({ media });
  } catch (e) {
    console.error("[media] upload failed", e);
    return NextResponse.json({ error: "We could not read that file as a photo." }, { status: 400 });
  }
}

/** { op: "cover" | "delete", mediaId } */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const event = await owned((await params).id);
  if (!event) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const mediaId = String(body.mediaId || "");
  if (!/^[0-9a-f-]{36}$/i.test(mediaId)) return NextResponse.json({ error: "Bad request." }, { status: 400 });
  if (body.op === "cover") await setCover(event.id, mediaId);
  else if (body.op === "delete") await deleteMedia(event.id, mediaId);
  else return NextResponse.json({ error: "Bad request." }, { status: 400 });
  revalidatePath(`/dashboard/events/${event.id}`, "layout");
  return NextResponse.json({ ok: true });
}
