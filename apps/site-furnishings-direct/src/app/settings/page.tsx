import type { Metadata } from "next";
import { Breadcrumbs, CtaBand, Headline, SettingTile } from "@/components/ui";
import { settings } from "@/lib/content";
import { breadcrumbLd, JsonLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = pageMeta({
  title: "Shop Site Furnishings by Setting",
  description: "Shop commercial site furnishings by setting: parks, schools and campuses, commercial facilities, condos, campgrounds and outdoor dining, delivered across Canada.",
  path: "/settings",
});

const crumbs = [{ name: "Shop by Setting", path: "/settings" }];

export default function SettingsPage() {
  return (
    <>
      <section className="bg-[var(--soft)]">
        <div className="wrap pt-2">
          <Breadcrumbs items={crumbs} />
        </div>
        <div className="wrap pb-12 pt-4">
          <Headline as="h1" size="h1" title="Shop by setting" accent="Furnishings picked for your kind of site." />
          <p className="lede mt-6 max-w-2xl">Choose the setting closest to yours to see the benches, tables, receptacles and bike racks that suit it.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {settings.map((s) => (
            <SettingTile key={s.slug} s={s} />
          ))}
        </div>
      </section>
      <CtaBand />
      <JsonLd data={breadcrumbLd(crumbs)} />
    </>
  );
}
