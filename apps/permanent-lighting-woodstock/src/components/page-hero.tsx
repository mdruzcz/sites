import { site } from "@/lib/site";
import { Crumbs } from "./ui";

/** Heading band for pages that are not articles: FAQ, contact, gallery and the policies. */
export function PageHero({ eyebrow, title, intro, crumb }: { eyebrow: string; title: React.ReactNode; intro?: React.ReactNode; crumb: { name: string; path: string } }) {
  if (site.layout === "aurora") {
    return (
      <section className="relative overflow-hidden border-b border-[var(--line)] bg-[var(--page-2)]">
        <span className="glow" style={{ background: "var(--accent-2)", width: 460, height: 460, right: "-8%", top: "-50%" }} />
        <span className="glow" style={{ background: "var(--accent)", width: 360, height: 360, left: "-6%", bottom: "-60%" }} />
        <div className="wrap relative pb-12 pt-32 md:pb-16 md:pt-40">
          <Crumbs items={[crumb]} />
          <p className="eyebrow mb-3 mt-4">{eyebrow}</p>
          <h1 className="display max-w-4xl !text-[clamp(2rem,5vw,3.5rem)]">{title}</h1>
          {intro && <p className="lede mt-4 max-w-2xl">{intro}</p>}
        </div>
      </section>
    );
  }
  return (
    <section className="border-b border-[var(--line)] bg-[var(--page-2)]">
      <div className="wrap wrap-narrow py-10 text-center md:py-14">
        <div className="flex justify-center">
          <Crumbs items={[crumb]} />
        </div>
        <p className="eyebrow mb-3 mt-3">{eyebrow}</p>
        <h1 className="display !text-[clamp(2rem,4.6vw,3.3rem)]">{title}</h1>
        {intro && <p className="lede mx-auto mt-4 max-w-2xl">{intro}</p>}
      </div>
    </section>
  );
}
