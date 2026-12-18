import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getOrganizerBySlug, listEvents } from "@/lib/store";
import { EventCard } from "@/components/event-card";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const org = await getOrganizerBySlug((await params).slug);
  if (!org) return { title: "Organizer not found" };
  const title = `${org.name}: Events and Tickets`.slice(0, 58);
  const description = `See what ${org.name} has on sale and book in a minute. Clear prices with fees shown up front and instant mobile tickets on Ticketbarn.`.slice(0, 160);
  return { title, description, alternates: { canonical: `/o/${org.slug}` }, openGraph: { title, description, url: `/o/${org.slug}` }, twitter: { card: "summary", title, description } };
}

export default async function OrganizerPage({ params }: Props) {
  const org = await getOrganizerBySlug((await params).slug);
  if (!org) notFound();
  const events = await listEvents("e.status = 'published' and not e.hidden and e.organizer_id = $1", [org.id]);
  const upcoming = events.filter((e) => e.next_at);
  const past = events.filter((e) => !e.next_at);
  const jsonLd = { "@context": "https://schema.org", "@type": "Organization", name: org.name, description: org.bio || undefined, url: org.website || undefined, email: org.contact_email || undefined, telephone: org.contact_phone || undefined };
  return (
    <div className="wrap py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="eyebrow">Organizer</p>
      <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">{org.name}</h1>
      {org.bio && <p className="mt-4 max-w-2xl text-lg text-ink-soft">{org.bio}</p>}
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
        {org.website && <a className="py-2 text-accent underline" href={org.website} target="_blank" rel="noopener noreferrer">Website</a>}
        {org.contact_email && <a className="py-2 text-accent underline" href={`mailto:${org.contact_email}`}>{org.contact_email}</a>}
        {org.contact_phone && <a className="py-2 text-accent underline" href={`tel:${org.contact_phone}`}>{org.contact_phone}</a>}
      </p>
      <h2 className="mt-10 text-2xl font-bold">On sale now</h2>
      {upcoming.length === 0 ? <p className="mt-3 text-muted">Nothing on sale right now. Check back soon.</p> : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{upcoming.map((e) => <EventCard key={e.id} e={e} />)}</div>
      )}
      {past.length > 0 && (
        <>
          <h2 className="mt-12 text-2xl font-bold">Past events</h2>
          <div className="mt-5 grid gap-5 opacity-70 sm:grid-cols-2 lg:grid-cols-3">{past.map((e) => <EventCard key={e.id} e={e} />)}</div>
        </>
      )}
    </div>
  );
}
