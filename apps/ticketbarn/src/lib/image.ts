import "server-only";
import sharp from "sharp";

/**
 * Normalise a photo to a JPEG no wider than 2000px (never AVIF: the Next image optimizer
 * cannot re-encode an AVIF master) and make a tiny blur placeholder for it.
 */
export async function processImage(input: Buffer): Promise<{ jpeg: Buffer; blur: string; width: number; height: number }> {
  const img = sharp(input, { failOn: "error" }).rotate();
  const { data, info } = await img.clone().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 84, mozjpeg: true }).toBuffer({ resolveWithObject: true });
  const tiny = await img.clone().resize(16, 16, { fit: "inside" }).jpeg({ quality: 50 }).toBuffer();
  return { jpeg: data, blur: `data:image/jpeg;base64,${tiny.toString("base64")}`, width: info.width, height: info.height };
}
