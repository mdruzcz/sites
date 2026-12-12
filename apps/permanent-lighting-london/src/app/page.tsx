import { HomeAurora } from "@/components/home-aurora";
import { HomeHearth } from "@/components/home-hearth";
import { allFaqs } from "@/lib/content";
import { faqLd, JsonLd } from "@/lib/jsonld";
import { site } from "@/lib/site";

export const revalidate = 3600;

export default function HomePage() {
  const shown = site.layout === "aurora" ? 6 : 7;
  return (
    <>
      {site.layout === "aurora" ? <HomeAurora /> : <HomeHearth />}
      <JsonLd data={faqLd(allFaqs.slice(0, shown))} />
    </>
  );
}
