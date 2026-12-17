import type { Metadata } from "next";
import { ownedEvent } from "@/lib/organizer";
import { DetailsForm } from "@/components/dashboard/details-form";
import { saveDetailsAction } from "../../../actions";
import { MediaManager } from "@/components/dashboard/media-manager";
import { MAX_PHOTOS, listMedia } from "@/lib/media";

export const metadata: Metadata = { title: "Event details", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function DetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { event: e } = await ownedEvent(id);
  const photos = await listMedia(e.id);
  return (
    <div className="grid max-w-3xl gap-6">
      <MediaManager eventId={e.id} coverUrl={e.cover_image} max={MAX_PHOTOS} photos={photos.map((m) => ({ id: m.id, url: m.url, blur: m.blur, alt: m.alt }))} />
      <DetailsForm
        action={saveDetailsAction}
        event={{ id: e.id, title: e.title, tagline: e.tagline, description: e.description, category: e.category, venue_name: e.venue_name, address: e.address, city: e.city, province: e.province, theme: e.theme, refund_policy: e.refund_policy, important_info: e.important_info, faqs: e.faqs, fee_mode: e.fee_mode, tax_bp: e.tax_bp }}
      />
    </div>
  );
}
