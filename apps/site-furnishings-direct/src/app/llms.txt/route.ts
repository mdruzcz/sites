import { allFaqs, categories, collections, locations, productPath, productsIn, resources, settings } from "@/lib/content";
import { site } from "@/lib/site";

export const revalidate = 3600;

/** Plain-text summary of the site for AI assistants and answer engines. */
export function GET() {
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    "## Key facts",
    `- Office: ${site.address.street}, ${site.address.locality}, ${site.address.region} ${site.address.postalCode}, Canada.`,
    `- Phone: ${site.phone}. Email: ${site.email}. Hours: ${site.hours}.`,
    `- Listed prices are starting prices in Canadian dollars before tax and freight; freight is quoted to the delivery site; replies within ${site.responseTime}.`,
    "- Authorized Barco Products dealer. Ships to every province and territory in Canada.",
    "",
    ...categories.flatMap((c) => [
      `## ${c.title}`,
      c.intro,
      ...productsIn(c.slug).map((p) => `- [${p.name} (${p.sku})](${site.url}${productPath(p)}): ${p.short} ${p.material}.${p.capacity ? ` ${p.capacity}.` : ""} From $${p.priceFrom} CAD plus freight.`),
      "",
    ]),
    "## Shop by setting",
    ...settings.map((s) => `- [${s.name}](${site.url}/settings/${s.slug}): ${s.intro}`),
    "",
    "## Featured collections",
    ...collections.map((c) => `- [${c.name}](${site.url}/featured/${c.slug}): ${c.blurb}`),
    "",
    "## Resource center",
    ...resources.map((r) => `- [${r.title}](${site.url}/resources/${r.slug}): ${r.summary}`),
    `- [Shipping and warranty](${site.url}/resources/shipping-and-warranty)`,
    "",
    "## Delivery areas",
    ...locations.map((l) => `- [${l.city}](${site.url}/locations/${l.slug})`),
    "",
    "## Common questions",
    ...allFaqs.map((f) => `- **${f.q}** ${f.a}`),
    "",
    "## Links",
    `- [Request a quote](${site.url}/quote)`,
    `- [All products](${site.url}/products)`,
    `- [FAQ](${site.url}/faq)`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
