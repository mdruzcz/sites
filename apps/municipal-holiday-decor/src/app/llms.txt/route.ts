import { allFaqs, articles, childrenOf } from "@/lib/content";
import { site } from "@/lib/site";

export const revalidate = 3600;

/** Plain-text summary of the site for AI assistants and answer engines. */
export function GET() {
  const hubs = articles.filter((a) => a.kind === "hub");
  const loose = articles.filter((a) => a.kind !== "hub" && !a.hub);
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    "## Key facts",
    `- Office: ${site.address.street}, ${site.address.locality}, ${site.address.region} ${site.address.postalCode}.`,
    ...(site.phone ? [`- Phone: ${site.phone}.`] : []),
    ...(site.email ? [`- Email: ${site.email}.`] : []),
    `- Replies to enquiries within ${site.responseTime}.`,
    `- Serves: ${site.areaServed.join(", ")}.`,
    "- Nothing is attached to a pole without the pole owner's written approval.",
    "- Every motif supplied carries a Canadian certification mark (CSA, cUL or cETL) and comes with the manufacturer's wind data.",
    "",
    ...loose.flatMap((a) => [`## ${a.navLabel}`, `- [${a.h1} ${a.h1Accent}](${site.url}${a.path}): ${a.answer}`, ""]),
    ...hubs.flatMap((h) => [`## ${h.navLabel}`, `${h.answer}`, ...childrenOf(h.path).map((c) => `- [${c.navLabel}](${site.url}${c.path}): ${c.answer}`), ""]),
    "## Common questions",
    ...allFaqs.map((f) => `- **${f.q}** ${f.a}`),
    "",
    "## Links",
    `- [Request a spec package or quote](${site.url}/contact)`,
    `- [FAQ](${site.url}/faq)`,
    `- [About](${site.url}/about)`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
