import "server-only";
import { scryptSync, randomBytes } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import type { Db } from "./db";
import { randomCode, zonedToUtc, dayKey } from "./util";
import { computeTotals, type FeeMode } from "./fees";
import { processImage } from "./image";
import { storeJpeg } from "./media";

/** Local testing only: every seeded account uses this one simple password. */
export const TEST_PASSWORD = "test1234";
export const DEMO_LOGIN = { email: "organizer@ticketbarn.ca", password: TEST_PASSWORD };
/** Second demo organizer (the real-photo light show listing), Ticketbarn staff for /admin, and a ticket buyer. */
export const LIGHTS_LOGIN = { email: "lights@ticketbarn.ca", password: TEST_PASSWORD };
export const ADMIN_LOGIN = { email: "staff@ticketbarn.ca", password: TEST_PASSWORD };
export const BUYER_LOGIN = { email: "buyer@ticketbarn.ca", password: TEST_PASSWORD };
/** Team members of the demo organizer: a gate scanner and a box office seller. */
export const GATE_LOGIN = { email: "gate@ticketbarn.ca", password: TEST_PASSWORD };
export const BOXOFFICE_LOGIN = { email: "boxoffice@ticketbarn.ca", password: TEST_PASSWORD };
export const TEST_LOGINS = [
  { role: "Ticketbarn staff", what: "Platform console: every organizer, Stripe status, sales, contact messages", email: ADMIN_LOGIN.email, start: "/login", lands: "/admin" },
  { role: "Organizer (demo events)", what: "Light trail, fireworks night and a free skate, with sample sales", email: DEMO_LOGIN.email, start: "/login", lands: "/dashboard" },
  { role: "Organizer (light show)", what: "The Blenheim light show sample listing with real photos", email: LIGHTS_LOGIN.email, start: "/login", lands: "/dashboard" },
  { role: "Gate staff", what: "Scans tickets for Glow Valley events. Sees check-in counts only", email: GATE_LOGIN.email, start: "/staff/login", lands: "/staff" },
  { role: "Box office staff", what: "Sells and scans at the gate. Sees only their own shift totals", email: BOXOFFICE_LOGIN.email, start: "/staff/login", lands: "/staff" },
  { role: "Ticket buyer", what: "Sees every ticket bought with buyer@ticketbarn.ca", email: BUYER_LOGIN.email, start: "/my-tickets", lands: "/my-tickets" },
];

/** Real photos from Blenheim, Ontario, with lighting by Ontario Light Shows, used on the sample listing (12 max). */
const SHOW_PHOTOS: [string, string][] = [
  ["blenheim-aerial-tunnel", "Aerial view of the park at night at the Blenheim Festival of Lights in Blenheim, Ontario, with a walk-through light tunnel, lighting by Ontario Light Shows"],
  ["blenheim-tunnel-gold", "Visitors walking through a warm gold tunnel of lights at the Blenheim Festival of Lights, lighting by Ontario Light Shows"],
  ["blenheim-crowd-mega-trees", "Crowd gathered among glowing mega trees at the Blenheim Festival of Lights in Blenheim, Ontario"],
  ["blenheim-snowflake-tree", "Mega tree and lit snowflakes at the Blenheim Festival of Lights, lighting by Ontario Light Shows"],
  ["blenheim-tunnel-families", "Families walking through the light tunnel at the Blenheim Festival of Lights in Blenheim, Ontario"],
  ["blenheim-green-tree", "Green-lit mega tree above the crowd at the Blenheim Festival of Lights, lighting by Ontario Light Shows"],
  ["blenheim-gold-arch", "Gold arch of lights at the Blenheim Festival of Lights in Blenheim, Ontario"],
  ["blenheim-aerial-park", "Aerial night view of the lit park at the Blenheim Festival of Lights, lighting by Ontario Light Shows"],
  ["crowd-rainbow-tree", "Crowd gathered around a rainbow-lit mega tree at the music-synced Christmas light show in Blenheim, Ontario"],
  ["show-blue-mega-trees", "Two mega trees glowing blue beside the park pavilion at the Blenheim Christmas light show by Ontario Light Shows"],
  ["park-giant-ornament", "Giant walk-in Christmas ornament lit up in the park at the Blenheim light show"],
  ["show-multicolour-snow", "Multicolour lights on a snowy night at the Blenheim Christmas light show by Ontario Light Shows"],
];
const BUYERS = ["Avery Clarke", "Jordan Tremblay", "Priya Shah", "Liam O'Connor", "Mei Lin", "Noah Bergeron", "Sofia Rossi", "Ethan Wright", "Hannah Kowalski", "Lucas Martin", "Olivia Chen", "Daniel Singh", "Emma Fraser", "Owen Bouchard", "Grace Thompson", "Marcus Bell", "Chloe Nguyen", "Ben Fletcher", "Ruth Jansen", "Sam Okafor"];
const TZ = "America/Toronto";

