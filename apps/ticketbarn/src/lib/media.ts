import "server-only";
import { q, q1, type Sql } from "./db";
import { randomCode } from "./util";
import type { Media } from "./types";
import { processImage } from "./image";

/**
 * Event photos. The processed JPEG is stored in ticketbarn_media_files (bytea), so photos work the same
 * on this computer and on Vercel, which has no disk that survives between requests. /media/[...path]
 * serves them with a one-year immutable cache header; every upload gets a new random file name.
 * At real volume, move the bytes to Supabase Storage or Vercel Blob and keep the same /media URLs.
 */
export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
export const MAX_PHOTOS = 12;

/** Store an already processed JPEG and return its /media URL. `t` lets the seed write inside its transaction. */
export async function storeJpeg(eventId: string, jpeg: Buffer, t?: Sql): Promise<string> {
  const name = `${randomCode(16).toLowerCase()}.jpg`;
  const path = `${eventId}/${name}`;
  await (t ?? q)("insert into ticketbarn_media_files (path, content_type, bytes) values ($1, 'image/jpeg', $2)", [path, jpeg]);
  return `/media/${path}`;
}

export async function saveEventPhoto(eventId: string, input: Buffer, alt: string): Promise<Media> {
  const p = await processImage(input);
  const url = await storeJpeg(eventId, p.jpeg);
  const [row] = await q<Media>(
    "insert into ticketbarn_media (event_id, url, blur, width, height, alt, sort) values ($1,$2,$3,$4,$5,$6, coalesce((select max(sort) + 1 from ticketbarn_media where event_id = $1), 0)) returning *",
    [eventId, url, p.blur, p.width, p.height, alt.slice(0, 200)],
  );
  return row;
}

export async function listMedia(eventId: string): Promise<Media[]> {
  return q<Media>("select * from ticketbarn_media where event_id = $1 order by sort, created_at", [eventId]);
}

export async function deleteMedia(eventId: string, id: string): Promise<void> {
  const [row] = await q<Media>("delete from ticketbarn_media where id = $1 and event_id = $2 returning *", [id, eventId]);
  if (!row) return;
  await q("update ticketbarn_events set cover_image = null, cover_blur = null where id = $1 and cover_image = $2", [eventId, row.url]);
  await q("delete from ticketbarn_media_files where path = $1", [row.url.replace(/^\/media\//, "")]);
}

export async function setCover(eventId: string, id: string): Promise<void> {
  await q("update ticketbarn_events e set cover_image = m.url, cover_blur = m.blur from ticketbarn_media m where e.id = $1 and m.id = $2 and m.event_id = e.id", [eventId, id]);
}

/** Read a stored photo for the /media route. Only <uuid>/<a-z0-9>.jpg paths are accepted. */
export async function readStored(parts: string[]): Promise<Buffer | null> {
  if (parts.length !== 2 || !/^[0-9a-f-]{36}$/.test(parts[0]) || !/^[a-z0-9]{8,40}\.jpg$/.test(parts[1])) return null;
  const row = await q1<{ bytes: Uint8Array }>("select bytes from ticketbarn_media_files where path = $1", [`${parts[0]}/${parts[1]}`]);
  return row ? Buffer.from(row.bytes) : null;
}
