"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

interface Photo { id: string; url: string; blur: string; alt: string }

export function MediaManager({ eventId, photos, coverUrl, max }: { eventId: string; photos: Photo[]; coverUrl: string | null; max: number }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const api = `/api/dashboard/events/${eventId}/media`;

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    for (const file of Array.from(files).slice(0, max - photos.length)) {
      setBusy(`Uploading ${file.name}...`);
      const fd = new FormData();
      fd.set("file", file);
      const res = await fetch(api, { method: "POST", body: fd }).catch(() => null);
      if (!res?.ok) { setError((await res?.json().catch(() => null))?.error || "Upload failed. Please try again."); break; }
    }
    setBusy("");
    if (input.current) input.current.value = "";
    router.refresh();
  }
  async function act(op: "cover" | "delete", mediaId: string) {
    setBusy(op === "cover" ? "Saving..." : "Removing...");
    await fetch(api, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op, mediaId }) }).catch(() => null);
    setBusy("");
    router.refresh();
  }

  return (
    <section className="card p-5">
      <h2 className="text-lg font-bold">Photos</h2>
      <p className="mt-1 text-sm text-muted">The cover photo leads your event page and share previews. The rest appear as a gallery. Up to {max} photos, landscape works best. Without a photo we show the cover art you pick below.</p>
      {photos.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((p) => (
            <li key={p.id} className={`overflow-hidden rounded-xl border-2 ${p.url === coverUrl ? "border-accent" : "border-line"}`}>
              <div className="relative aspect-[16/10]">
                <Image src={p.url} alt={p.alt} fill sizes="(max-width: 640px) 50vw, 240px" placeholder={p.blur ? "blur" : "empty"} blurDataURL={p.blur || undefined} className="object-cover" />
                {p.url === coverUrl && <span className="chip absolute left-2 top-2 !bg-accent !text-white">Cover</span>}
              </div>
              <div className="flex">
                {p.url !== coverUrl && <button type="button" disabled={!!busy} onClick={() => act("cover", p.id)} className="min-h-[44px] flex-1 text-sm font-bold text-accent hover:bg-accent-soft">Make cover</button>}
                <button type="button" disabled={!!busy} onClick={() => act("delete", p.id)} className="min-h-[44px] flex-1 text-sm font-bold text-muted hover:bg-page">Remove</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple className="sr-only" id="photo-input" onChange={(e) => upload(e.target.files)} />
      <label htmlFor="photo-input" className={`btn btn-ghost mt-4 cursor-pointer ${busy || photos.length >= max ? "pointer-events-none opacity-50" : ""}`}>{busy || (photos.length >= max ? "Photo limit reached" : "Add photos")}</label>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-accent">{error}</p>}
    </section>
  );
}
