export interface Organizer {
  id: string; email: string; name: string; slug: string; bio: string;
  contact_email: string | null; contact_phone: string | null; website: string | null; stripe_account_id: string | null;
  is_admin: boolean;
  /** "direct" (default): paid by Stripe Connect, weekly. "weekly": staff-only fallback, Ticketbarn pays by hand. */
  payout_mode: "weekly" | "direct"; payout_email: string | null;
  stripe_charges_enabled: boolean; stripe_payouts_enabled: boolean; stripe_details_submitted: boolean; stripe_connected_at: Date | null;
}
/** Every organizer column the app reads. Keep in step with the Organizer type. */
export const ORGANIZER_COLS = "id, email, name, slug, bio, contact_email, contact_phone, website, stripe_account_id, is_admin, payout_mode, payout_email, stripe_charges_enabled, stripe_payouts_enabled, stripe_details_submitted, stripe_connected_at";
export interface Faq { q: string; a: string }
export interface Question { id: string; label: string; type: "text" | "select" | "checkbox"; required: boolean; options: string[] }
export interface Media { id: string; event_id: string; url: string; blur: string; width: number; height: number; alt: string; sort: number }
export interface EventRow {
  id: string; organizer_id: string; slug: string; title: string; tagline: string; description: string; category: string;
  venue_name: string; address: string; city: string; province: string; cover_image: string | null; theme: string;
  status: "draft" | "published" | "archived"; fee_mode: "pass" | "absorb"; tax_bp: number;
  refund_policy: string; important_info: string; faqs: Faq[]; timezone: string; scan_token: string; created_at: Date;
  cover_blur: string | null; questions: Question[]; waiver_text: string; hidden: boolean;
}
export interface SessionRow {
  id: string; event_id: string; starts_at: Date; ends_at: Date | null; capacity: number; label: string; status: "open" | "cancelled";
}
/** A session plus how many places are still free (paid orders and live holds removed). */
export interface SessionAvail extends SessionRow { remaining: number }
export interface TicketType {
  id: string; event_id: string; name: string; description: string; kind: "timed" | "pass" | "addon";
  price_cents: number; admits: number; counts_capacity: boolean; per_session_limit: number | null;
  quantity_total: number | null; max_per_order: number; sort: number; active: boolean;
  sales_start: Date | null; sales_end: Date | null;
}
export interface PromoCode {
  id: string; event_id: string; code: string; kind: "percent" | "fixed"; value: number; max_uses: number | null; expires_at: Date | null; active: boolean;
}
export interface Order {
  id: string; ref: string; access_token: string; event_id: string; session_id: string | null;
  status: "pending" | "paid" | "expired" | "cancelled" | "refunded";
  buyer_name: string; buyer_email: string; buyer_phone: string; marketing_opt_in: boolean; promo_code: string | null;
  subtotal_cents: number; discount_cents: number; tax_cents: number; buyer_fee_cents: number; total_cents: number;
  platform_fee_cents: number; processing_fee_cents: number; payout_cents: number;
  payment_provider: string | null; payment_ref: string | null; expires_at: Date; paid_at: Date | null; refunded_at: Date | null; created_at: Date;
  channel: "online" | "door" | "comp"; source: string | null; answers: Record<string, string>; waiver_accepted: boolean; refund_reason: string | null;
}
export interface OrderItem { id: string; order_id: string; ticket_type_id: string; session_id: string | null; qty: number; unit_price_cents: number; name: string; kind: TicketType["kind"]; admits: number }
export interface Ticket {
  id: string; code: string; order_id: string; event_id: string; session_id: string | null; ticket_type_id: string;
  status: "valid" | "void"; checkin_count: number; last_checkin_at: Date | null; holder_name: string | null; holder_email: string | null;
}
