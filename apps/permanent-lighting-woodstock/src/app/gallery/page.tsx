import type { Metadata } from "next";
import { GalleryGrid } from "@/components/gallery-grid";
import { PageHero } from "@/components/page-hero";
import { CtaBand } from "@/components/ui";
import { galleryPhotos } from "@/lib/content";
import { breadcrumbLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  title: "Permanent Lighting Photos",
  description: `Photos of ${site.system.brand} permanent LED lighting on homes and buildings, in colour, in warm white and in daylight, from the certified installer in ${site.cityLong}.`,
  path: "/gallery",
});

export default function GalleryPage() {
  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title={<>The same system, <em>on very different buildings.</em></>}
        intro={`Photos of the ${site.system.brand} permanent lighting system on houses, outdoor living spaces and commercial buildings: in colour, in warm white, and in daylight with the lights off. Tap any photo to enlarge it.`}
        crumb={{ name: "Gallery", path: "/gallery" }}
      />
      <section className="section">
        <div className="wrap">
          <GalleryGrid items={galleryPhotos} />
        </div>
      </section>
      <CtaBand title="Picture it on your own roofline." />
      <JsonLd data={breadcrumbLd([{ name: "Gallery", path: "/gallery" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ImageGallery",
          name: `${site.name} photo gallery`,
          url: `${site.url}/gallery`,
          image: galleryPhotos.map((p) => ({ "@type": "ImageObject", contentUrl: `${site.url}${p.src}`, caption: p.alt })),
        }}
      />
    </>
  );
}