function hash(pw: string): string {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${scryptSync(pw, salt, 64).toString("hex")}`;
}
/** A simulated Stripe Connect account (test mode): connected, can take payments, Stripe pays out weekly. */
function testStripe(): string[] {
  return ["acct_test_" + randomCode(12).toLowerCase()];
}
const STRIPE_SQL = "update ticketbarn_organizers set payout_mode = 'direct', stripe_account_id = $2, stripe_charges_enabled = true, stripe_payouts_enabled = true, stripe_details_submitted = true, stripe_connected_at = now() where id = $1";
function dayPlus(n: number): string {
  return dayKey(new Date(Date.now() + n * 86400000), TZ);
}

/** Local database only: demo organizers, events and sample sales so there is something to click through. */
export async function seedIfEmpty(db: Db): Promise<void> {
  const [{ n }] = await db.q<{ n: number }>("select count(*)::int as n from ticketbarn_organizers");
  if (n > 0) return;
  await db.tx(async (t) => {
    const [org] = await t<{ id: string }>(
      "insert into ticketbarn_organizers (email, password_hash, name, slug, bio, contact_email, contact_phone) values ($1,$2,$3,$4,$5,$6,$7) returning id",
      [DEMO_LOGIN.email, hash(DEMO_LOGIN.password), "Glow Valley Events (demo)", "glow-valley-events", "A fictional organizer used to demonstrate Ticketbarn: a light trail through the woods, a fireworks night and a skate under the lights. Nothing on these demo pages is a real event.", "hello@example.com", "519-555-0142"],
    );
    await t(STRIPE_SQL, [org.id, ...testStripe()]);
    const event = async (e: Record<string, unknown>, ownerId: string = org.id) => {
      const cols = Object.keys(e);
      const [row] = await t<{ id: string }>(
        `insert into ticketbarn_events (organizer_id, scan_token, status, ${cols.join(",")}) values ($1,$2,'published',${cols.map((_, i) => `$${i + 3}`).join(",")}) returning id`,
        [ownerId, randomCode(20), ...cols.map((c) => (c === "faqs" || c === "questions" ? JSON.stringify(e[c]) : e[c]))],
      );
      return row.id;
    };
    const type = async (eventId: string, sort: number, x: Record<string, unknown>): Promise<string> => {
      const cols = Object.keys(x);
      const [row] = await t<{ id: string }>(`insert into ticketbarn_ticket_types (event_id, sort, ${cols.join(",")}) values ($1,$2,${cols.map((_, i) => "$" + (i + 3)).join(",")}) returning id`, [eventId, sort, ...Object.values(x)]);
      return row.id;
    };
    const slot = async (eventId: string, date: string, time: string, capacity: number, mins = 0): Promise<string> => {
      const start = zonedToUtc(date, time, TZ);
      const [row] = await t<{ id: string }>("insert into ticketbarn_sessions (event_id, starts_at, ends_at, capacity) values ($1,$2,$3,$4) returning id", [eventId, start.toISOString(), mins ? new Date(start.getTime() + mins * 60000).toISOString() : null, capacity]);
      return row.id;
    };
    // Sample sales so the reports, payouts and statements have something in them. Repeatable, not random.
    let seedN = 7;
    const rnd = (n: number) => {
      // mulberry32: small, well-mixed and exact in 32-bit integer maths.
      seedN = (seedN + 0x6d2b79f5) | 0;
      let x = Math.imul(seedN ^ (seedN >>> 15), 1 | seedN);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) % n;
    };
    const sale = async (o: { eventId: string; sessionId: string | null; feeMode: FeeMode; taxBp: number; lines: { typeId: string; price: number; qty: number }[]; daysAgo: number; source?: string | null; channel?: "online" | "door" | "comp"; refundAfterDays?: number; answers?: Record<string, string>; buyer?: { name: string; email: string } }) => {
      const tt = computeTotals(o.lines.map((l) => ({ priceCents: l.price, qty: l.qty })), { feeMode: o.feeMode, taxBp: o.taxBp });
      const door = o.channel === "door";
      const name = o.buyer?.name ?? BUYERS[rnd(BUYERS.length)];
      const paidAt = new Date(Date.now() - o.daysAgo * 86400000 - rnd(600) * 60000);
      const refundedAt = o.refundAfterDays !== undefined ? new Date(Math.min(Date.now() - 3600000, paidAt.getTime() + o.refundAfterDays * 86400000)) : null;
      const total = door ? tt.subtotalCents + tt.taxCents : tt.totalCents;
      const [ord] = await t<{ id: string }>(
        `insert into ticketbarn_orders (ref, access_token, event_id, session_id, status, buyer_name, buyer_email, subtotal_cents, tax_cents, buyer_fee_cents, total_cents, platform_fee_cents, processing_fee_cents, payout_cents,
           payment_provider, payment_ref, expires_at, paid_at, refunded_at, created_at, channel, source, answers, refund_reason)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$17,$18,$17,$19,$20,$21::jsonb,$22) returning id`,
        ["TB-" + randomCode(6), randomCode(24), o.eventId, o.sessionId, refundedAt ? "refunded" : "paid", name, o.buyer?.email ?? name.toLowerCase().replace(/[^a-z]+/g, ".") + "@example.com",
          tt.subtotalCents, tt.taxCents, door ? 0 : tt.buyerFeeCents, total, door ? 0 : tt.platformFeeCents, door ? 0 : tt.processingFeeCents, door ? total : tt.payoutCents,
          door ? "cash" : tt.totalCents === 0 ? "free" : "test", door ? null : "sample", paidAt.toISOString(), refundedAt?.toISOString() ?? null, o.channel ?? "online", o.source ?? null, JSON.stringify(o.answers ?? {}), refundedAt ? "Could not attend (sample)" : null],
      );
      for (const l of o.lines) {
        await t("insert into ticketbarn_order_items (order_id, ticket_type_id, session_id, qty, unit_price_cents) values ($1,$2,$3,$4,$5)", [ord.id, l.typeId, o.sessionId, l.qty, l.price]);
        for (let i = 0; i < l.qty; i++) await t("insert into ticketbarn_tickets (code, order_id, event_id, session_id, ticket_type_id, status) values ($1,$2,$3,$4,$5,$6)", [randomCode(12), ord.id, o.eventId, o.sessionId, l.typeId, refundedAt ? "void" : "valid"]);
      }
      return ord.id;
    };

    // 1. Timed entry over many nights, with passes and an add-on.
    const trail = await event({
      slug: "glow-valley-light-trail", title: "Glow Valley Light Trail", tagline: "A one-kilometre walk through 60,000 lights in the woods, with fire tables and hot cider.",
      description: "Bundle up and follow the lights through the forest. The trail takes about 45 minutes at an easy pace, passes through a 40-metre tunnel of lights and ends at the warming fires, where the cider is hot.\n\nPick an entry time when you book. Once you are in, stay as long as you like until the trail closes at 9:30 PM.",
      category: "Light Trail", venue_name: "Glow Valley (demo venue)", address: "1482 Concession Road 6", city: "Thamesford", province: "ON", theme: "winter", fee_mode: "pass", tax_bp: 1300,
      refund_policy: "Plans change. Move your tickets to another night for free up to 2 hours before your entry time. If we close for weather, you get a full refund automatically.",
      important_info: "Parking is free.\nThe trail is packed gravel and snow: fine for sturdy strollers, harder for wheelchairs after a snowfall. Call ahead and we will help.\nDogs on a leash are welcome.\nChildren 2 and under are free and do not need a ticket.",
      faqs: [
        { q: "What if it snows or rains?", a: "We run in snow and light rain. If we have to close for safety you are refunded in full, automatically." },
        { q: "Can I arrive late?", a: "Your entry time is a 30-minute window. If you miss it, come to the gate and we will fit you into the next slot with room." },
        { q: "Do I need to print my tickets?", a: "No. Show the QR code on your phone." },
        { q: "What is a fire table?", a: "A private table with its own fire for up to six people, reserved for 90 minutes from your entry time. Trail tickets are sold separately." },
        { q: "Is the trail lit the whole way?", a: "Yes. Every metre of the path is lit, and staff with flashlights are posted at the turns." },
      ],
    });
    const tAdult = await type(trail, 1, { name: "Adult", description: "Ages 13 and up", price_cents: 2200 });
    const tChild = await type(trail, 2, { name: "Child", description: "Ages 3 to 12. Under 3 free.", price_cents: 1400 });
    const tFamily = await type(trail, 3, { name: "Family 4-Pack", description: "Any four people. Saves $8.", price_cents: 6400, admits: 4 });
    await type(trail, 4, { name: "Season Pass", description: "Unlimited visits all season for one person. No time slot needed.", kind: "pass", price_cents: 8500 });
    await type(trail, 5, { name: "Private Fire Table", description: "Seats up to 6, yours for 90 minutes. Trail tickets not included.", kind: "addon", price_cents: 4500, counts_capacity: false, per_session_limit: 3, max_per_order: 2 });
    const trailSlots: string[] = [];
    for (let d = 0; d < 45; d++) {
      const date = dayPlus(d);
      const dow = new Date(date + "T12:00:00Z").getUTCDay();
      if (dow >= 1 && dow <= 3) continue; // Thursday to Sunday only
      for (const time of ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30"]) trailSlots.push(await slot(trail, date, time, 60, 30));
    }
    await t("update ticketbarn_events set questions = $2::jsonb where id = $1", [trail, JSON.stringify([
      { id: "HEARD1", label: "How did you hear about us?", type: "select", required: false, options: ["Facebook or Instagram", "A friend or family", "Road sign", "Radio", "Other"] },
      { id: "ACCESS", label: "Anything we should know to make your visit easier?", type: "text", required: false, options: [] },
    ])]);
    await t("insert into ticketbarn_tracking_links (event_id, code, label, visits) values ($1,'facebook','Facebook page',412), ($1,'newsletter','Email newsletter',168), ($1,'poster','Printed poster QR',57)", [trail]);
    // About three weeks of sample sales for nights in the first two weeks.
    const heard = ["Facebook or Instagram", "A friend or family", "Road sign", "Radio"];
    for (let i = 0; i < 46; i++) {
      const pick = rnd(3);
      const lines = pick === 0 ? [{ typeId: tFamily, price: 6400, qty: 1 }] : pick === 1 ? [{ typeId: tAdult, price: 2200, qty: 2 }] : [{ typeId: tAdult, price: 2200, qty: 2 }, { typeId: tChild, price: 1400, qty: 1 + rnd(3) }];
      const src = [null, null, "facebook", "facebook", "newsletter", "poster", "embed"][rnd(7)];
      await sale({ eventId: trail, sessionId: trailSlots[rnd(Math.min(64, trailSlots.length))], feeMode: "pass", taxBp: 1300, lines, daysAgo: rnd(23), source: src, refundAfterDays: i % 15 === 4 ? 2 : undefined, answers: { HEARD1: heard[rnd(4)] } });
    }
    for (let i = 0; i < 4; i++) await sale({ eventId: trail, sessionId: trailSlots[rnd(8)], feeMode: "pass", taxBp: 1300, lines: [{ typeId: tAdult, price: 2200, qty: 2 }], daysAgo: rnd(6), channel: "door" });
    await t("insert into ticketbarn_promo_codes (event_id, code, kind, value) values ($1,'EARLYBIRD','percent',15), ($1,'NEIGHBOUR','fixed',500)", [trail]);

    // 2. One night, organizer absorbs the fees, price tiers and a limited VIP.
    const night = await event({
      slug: "winter-lights-fireworks", title: "Winter Lights & Fireworks Night", tagline: "The whole trail lit up, live music by the fire and fireworks at 9.",
      description: "One night only. The light trail opens at 6:00 PM with live acoustic music at the warming fires, a hot chocolate bar and the food trucks by the gate. At 9:00 PM everyone gathers in the meadow for a 15-minute fireworks show over the lights.\n\nOne ticket covers the trail, the music and the fireworks. Kids 2 and under are free.",
      category: "Festival of Lights", venue_name: "Glow Valley (demo venue)", address: "1482 Concession Road 6", city: "Thamesford", province: "ON", theme: "barn", fee_mode: "absorb", tax_bp: 0,
      refund_policy: "Refunds up to 7 days before the night. After that, tickets can be sent to a friend. If the fireworks are cancelled for wind, the trail still runs and you can choose a refund.",
      important_info: "Dress warmly: everything is outdoors.\nFree parking in the east field, shuttles every 10 minutes.\nNo personal fireworks or sparklers.",
      faqs: [{ q: "Where is the best place to watch the fireworks?", a: "The meadow at the end of the trail. Staff will guide everyone there from 8:40 PM." }, { q: "Is the price really the price?", a: "Yes. The organizer covers the ticketing fees on this event, so what you see is what you pay." }],
    });
    await type(night, 0, { name: "Early Bird", description: "Same ticket, lower price, for a limited time.", price_cents: 2800, quantity_total: 60, sales_end: new Date(Date.now() + 5 * 86400000).toISOString() });
    const tGa = await type(night, 1, { name: "General Admission", price_cents: 3500 });
    await type(night, 2, { name: "Warming Tent VIP", description: "Heated tent by the meadow, reserved seating for the fireworks and two hot drinks. Only 40 sold.", price_cents: 6000, quantity_total: 40, max_per_order: 6 });
    await type(night, 3, { name: "Final Week Price", description: "For anyone deciding late.", price_cents: 4000, sales_start: new Date(Date.now() + 9 * 86400000).toISOString() });
    const nightSlot = await slot(night, dayPlus(16), "18:00", 250, 240);
    for (let i = 0; i < 14; i++) await sale({ eventId: night, sessionId: nightSlot, feeMode: "absorb", taxBp: 0, lines: [{ typeId: tGa, price: 3500, qty: 2 + rnd(3) }], daysAgo: rnd(20), source: rnd(2) ? "facebook" : null });

    // 3. Free event: no fees at all.
    const skate = await event({
      slug: "skate-under-the-lights", title: "Skate Under the Lights", tagline: "Free evening skating on the pond under 10,000 string lights, with a bonfire and hot chocolate.",
      description: "Our thank-you to the community. The pond is ringed with string lights and there is music on the speakers. Bring your own skates and a helmet. Tickets are free, we just need a head count for each session.",
      category: "Skating", venue_name: "Glow Valley pond (demo venue)", address: "1482 Concession Road 6", city: "Thamesford", province: "ON", theme: "meadow", fee_mode: "pass", tax_bp: 0,
      refund_policy: "Free event. If you cannot come, please cancel so someone else can have your spot.",
      important_info: "Helmets required for kids under 12.\nIf the ice is not safe we will email everyone the day before.",
      faqs: [{ q: "Does a free ticket cost anything?", a: "No. Free tickets have no fees for you or for the organizer." }],
      waiver_text: "Pond skating is an outdoor activity on natural ice and carries a risk of falls and injury. By booking, you confirm that everyone in your group skates at their own risk, that children will be supervised by an adult at all times, and that helmets will be worn by skaters under 12.",
    });
    const skater = await type(skate, 1, { name: "Skater", description: "One per person on the ice", price_cents: 0, max_per_order: 8 });
    const skateSlot = await slot(skate, dayPlus(24), "18:00", 80, 90);
    await slot(skate, dayPlus(24), "19:30", 80, 90);

    // 4. A second organizer: the light show listing with real photos (a sample listing, not on sale for real).
    const [lights] = await t<{ id: string }>(
      "insert into ticketbarn_organizers (email, password_hash, name, slug, bio, contact_email, website) values ($1,$2,$3,$4,$5,$6,$7) returning id",
      [LIGHTS_LOGIN.email, hash(LIGHTS_LOGIN.password), "Ontario Light Shows (sample listing)", "ontario-light-shows", "Music-synced Christmas light shows built from thousands of programmed pixels. The photos are from the Blenheim Festival of Lights in Blenheim, Ontario, lit by Ontario Light Shows. This page is a sample listing to show how an organizer page looks on Ticketbarn.", "hello@example.com", "https://ontariolightshows.ca"],
    );
    await t(STRIPE_SQL, [lights.id, ...testStripe()]);
    const show = await event({
      slug: "blenheim-christmas-light-show", title: "Blenheim Christmas Light Show", tagline: "Mega trees, a tunnel of lights and a full show set to music, every night.",
      description: "Thousands of programmed lights dance to a holiday soundtrack in the heart of Blenheim. Walk the park, stand under the mega trees, pass through the gold light tunnel and step inside the giant ornament for a photo.\n\nThe full show runs about 25 minutes and repeats through the evening. Pick an entry time so the park never feels crowded.\n\nSample listing: the dates, times and prices here are placeholders for demonstration.",
      category: "Light Show", venue_name: "Blenheim town park", address: "", city: "Blenheim", province: "ON", theme: "night", fee_mode: "pass", tax_bp: 1300,
      refund_policy: "Move your tickets to another night for free up to 2 hours before your entry time. If a night is cancelled for weather, everyone is refunded in full automatically.",
      important_info: "Dress for the weather: the whole show is outdoors.\nPaths are paved and stroller friendly.\nStreet parking nearby is free in the evening.\nChildren 2 and under are free and do not need a ticket.",
      faqs: [
        { q: "How long should we plan to stay?", a: "Most families stay 45 minutes to an hour. The music show itself is about 25 minutes and repeats." },
        { q: "What happens in bad weather?", a: "The show runs in snow and light rain. If a night is cancelled you get an email and a full refund without having to ask." },
        { q: "Can we come on a different night than we booked?", a: "Yes. Open your order from your confirmation email and pick a new date or time, up to 2 hours before entry." },
      ],
      questions: [{ id: "GROUP1", label: "Is anyone in your group using a wheelchair or mobility aid?", type: "checkbox", required: false, options: [] }],
    }, lights.id);
    const sAdult = await type(show, 1, { name: "Adult", description: "Ages 13 and up", price_cents: 1200 });
    const sChild = await type(show, 2, { name: "Child", description: "Ages 3 to 12. Under 3 free.", price_cents: 600 });
    const sFamily = await type(show, 3, { name: "Family Pass", description: "Two adults and up to three children. Saves up to $12.", price_cents: 3000, admits: 5 });
    await type(show, 4, { name: "Hot Chocolate", description: "One cup, picked up at the pavilion.", kind: "addon", price_cents: 400, counts_capacity: false, max_per_order: 10 });
    const showSlots: string[] = [];
    let soldOut = "";
    for (let d = 0; d < 21; d++) {
      for (const time of ["18:00", "19:00", "20:00"]) {
        const small = d === 2 && time === "19:00"; // one small slot kept sold out, to show the waitlist
        const id = await slot(show, dayPlus(d), time, small ? 24 : 150, 60);
        if (small) soldOut = id; else showSlots.push(id);
      }
    }
    for (let i = 0; i < 30; i++) {
      const pick = rnd(3);
      const lines = pick === 0 ? [{ typeId: sFamily, price: 3000, qty: 1 }] : pick === 1 ? [{ typeId: sAdult, price: 1200, qty: 2 }] : [{ typeId: sAdult, price: 1200, qty: 2 }, { typeId: sChild, price: 600, qty: 2 }];
      await sale({ eventId: show, sessionId: showSlots[rnd(30)], feeMode: "pass", taxBp: 1300, lines, daysAgo: rnd(20), source: [null, "facebook", "embed"][rnd(3)], refundAfterDays: i === 9 ? 1 : undefined });
    }
    for (let i = 0; i < 6; i++) await sale({ eventId: show, sessionId: soldOut, feeMode: "pass", taxBp: 1300, lines: [{ typeId: sAdult, price: 1200, qty: 4 }], daysAgo: 3 + rnd(10) });
    await t("insert into ticketbarn_waitlist (event_id, session_id, name, email, qty) values ($1,$2,'Ruth Jansen','ruth.jansen@example.com',4), ($1,$2,'Sam Okafor','sam.okafor@example.com',2)", [show, soldOut]);
    await t("insert into ticketbarn_tracking_links (event_id, code, label, visits) values ($1,'facebook','Facebook event',236)", [show]);
    // Photos: processed from the bundled originals the same way an upload would be.
    try {
      for (const [i, [file, alt]] of SHOW_PHOTOS.entries()) {
        const img = await processImage(await fs.readFile(path.join(process.cwd(), "src", "assets", "photos", file + ".jpg")));
        const url = await storeJpeg(show, img.jpeg, t);
        await t("insert into ticketbarn_media (event_id, url, blur, width, height, alt, sort) values ($1,$2,$3,$4,$5,$6,$7)", [show, url, img.blur, img.width, img.height, alt, i]);
        if (i === 0) await t("update ticketbarn_events set cover_image = $2, cover_blur = $3 where id = $1", [show, url, img.blur]);
      }
    } catch (e) {
      console.error("[ticketbarn] could not seed photos", e);
    }

    // 5. Ticketbarn staff account for the platform console at /admin.
    await t("insert into ticketbarn_organizers (email, password_hash, name, slug, is_admin) values ($1,$2,'Ticketbarn Staff','ticketbarn-staff',true)", [ADMIN_LOGIN.email, hash(ADMIN_LOGIN.password)]);

    // 6. Gate and box office team for the demo organizer (invites already accepted).
    await t("insert into ticketbarn_staff (organizer_id, name, email, password_hash, role, can_comp) values ($1,'Sam Gate',$2,$3,'gate',false), ($1,'Robin Box Office',$4,$5,'box_office',false)",
      [org.id, GATE_LOGIN.email, hash(GATE_LOGIN.password), BOXOFFICE_LOGIN.email, hash(BOXOFFICE_LOGIN.password)]);

    // 7. A ticket buyer with a confirmed account and upcoming tickets on three events.
    const me = { name: "Taylor Test", email: BUYER_LOGIN.email };
    await t("insert into ticketbarn_buyers (email, password_hash, name, email_verified_at) values ($1,$2,$3,now())", [me.email, hash(BUYER_LOGIN.password), me.name]);
    await sale({ eventId: show, sessionId: showSlots[7], feeMode: "pass", taxBp: 1300, lines: [{ typeId: sAdult, price: 1200, qty: 2 }, { typeId: sChild, price: 600, qty: 2 }], daysAgo: 1, buyer: me });
    await sale({ eventId: trail, sessionId: trailSlots[12], feeMode: "pass", taxBp: 1300, lines: [{ typeId: tFamily, price: 6400, qty: 1 }], daysAgo: 2, buyer: me });
    await sale({ eventId: skate, sessionId: skateSlot, feeMode: "pass", taxBp: 0, lines: [{ typeId: skater, price: 0, qty: 3 }], daysAgo: 0, buyer: me });
  });
  console.log(`[ticketbarn] Seeded demo data. Every test account uses the password ${TEST_PASSWORD}: ${TEST_LOGINS.map((l) => l.email).join(", ")}`);
}
