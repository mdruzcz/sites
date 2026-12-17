import type { FeeMode } from "@/lib/fees";

type Pair = [title: string, text: string];

export interface UseCase {
  slug: string;
  /** Short label for menus and the footer. */
  nav: string;
  /** Metadata title; the layout adds " | Ticketbarn". */
  title: string;
  /** Metadata description, 150 to 160 characters. */
  description: string;
  h1: string;
  /** One line for the /for index card. */
  card: string;
  intro: string[];
  problemsTitle: string;
  problems: Pair[];
  solutionsTitle: string;
  solutions: Pair[];
  /** A worked order, priced by computeTotals() on the page so the numbers can never drift. */
  example: { heading: string; setup: string; lines: { name: string; priceCents: number; qty: number }[]; feeMode: FeeMode; taxBp: number; note: string };
  /** An honest note on what Ticketbarn does not do for this kind of event. */
  limits?: { heading: string; text: string };
  faqs: Pair[];
  cta: Pair;
}

export const USE_CASES: UseCase[] = [
  {
    slug: "light-shows-and-holiday-trails",
    nav: "Light shows and light trails",
    title: "Ticketing for Light Shows and Light Trails",
    description: "Sell timed-entry tickets for a Christmas light show, light trail or tunnel in Ontario. Entry times, weather cancellations and phone scanning for $1 a ticket.",
    h1: "Ticketing for light shows and light trails",
    card: "Timed entry, weather nights and a gate that keeps moving in the dark and the cold.",
    intro: [
      "A light show is a short, intense season. For a few weeks, every family in the county wants the same Saturday at seven o'clock. The path or the laneway can only hold so many people, the weather has its own plans, and your gate crew is a handful of volunteers in mitts.",
      "Ticketbarn is built around that kind of event. Guests pick a night and an entry time, you decide how many people each time slot can hold, and the whole thing costs you a flat dollar for each paid ticket.",
    ],
    problemsTitle: "What makes a light show hard to ticket",
    problems: [
      ["Everyone wants the same hour", "Without entry times, the first weekend in December turns into a lineup down the road and a crowded trail, while Tuesday sits half empty."],
      ["Weather cancels nights", "Freezing rain or high wind can close a night with a few hours of notice. Emailing and refunding hundreds of orders by hand is the last thing you want to be doing that afternoon."],
      ["Plans change in December", "Kids get sick and concerts get rescheduled. Every guest who needs a different night becomes an email in your inbox."],
      ["The gate is dark, cold and busy", "Volunteers need something that works on the phone they already own, with a result they can read at a glance, and a fallback when a screen is cracked or a camera will not focus."],
    ],
    solutionsTitle: "How Ticketbarn handles it",
    solutions: [
      ["Entry times with their own capacity", "Add each night and each entry time as its own slot and set how many people it holds. Guests see a calendar, then the times for that night with the number of places left."],
      ["No overselling a popular slot", "Tickets are held for 10 minutes while a guest checks out. When many people buy at the same moment, the slot sells exactly its capacity and no more."],
      ["Cancel a night in one step", "Choose the night, write a short message and confirm. Sales for that night close, its orders are refunded, and every ticket holder is emailed. You can cancel a single time slot instead of the whole night."],
      ["Guests move their own booking", "A guest can switch to another night or time with room, free, up to 2 hours before their entry time. Their QR codes stay the same."],
      ["Waitlist for sold-out times", "When someone moves or is refunded, the people waiting for that time are emailed automatically."],
      ["Season passes, carloads and add-ons", "Sell a season pass that scans once on each night a neighbour visits, a single ticket that admits a whole vehicle or family, and add-ons such as hot chocolate or a photo with Santa."],
      ["Scanning from any phone", "Share one door link with your crew. Each scan shows a large, plain result. If a camera struggles in the dark, staff can type the short code or search for the guest by name."],
    ],
    example: {
      heading: "A family night, worked through",
      setup: "Two adult tickets at $18.00 and two child tickets at $12.00 for a Saturday entry time, with fees passed to the buyer and no tax.",
      lines: [{ name: "Adult timed entry", priceCents: 1800, qty: 2 }, { name: "Child timed entry", priceCents: 1200, qty: 2 }],
      feeMode: "pass", taxBp: 0,
      note: "You receive the full ticket price. The service fee covers Ticketbarn's $1 for each of the four tickets and the card processing on the order.",
    },
    faqs: [
      ["Can I sell tickets for a drive-through light show?", "Yes. Create a ticket type for one vehicle and set how many vehicles each entry time can take. The driver shows one QR code at the gate and the whole car is admitted on a single scan."],
      ["What happens to tickets if I cancel a night for weather?", "When you cancel a night, the orders for that night are refunded in full to the original card, including the service fee, and each ticket holder gets your message by email. Nights you do not cancel are not affected."],
      ["Can I tell guests the show is going ahead in the snow?", "Yes. You can email everyone booked for a given night or time slot without cancelling anything, for example to say the show is on, to dress warmly, or that parking has moved."],
      ["Can a season pass holder come more than once?", "A season pass is valid all season and can be scanned once on each day the holder visits. It does not take up a place in a timed entry slot."],
      ["How and when do I get paid?", "You connect your own Stripe account. Stripe takes the card payment, takes out Ticketbarn's $1 per paid ticket and the processing cost automatically, and pays the rest to your bank every Wednesday for the previous week's cleared sales. Your dashboard has a statement for each week."],
      ["Do my volunteers need an app or a login?", "No. They open the door link in their phone's browser and start scanning. You do not hand out passwords, and you can share the same link with the whole gate crew."],
    ],
    cta: ["Open the gates on your own terms.", "Set up your nights and entry times as a draft, and publish when your season is ready to go on sale."],
  },
  {
    slug: "festivals-of-lights-and-downtown-events",
    nav: "Festivals of lights",
    title: "Ticketing for Festivals of Lights",
    description: "Ticketing for festivals of lights and downtown holiday weekends in Ontario. Free RSVPs, paid extras, sponsor nights and phone scanning for $1 a ticket.",
    h1: "Ticketing for festivals of lights and downtown events",
    card: "Free entry with real head counts, paid extras that sell themselves, and one set of numbers for the committee.",
    intro: [
      "A festival of lights is usually run by a business improvement area, a service club or a town committee. The park and the main street are lit for a few weeks, the opening night draws the whole town, and the rest of the season depends on word of mouth and the weather.",
      "Much of a festival is free to walk through, but that does not mean it runs itself. You need to know how many people are coming on opening night, you want to sell the things that pay for next year's lights, and your sponsors want to know the event was a success. Ticketbarn handles the free and the paid side together. Free tickets cost nothing, and each paid ticket costs a flat dollar.",
    ],
    problemsTitle: "What makes a festival of lights hard to ticket",
    problems: [
      ["Free events still need a count", "Without RSVPs, you guess at how many volunteers, washrooms and police officers to book for opening night, and you have nothing to show sponsors afterwards."],
      ["The paid parts are scattered", "Wagon rides, a photo with Santa, a warming tent and a VIP night are often sold by different people on different sheets, and nobody has the full picture."],
      ["Opening night is a crush", "The tree lighting, the fireworks and the first walk through the park all happen in the same hour, and everyone arrives at once."],
      ["Committees change every year", "The person who ran tickets last year may not be on the committee this year. Anything that needs a manual or a special login gets lost."],
    ],
    solutionsTitle: "How Ticketbarn handles it",
    solutions: [
      ["Free RSVPs with no fees", "Offer free tickets for the walk-through or the opening ceremony. Nobody pays a fee, and you get a real count by night."],
      ["Paid extras in the same basket", "Sell trolley rides, Santa photos, skate rental or a hot chocolate bundle alongside free entry, each with its own limit."],
      ["Timed entry for the busy hours", "Spread opening night across entry windows so the park fills at a comfortable pace, and leave quieter nights open."],
      ["Sponsor and VIP nights", "Create a separate event or ticket type for a sponsor preview night, with promo codes for each sponsor's guests."],
      ["Tracking links for every poster", "Give the radio ad, the BIA newsletter and each social post its own link, then see which one brought people in."],
      ["Easy hand-off between volunteers", "Anyone on the committee can sign in, see sales and run the gate. Next year's chair inherits the same account and the same history."],
      ["Weekly payouts from Stripe", "Connect the festival's Stripe account once. Every Wednesday Stripe pays last week's cleared sales to your bank, with a statement the treasurer can file."],
    ],
    example: {
      heading: "A family on opening night, worked through",
      setup: "Four free walk-through tickets, plus two trolley ride tickets at $5.00 and one Santa photo at $10.00, with fees passed to the buyer and HST charged at 13%.",
      lines: [{ name: "Walk-through entry (free)", priceCents: 0, qty: 4 }, { name: "Trolley ride", priceCents: 500, qty: 2 }, { name: "Photo with Santa", priceCents: 1000, qty: 1 }],
      feeMode: "pass", taxBp: 1300,
      note: "The four free tickets add nothing to the fee. Ticketbarn's $1 applies only to the three paid tickets. The festival receives the ticket prices and the HST it charged, and is responsible for remitting that tax.",
    },
    faqs: [
      ["Do free tickets really cost nothing?", "Yes. There is no Ticketbarn fee and no card processing on a $0 ticket, for you or for the guest. You can publish a free event before you set up Stripe."],
      ["Can a BIA run several events under one account?", "Yes. One organizer account can run the festival, a separate tree lighting and a spring street party, each with its own sales and statements."],
      ["Can sponsors get free or discounted tickets?", "Yes. Make a promo code for each sponsor with a limit on how many times it can be used, or issue comp tickets from the box office screen."],
      ["How do we get paid?", "You connect the festival's own Stripe account. Stripe takes the card payment, takes out Ticketbarn's $1 per paid ticket and the processing cost automatically, and pays the rest to your bank every Wednesday for the previous week's cleared sales. Ticketbarn never holds your money."],
      ["What if the weather cancels opening night?", "Cancel the night from your dashboard. Paid orders for that night are refunded in full and every ticket holder, free or paid, is emailed your message."],
    ],
    cta: ["Light up main street and know who is coming.", "Set up free entry and paid extras as a draft, then publish when the lights are ready."],
  },
  {
    slug: "holiday-markets-and-night-markets",
    nav: "Holiday and night markets",
    title: "Ticketing for Holiday and Night Markets",
    description: "Sell timed entry, early-shopper passes and vendor spots for a holiday market or night market in Ontario. Free entry is free and paid tickets are $1 each.",
    h1: "Ticketing for holiday markets and night markets",
    card: "Early-shopper hours, timed entry for the busy evening and vendor spots, without a monthly plan.",
    intro: [
      "A holiday market lives on atmosphere: lights strung over the stalls, a fire pit, music and food trucks. The best markets also get crowded. When the square fills up, shoppers cannot reach the stalls and vendors lose sales.",
      "Ticketbarn lets you control the flow without charging people at the gate if you do not want to. Offer free timed entry, sell a small number of early-shopper passes, and sell vendor spots from the same dashboard. Free tickets cost nothing and paid tickets cost a flat dollar each.",
    ],
    problemsTitle: "What makes a market hard to ticket",
    problems: [
      ["Saturday evening is packed", "Everyone comes after dinner on the last weekend before Christmas. Shoppers give up and vendors watch them leave."],
      ["Vendors want to plan", "Vendors need to know how busy each night will be and what it costs to take part, and they want to pay online, not by cheque."],
      ["Outdoor markets close for weather", "An ice storm or a cold snap can shut down a night. Everyone who planned to come needs to know, fast."],
      ["The organizer is also a vendor", "Many markets are run by someone who also has a stall to staff. The ticketing has to be simple enough to run from a phone."],
    ],
    solutionsTitle: "How Ticketbarn handles it",
    solutions: [
      ["Free timed entry", "Offer free entry windows so the square fills at a pace your vendors can handle. Nobody pays a fee for a free ticket."],
      ["Early-shopper passes", "Sell a limited number of paid passes for the first hour, when the stalls are full and the crowds are small."],
      ["Vendor spots as a ticket type", "Sell stall spaces with their own price and limit, and ask vendors for their business name and power needs at checkout."],
      ["Add-ons for the extras", "Sell a mug and cider bundle, a craft workshop seat or a reserved fire table alongside entry."],
      ["Email everyone for a night", "Tell shoppers and vendors the market is on, that it moved indoors, or that it is cancelled, in one message."],
      ["A gate that runs on a phone", "Scan tickets with any phone at the entrance, or type a code if the camera struggles in the dark."],
      ["Weekly payouts from Stripe", "Stripe pays your share to your bank every Wednesday, with a statement that shows vendor fees and ticket sales line by line."],
    ],
    example: {
      heading: "An early-shopper order, worked through",
      setup: "Two early-shopper passes at $10.00 and one cider and mug bundle at $12.00, with fees passed to the buyer and no tax.",
      lines: [{ name: "Early-shopper pass", priceCents: 1000, qty: 2 }, { name: "Cider and mug bundle", priceCents: 1200, qty: 1 }],
      feeMode: "pass", taxBp: 0,
      note: "You receive the full price of the passes and the bundle. The service fee covers Ticketbarn's $1 on each of the three paid items and the card processing on the order.",
    },
    limits: {
      heading: "What Ticketbarn does not do",
      text: "Ticketbarn sells tickets and spots. It does not run a point of sale for your vendors, map out stall locations or collect vendor insurance documents. Use your checkout questions and attendee export to gather what you need, and keep vendor contracts in your own system.",
    },
    faqs: [
      ["Can we keep entry free and still use Ticketbarn?", "Yes. Free tickets have no fees at all. Many markets use free timed entry just to spread out the crowd and get a count."],
      ["Can vendors pay for their spot online?", "Yes. Create a vendor ticket type with its own price and limit. You can hide it from the public page and share a private link with vendors only."],
      ["What if we move the market indoors?", "Email every ticket holder for that night from your dashboard with the new location. Their tickets stay valid and scan the same way."],
      ["When do we get paid for vendor spots?", "Vendor spots are paid tickets, so they follow the same schedule. Stripe pays your share every Wednesday for the previous week's cleared sales."],
    ],
    cta: ["A market people can actually move through.", "Set up entry windows, early-shopper passes and vendor spots as a draft, then publish when your vendors are booked."],
  },
  {
    slug: "tree-lightings-and-parades-of-lights",
    nav: "Tree lightings and parades",
    title: "Ticketing for Tree Lightings and Parades",
    description: "Free RSVPs, reserved viewing, float entries and volunteer sign-ups for a tree lighting or parade of lights in Ontario. Free events are free on Ticketbarn.",
    h1: "Ticketing for tree lightings and parades of lights",
    card: "Free RSVPs for the crowd, float entries for the parade and a clear plan if the weather turns.",
    intro: [
      "A tree lighting or a parade of lights is one big night. The whole town comes out, the floats line up on a side street, and for an hour the main road is closed and full of people. Most of it is free, and it should stay that way.",
      "Ticketbarn helps with the parts that need organizing. Collect free RSVPs so you know how many to plan for, take float entries with the details you need, and sell a few paid extras such as a reserved viewing area or a warming tent. Free tickets cost nothing, and paid tickets cost a flat dollar each.",
    ],
    problemsTitle: "What makes a parade night hard to organize",
    problems: [
      ["You do not know how many will come", "Without RSVPs, you guess at barricades, volunteers and police for the route, and you have nothing to report to council afterwards."],
      ["Float entries arrive in every form", "Entries come in by email, on paper and by phone, and someone has to collect each group's contact, size and power needs."],
      ["One night means no second chance", "If freezing rain hits on parade day, you need to reach every float and every family before they leave home."],
      ["Volunteers need a list", "Marshals, crossing guards and hot chocolate servers all need to know where to be and when."],
    ],
    solutionsTitle: "How Ticketbarn handles it",
    solutions: [
      ["Free RSVPs", "Offer free tickets for the lighting or the parade route. Nobody pays a fee, and you get names and a count."],
      ["Float entries with questions", "Use a free or paid entry ticket for floats and ask for the group name, vehicle length and whether they need power."],
      ["Volunteer spots", "Make a free ticket type for each volunteer role with a limit, so people sign up for the job you still need filled."],
      ["Reserved viewing and warming tents", "Sell a limited number of seats in a heated tent or a reserved spot along the route, with the fee shown up front."],
      ["Email everyone in one step", "Send a message to every RSVP, every float and every volunteer if the route changes or the night is postponed."],
      ["Check-in on any phone", "Marshals can check floats in at the staging area by scanning their ticket or searching by group name."],
      ["Paid weekly by Stripe", "If you sell paid extras, Stripe pays your share every Wednesday. If everything is free, there is nothing to set up."],
    ],
    example: {
      heading: "A reserved warming tent, worked through",
      setup: "A family books four seats in the heated viewing tent at $8.00 each, with fees passed to the buyer and no tax.",
      lines: [{ name: "Heated viewing tent seat", priceCents: 800, qty: 4 }],
      feeMode: "pass", taxBp: 0,
      note: "The organizer receives the full $32.00. The service fee covers Ticketbarn's $1 on each of the four seats and the card processing on the order. RSVPs for the free parade route add no fees at all.",
    },
    faqs: [
      ["Is a free tree lighting really free on Ticketbarn?", "Yes. If every ticket is $0, there is no Ticketbarn fee and no card processing, and you do not need to set up Stripe to publish."],
      ["Can we take float entries through Ticketbarn?", "Yes. Create an entry ticket type for floats, free or paid, and add checkout questions for group name, vehicle length, number of walkers and power needs. Download the answers as a CSV file."],
      ["What if we postpone the parade?", "Email every ticket holder from your dashboard with the new date. If you cancel instead, paid orders for that night are refunded in full."],
      ["Can volunteers sign up for specific jobs?", "Yes. Make a free ticket type for each role, such as marshal or crossing guard, and set how many you need. When a role is full it stops taking sign-ups."],
    ],
    cta: ["One big night, well organized.", "Set up free RSVPs, float entries and volunteer spots as a draft, and publish when the route is set."],
  },
  {
    slug: "winter-carnivals-and-outdoor-skating",
    nav: "Winter carnivals and skating",
    title: "Ticketing for Winter Carnivals and Skating",
    description: "Ticketing for winter carnivals, skating under the lights and outdoor winter events in Ontario. Timed skates, day passes, add-ons and weather tools for $1.",
    h1: "Ticketing for winter carnivals and outdoor skating",
    card: "Timed skates, weekend passes and a weather plan for events that depend on the cold.",
    intro: [
      "Winter events depend on the cold. A skating trail under the lights, a pond hockey weekend or a carnival with snow slides needs ice and snow, and a mild week or a storm can change everything with a day's notice.",
      "Ticketbarn gives you tools for that kind of season. Sell timed skates so the ice never gets too crowded, offer weekend passes for families who come back, and cancel or reschedule a night in one step when the weather will not cooperate. Free tickets cost nothing, and paid tickets cost a flat dollar each.",
    ],
    problemsTitle: "What makes winter events hard to ticket",
    problems: [
      ["The ice has a limit", "A rink or a skating trail can only hold so many people safely, and a crowded surface is no fun for anyone."],
      ["The weather decides", "A thaw or a blizzard can close the ice with very little warning, and every booked family needs to hear about it."],
      ["Families come back", "Locals want to skate every weekend, not once, and selling them a new ticket every time is a chore for everyone."],
      ["Rentals and extras run out", "Skate rentals, helmets and fire pit bookings are limited, and running out at the gate makes for a bad night."],
    ],
    solutionsTitle: "How Ticketbarn handles it",
    solutions: [
      ["Timed skates with capacity", "Sell skating sessions by the hour or half hour, each with its own limit, so the ice stays comfortable."],
      ["Season and weekend passes", "Sell a pass that scans once on each day the holder comes, without taking a place in a timed session."],
      ["Rentals as add-ons", "Sell skate rental by size, helmets and fire pit bookings with their own limits, so you never promise more than you have."],
      ["Cancel or move a night", "Cancel a night and refund its orders automatically, or email everyone to say the ice is open after all."],
      ["Guests reschedule themselves", "A family can move to another session with space, free, up to 2 hours before their time."],
      ["Waivers at checkout", "Add a waiver that buyers must accept before paying, and keep the record with the order."],
      ["Paid weekly by Stripe", "Stripe pays your share to your bank every Wednesday for the previous week's cleared sales, with an itemized statement."],
    ],
    example: {
      heading: "A family skate, worked through",
      setup: "Two adult skate sessions at $8.00, two child sessions at $5.00 and two skate rentals at $6.00, with fees passed to the buyer and no tax.",
      lines: [{ name: "Adult skate session", priceCents: 800, qty: 2 }, { name: "Child skate session", priceCents: 500, qty: 2 }, { name: "Skate rental", priceCents: 600, qty: 2 }],
      feeMode: "pass", taxBp: 0,
      note: "You receive the full price of the sessions and rentals. The service fee covers Ticketbarn's $1 on each of the six paid items and the card processing on the order.",
    },
    limits: {
      heading: "What Ticketbarn does not do",
      text: "Ticketbarn does not track rental inventory by item number or run a rink booking system for leagues. It sells sessions, passes and add-ons with limits, which covers most public skates and carnivals.",
    },
    faqs: [
      ["Can we sell skate rental by size?", "Yes. Create an add-on for each size range and set a limit on each, so you never sell more pairs than you have."],
      ["What happens if the ice is not ready?", "Cancel the affected night or session from your dashboard. Its orders are refunded in full to the buyer and everyone is emailed your message."],
      ["How do refunds affect my payout?", "The buyer gets their full amount back and Ticketbarn returns its $1. The card processor does not return its processing cost, so that small amount comes off your next weekly payout."],
      ["Do season pass holders need to book a time?", "No. A season pass scans once on each day the holder visits and does not take a place in a timed session. If you would rather pass holders book, sell a free timed ticket for them as well."],
    ],
    cta: ["Keep the ice full, not crowded.", "Set up your sessions, passes and rentals as a draft, and publish when the ice is in."],
  },
];

export function getUseCase(slug: string): UseCase | undefined {
  return USE_CASES.find((u) => u.slug === slug);
}

/** Rough word count of a page's body copy, used to check each page clears 600 words. */
export function useCaseWords(u: UseCase): number {
  const parts = [u.h1, ...u.intro, u.problemsTitle, ...u.problems.flat(), u.solutionsTitle, ...u.solutions.flat(), u.example.heading, u.example.setup, u.example.note, u.limits?.heading ?? "", u.limits?.text ?? "", ...u.faqs.flat(), ...u.cta];
  return parts.join(" ").split(/\s+/).filter(Boolean).length;
}

