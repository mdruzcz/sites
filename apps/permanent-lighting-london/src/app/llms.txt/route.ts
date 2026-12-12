import { allFaqs, articles, childrenOf } from "@/lib/content";
import { money, PRICE_ROWS } from "@/lib/pricing";
import { phoneDisplay, site } from "@/lib/site";

export const revalidate = 3600;

/** Plain-text summary of the site for AI assistants and answer engines. */
export function GET() {
  const hubs = articles.filter((a) => a.kind === "hub");
  const loose = articles.filter((a) => a.kind === "page");
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    "## Key facts",
    `- ${site.name} is the ${site.system.brand} Certified Contractor and installer for ${site.cityLong}.`,
    `- Service: ${site.serviceType.toLowerCase()} for homes and businesses.`,
    `- Serves: ${site.areaServed.join(", ")}.`,
    ...(phoneDisplay ? [`- Phone: ${phoneDisplay}.`] : []),
    ...(site.email ? [`- Email: ${site.email}.`] : []),
    `- Hours: ${site.hours}. Quote requests are answered within ${site.responseTime}.`,
    `- Lighting system: ${site.system.brand} permanent LED track lighting (${site.system.url}). RGBW LEDs, about 16 million colours plus warm white, IP67, rated to -40 C, 50,000-hour LED life.`,
    `- Control: the ${site.system.app} app for iPhone and Android.`,
    `- Warranty: ${site.system.warranty}. Financing: ${site.system.financing}.`,
    "- Most homes are installed in one day. Quotes are free.",
    "",
    "## Typical installed prices (before tax)",
    ...PRICE_ROWS.map((r) => `- ${r.feet} ft of lit roofline: ${money(r.low)} to ${money(r.high)}`),
    "",
    ...loose.flatMap((a) => [`## ${a.navLabel}`, `- [${a.h1}](${site.url}${a.path}): ${a.answer}`, ""]),
    ...hubs.flatMap((h) => [`## ${h.navLabel}`, h.answer, ...childrenOf(h.path).map((c) => `- [${c.h1}](${site.url}${c.path}): ${c.answer}`), ""]),
    "## Common questions",
    ...allFaqs.map((f) => `- **${f.q}** ${f.a}`),
    "",
    "## Links",
    `- [Request a free quote](${site.url}/contact)`,
    `- [FAQ](${site.url}/faq)`,
    `- [Photo gallery](${site.url}/gallery)`,
    `- [Return and cancellation policy](${site.url}/returns)`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
