import { readStored } from "@/lib/media";

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const file = await readStored((await params).path);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" } });
}
