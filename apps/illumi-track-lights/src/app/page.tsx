import { Hero, SpecStrip, WhoWeSupply, TradeReasons, KitSpecTable, ComponentShelf, SellItSection, OpenAccount, GuideList, FaqList, CounterVisit, homeFaq } from "@/components/sections/home-sections";
import { listProducts } from "@/lib/catalog";
import { kitFromPrice, kitTopPrice, kitsWithLivePrices } from "@/lib/kits";

export const revalidate = 3600;

const HOME_GUIDES = [
  "what-is-power-injection",
  "wiring-layouts-single-run-t-branch-and-multi-zone",
  "mounting-track-on-vinyl-aluminum-and-wood-soffits",
  "choosing-led-power-supply-60w-150w-300w",
  "planning-zones-and-segments-for-permanent-lighting",
  "permanent-lighting-for-commercial-buildings-and-storefronts"
];

export default async function HomePage() {
  const products = await listProducts();
  const kits = kitsWithLivePrices(products);
  const low = kitFromPrice(kits);
  const high = kitTopPrice(kits);
  const faq = homeFaq(low, high);
  const faqJsonLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <Hero />
      <SpecStrip />
      <WhoWeSupply />
      <TradeReasons />
      <KitSpecTable kits={kits} />
      <ComponentShelf />
      <SellItSection />
      <OpenAccount />
      <GuideList slugs={HOME_GUIDES} />
      <FaqList faq={faq} />
      <CounterVisit />
    </>
  );
}
