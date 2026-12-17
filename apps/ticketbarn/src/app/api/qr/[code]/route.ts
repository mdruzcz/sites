import QRCode from "qrcode";

/** QR image for one ticket. The QR holds only the ticket code. */
export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const code = (await params).code.replace(/\.svg$/, "").toUpperCase();
  if (!/^[A-Z0-9]{8,20}$/.test(code)) return new Response("Not found", { status: 404 });
  const svg = await QRCode.toString(code, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#231a15", light: "#ffffff" } });
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=31536000, immutable" } });
}
