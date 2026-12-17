import type { Metadata } from "next";

/** Standard metadata for a content page. The root layout adds " | Ticketbarn" to the title. */
export function pageMeta(title: string, description: string, path: string, image?: string): Metadata {
  const full = `${title} | Ticketbarn`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: full, description, url: path, type: "website", siteName: "Ticketbarn", locale: "en_CA", images: image ? [image] : undefined },
    twitter: { card: "summary_large_image", title: full, description, images: image ? [image] : undefined },
  };
}
