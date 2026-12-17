// End-to-end check of the buying flow against a running local server.
// Usage: npm run test:flow   (server must be running on :3170 with the seeded demo data)
const BASE = process.env.BASE || "http://localhost:3170";
let pass = 0, fail = 0;
const ok = (name, cond, extra = "") => { cond ? pass++ : fail++; console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`); };
let n = Math.floor(Math.random() * 200);
const post = async (path, body, ip = "10.9." + (n++ % 250) + "." + Math.floor(Math.random() * 250)) => { const r = await fetch(BASE + path, { method: "POST", headers: { "Content-Type": "application/json", "x-forwarded-for": ip }, body: JSON.stringify(body) }); return { status: r.status, data: await r.json().catch(() => ({})) }; };

async function load(slug) {
  const html = (await (await fetch(`${BASE}/e/${slug}`)).text()).replace(/"\]\)<\/script><script>self\.__next_f\.push\(\[1,"/g, "").replace(/\\"/g, '"');
  const eventId = html.match(/"eventId":"([0-9a-f-]{36})"/)[1];
  const types = JSON.parse(html.match(/"types":(\[.*?\]),"sessions"/s)[1]);
  const sessions = JSON.parse(html.match(/"sessions":(\[.*?\])\}/s)[1]);
  return { eventId, types, sessions, type: (n) => types.find((t) => t.name === n).id };
}

const trail = await load("glow-valley-light-trail");
ok("event page exposes sessions and ticket types", trail.sessions.length > 50 && trail.types.length === 5, `${trail.sessions.length} sessions`);
// Random untouched slots so the script can be re-run against the same database.
// (The first 64 slots carry seeded sample sales, so stay clear of them.)
const k = 70 + Math.floor(Math.random() * (trail.sessions.length - 80));
const s1 = trail.sessions[k], s2 = trail.sessions[k + 1], s3 = trail.sessions[k + 2];

// 1. Hold + price
let r = await post("/api/orders", { eventId: trail.eventId, sessionId: s1.id, lines: [{ typeId: trail.type("Adult"), qty: 2 }, { typeId: trail.type("Family 4-Pack"), qty: 1 }, { typeId: trail.type("Private Fire Table"), qty: 1 }] });
ok("create hold", r.status === 200 && r.data.ref?.startsWith("TB-"), JSON.stringify(r.data));
const { ref, token } = r.data;
let page = await (await fetch(`${BASE}/checkout/${ref}?t=${token}`)).text();
ok("checkout page shows grossed-up total $182.49", page.includes("182.49"));
ok("checkout page rejects a wrong token", (await fetch(`${BASE}/checkout/${ref}?t=WRONG`)).status === 404);

// 2. Promo
r = await post(`/api/orders/${ref}/promo`, { token, code: "nope" });
ok("bad promo refused", r.status === 400);
r = await post(`/api/orders/${ref}/promo`, { token, code: "earlybird" });
ok("EARLYBIRD takes 15% off", r.status === 200 && r.data.discountCents === 2295, JSON.stringify(r.data));
const expectTotal = Math.ceil((15300 - 2295 + Math.round((15300 - 2295) * 0.13) + 400 + 30) / 0.971);
ok("total re-priced after promo", r.data.totalCents === expectTotal, `${r.data.totalCents} vs ${expectTotal}`);

// 3. Pay
r = await post(`/api/orders/${ref}/pay`, { token, name: "X", email: "bad" });
ok("pay validates buyer details", r.status === 400);
r = await post(`/api/orders/${ref}/pay`, { token, name: "Flow Tester", email: "flow-test@example.com", phone: "519-555-0100", answers: { HEARD1: "Carrier pigeon" } });
ok("an answer that is not one of the organizer's options is refused", r.status === 400, r.data.error);
r = await post(`/api/orders/${ref}/pay`, { token, name: "Flow Tester", email: "flow-test@example.com", phone: "519-555-0100", answers: { HEARD1: "Radio", ACCESS: "One stroller" } });
ok("pay completes in test mode", r.status === 200 && r.data.redirect?.includes(ref), JSON.stringify(r.data));
page = await (await fetch(`${BASE}/order/${ref}?t=${token}`)).text();
const codes = [...new Set([...page.matchAll(/\/api\/qr\/([A-Z0-9]{12})\.svg/g)].map((m) => m[1]))];
ok("order page lists 4 tickets with QR codes", codes.length === 4, codes.join(","));
ok("QR image renders", (await fetch(`${BASE}/api/qr/${codes[0]}.svg`)).headers.get("content-type")?.includes("svg"));
ok("single ticket page renders", (await fetch(`${BASE}/t/${codes[0]}`)).status === 200);
r = await post(`/api/orders/${ref}/pay`, { token, name: "Flow Tester", email: "flow-test@example.com" });
ok("paying twice does not issue more tickets", r.status === 200 && [...new Set([...(await (await fetch(`${BASE}/order/${ref}?t=${token}`)).text()).matchAll(/\/api\/qr\/([A-Z0-9]{12})\.svg/g)].map((m) => m[1]))].length === 4);

// 4. Reschedule
r = await post(`/api/orders/${ref}/reschedule`, { token, sessionId: s2.id });
ok("guest can move tickets to another time", r.status === 200, JSON.stringify(r.data));
let av = await (await fetch(`${BASE}/api/availability?event=${trail.eventId}&session=${s2.id}`)).json();
ok("capacity follows the move (60 - 6 = 54)", av.sessions[s2.id] === 54 && av.sessions[s1.id] === 60, `${av.sessions[s2.id]} / ${av.sessions[s1.id]}`);

// 5. Add-on limit: 3 fire tables per slot, one already taken on s2
r = await post("/api/orders", { eventId: trail.eventId, sessionId: s2.id, lines: [{ typeId: trail.type("Private Fire Table"), qty: 2 }] });
ok("2 more fire tables fit", r.status === 200);
r = await post("/api/orders", { eventId: trail.eventId, sessionId: s2.id, lines: [{ typeId: trail.type("Private Fire Table"), qty: 1 }] });
ok("4th fire table refused", r.status === 409, r.data.error);

// 6. No overselling under a rush: 9 buyers x 10 adults into a 60-place slot
const rush = await Promise.all(Array.from({ length: 9 }, () => post("/api/orders", { eventId: trail.eventId, sessionId: s3.id, lines: [{ typeId: trail.type("Adult"), qty: 10 }] })));
const won = rush.filter((x) => x.status === 200).length;
ok("rush of 90 into 60 places sells exactly 60", won === 6 && rush.filter((x) => x.status === 409).length === 3, `${won} succeeded`);
av = await (await fetch(`${BASE}/api/availability?event=${trail.eventId}&session=${s3.id}`)).json();
ok("slot shows 0 left", av.sessions[s3.id] === 0);
// Cancelling a hold frees the places straight away
await post(`/api/orders/${rush.find((x) => x.status === 200).data.ref}/cancel`, { token: rush.find((x) => x.status === 200).data.token });
av = await (await fetch(`${BASE}/api/availability?event=${trail.eventId}&session=${s3.id}`)).json();
ok("cancelled hold releases 10 places", av.sessions[s3.id] === 10);

// 7. Pass needs no session; timed ticket does
r = await post("/api/orders", { eventId: trail.eventId, sessionId: null, lines: [{ typeId: trail.type("Season Pass"), qty: 1 }] });
ok("season pass sells without a time slot", r.status === 200);
r = await post("/api/orders", { eventId: trail.eventId, sessionId: null, lines: [{ typeId: trail.type("Adult"), qty: 1 }] });
ok("timed ticket without a time is refused", r.status === 409);

// 8. Absorbed fees: buyer pays face value
const dance = await load("winter-lights-fireworks");
r = await post("/api/orders", { eventId: dance.eventId, sessionId: dance.sessions[0].id, lines: [{ typeId: dance.type("General Admission"), qty: 2 }] });
page = await (await fetch(`${BASE}/checkout/${r.data.ref}?t=${r.data.token}`)).text();
ok("absorb mode: 2 x $35 checks out at $70.00 with no service fee", page.includes("70.00") && !page.includes("Service fee"));
r = await post("/api/orders", { eventId: dance.eventId, sessionId: dance.sessions[0].id, lines: [{ typeId: dance.type("Warming Tent VIP"), qty: 7 }] });
ok("per-order limit enforced", r.status === 409, r.data.error);

// 9. Free event
const skate = await load("skate-under-the-lights");
r = await post("/api/orders", { eventId: skate.eventId, sessionId: skate.sessions[0].id, lines: [{ typeId: skate.type("Skater"), qty: 3 }] });
const free = r.data;
r = await post(`/api/orders/${free.ref}/pay`, { token: free.token, name: "Free Tester", email: "flow-test@example.com" });
ok("waiver must be accepted before tickets are issued", r.status === 400, r.data.error);
r = await post(`/api/orders/${free.ref}/pay`, { token: free.token, name: "Free Tester", email: "flow-test@example.com", waiver: true });
page = await (await fetch(`${BASE}/order/${free.ref}?t=${free.token}`)).text();
ok("free tickets issue with $0.00 total", r.status === 200 && page.includes("$0.00") && new Set([...page.matchAll(/\/api\/qr\/([A-Z0-9]{12})\.svg/g)].map((m) => m[1])).size === 3);

// 10. Lookup never reveals whether an email exists
r = await post("/api/find-tickets", { email: "nobody-here@example.com" });
ok("find-my-tickets answers the same for unknown emails", r.status === 200 && r.data.ok === true);

// 11. One address cannot hoard baskets
const hog = [], hogIp = "10.250." + Math.floor(Math.random() * 250) + "." + Math.floor(Math.random() * 250);
for (let i = 0; i < 32; i++) hog.push((await post("/api/orders", { eventId: skate.eventId, sessionId: skate.sessions[1].id, lines: [{ typeId: skate.type("Skater"), qty: 1 }] }, hogIp)).status);
ok("31st basket from one address is rate limited", hog[29] === 200 && hog[30] === 429, hog.join(","));

// ---------------------------------------------------------------- version 2
// 12. Sale windows
ok("early-bird and not-yet-on-sale tickets are listed", !!dance.types.find((t) => t.name === "Early Bird")?.salesEnd && !!dance.types.find((t) => t.name === "Final Week Price")?.salesStart);
r = await post("/api/orders", { eventId: dance.eventId, sessionId: dance.sessions[0].id, lines: [{ typeId: dance.type("Final Week Price"), qty: 1 }] });
ok("a ticket whose sale has not opened is refused", r.status === 409 && /not on sale yet/.test(r.data.error || ""), r.data.error);
r = await post("/api/orders", { eventId: dance.eventId, sessionId: dance.sessions[0].id, lines: [{ typeId: dance.type("Early Bird"), qty: 2 }] });
page = await (await fetch(`${BASE}/checkout/${r.data.ref}?t=${r.data.token}`)).text();
ok("early bird: 2 x $28 checks out at $56.00", page.includes("56.00"));
await post(`/api/orders/${r.data.ref}/cancel`, { token: r.data.token });

// 13. Send a ticket to a friend: new code, old one dead
r = await post(`/api/tickets/${codes[1]}/transfer`, { token: "WRONG", name: "Friend Tester", email: "friend@example.com" });
ok("transfer needs the order's own link", r.status === 400);
r = await post(`/api/tickets/${codes[1]}/transfer`, { token, name: "Friend Tester", email: "friend@example.com" });
ok("ticket sent to a friend gets a fresh code", r.status === 200 && /^[A-Z0-9]{12}$/.test(r.data.code || "") && r.data.code !== codes[1], JSON.stringify(r.data));
const fresh = r.data.code;
ok("old QR no longer opens", (await fetch(`${BASE}/t/${codes[1]}`)).status === 404);
ok("friend's ticket page shows their name", (await (await fetch(`${BASE}/t/${fresh}`)).text()).includes("Friend Tester"));

// 14. Waitlist on a sold-out time
const show = await load("blenheim-christmas-light-show");
const full = show.sessions.find((s) => s.remaining === 0);
ok("sample light show has a sold-out time", !!full);
r = await post("/api/waitlist", { sessionId: full?.id, name: "Wait Tester", email: "not-an-email", qty: 2 });
ok("waitlist validates the email", r.status === 400);
r = await post("/api/waitlist", { sessionId: full?.id, name: "Wait Tester", email: "wait-test@example.com", qty: 2 });
ok("buyer can join the waitlist", r.status === 200 && r.data.ok === true, JSON.stringify(r.data));
r = await post("/api/orders", { eventId: show.eventId, sessionId: full?.id, lines: [{ typeId: show.type("Adult"), qty: 1 }] });
ok("sold-out time still refuses a new order", r.status === 409, r.data.error);

// 15. Photos, embed, search, organizer page
page = await (await fetch(`${BASE}/e/blenheim-christmas-light-show`)).text();
const photo = page.match(/\/media\/[0-9a-f-]{36}\/[a-z0-9]+\.jpg/)?.[0];
const img = photo ? await fetch(BASE + photo) : null;
ok("event photos are stored and served as JPEG", img?.status === 200 && img.headers.get("content-type") === "image/jpeg", photo);
ok("photo path cannot wander outside the uploads folder", [400, 404].includes((await fetch(`${BASE}/media/..%2F..%2F.env.local/x.jpg`)).status));
const emb = await fetch(`${BASE}/embed/glow-valley-light-trail`);
ok("embed widget may be framed, other pages may not", emb.status === 200 && !emb.headers.get("x-frame-options") && (await fetch(`${BASE}/pricing`)).headers.get("x-frame-options") === "SAMEORIGIN");
page = await (await fetch(`${BASE}/events?q=skate`)).text();
ok("event search narrows the list", page.includes("Skate Under the Lights") && !page.includes("Winter Lights &amp; Fireworks Night"));
page = await (await fetch(`${BASE}/events?city=Blenheim`)).text();
ok("town filter works", page.includes("Blenheim Christmas Light Show") && !page.includes("Glow Valley Light Trail"));
ok("organizer page lists their events", (await (await fetch(`${BASE}/o/glow-valley-events`)).text()).includes("Glow Valley Light Trail"));

// 16. Tracking link visit + order source
r = await post("/api/orders", { eventId: trail.eventId, sessionId: s1.id, source: "facebook", lines: [{ typeId: trail.type("Adult"), qty: 1 }] });
ok("order accepts a tracking source", r.status === 200);
await post(`/api/orders/${r.data.ref}/cancel`, { token: r.data.token });
ok("tracking link lands on the event page", (await fetch(`${BASE}/e/glow-valley-light-trail?ref=facebook`)).status === 200);

// 17. Content pages
for (const p of ["/privacy", "/terms", "/organizer-terms", "/refund-policy", "/accessibility", "/about", "/contact", "/help", "/features", "/how-it-works", "/for", "/for/light-shows-and-holiday-trails", "/compare", "/compare/eventbrite", "/sitemap.xml"]) {
  const res = await fetch(BASE + p);
  ok(`${p} loads`, res.status === 200, String(res.status));
}
ok("dashboard pages need a login", [307, 302, 303].includes((await fetch(`${BASE}/dashboard/payouts`, { redirect: "manual" })).status) && [404, 307, 302, 303].includes((await fetch(`${BASE}/admin`, { redirect: "manual" })).status));

// 18. Buyer accounts and the local test inbox
page = await (await fetch(`${BASE}/my-tickets`)).text();
ok("My tickets shows sign in and make an account", page.includes("Sign in") && page.includes("Make an account") && page.includes("test1234"));
const bad = await fetch(`${BASE}/my-tickets/confirm?token=NOPE-not-a-real-token-123`, { redirect: "manual" });
ok("a wrong confirm link is refused", [302, 303, 307].includes(bad.status) && (bad.headers.get("location") || "").includes("confirm=bad"));
ok("My tickets is empty without a sign-in cookie", !page.includes("Taylor Test"));
r = await post("/api/find-tickets", { email: "buyer@ticketbarn.ca" });
page = await (await fetch(`${BASE}/test-inbox?to=buyer%40ticketbarn.ca`)).text();
ok("find-my-tickets email lands in the local test inbox", r.status === 200 && page.includes("Your Ticketbarn tickets"));
page = await (await fetch(`${BASE}/login`)).text();
ok("sign-in page lists the test accounts locally", page.includes("staff@ticketbarn.ca") && page.includes("organizer@ticketbarn.ca"));

// 19. Gate team: scanning link, offline sync, staff sign-in
// Signs in the way a browser without JavaScript does: post the form's hidden server action fields back to the page.
const decode = (v) => v.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
async function signIn(path, email, password) {
  const html = await (await fetch(BASE + path)).text();
  const form = [...html.matchAll(/<form[\s\S]*?<\/form>/g)].map((m) => m[0]).find((f) => f.includes('name="email"')) || "";
  const fd = new FormData();
  for (const [tag] of form.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
    const name = tag.match(/name="([^"]*)"/)?.[1];
    if (name) fd.append(decode(name), decode(tag.match(/value="([^"]*)"/)?.[1] ?? ""));
  }
  fd.append("email", email);
  fd.append("password", password);
  const res = await fetch(BASE + path, { method: "POST", body: fd, redirect: "manual", headers: { Origin: BASE, "x-forwarded-for": "10.77." + (n++ % 250) + ".9" } });
  return (res.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
}
r = await post("/api/orders", { eventId: trail.eventId, sessionId: null, lines: [{ typeId: trail.type("Season Pass"), qty: 1 }] });
const passOrder = r.data;
r = await post(`/api/orders/${passOrder.ref}/pay`, { token: passOrder.token, name: "Gate Tester", email: "gate-test@example.com", phone: "519-555-0100", answers: { HEARD1: "Radio", ACCESS: "One stroller" } });
page = await (await fetch(`${BASE}/order/${passOrder.ref}?t=${passOrder.token}`)).text();
const passCode = page.match(/\/api\/qr\/([A-Z0-9]{12})\.svg/)?.[1];
ok("season pass bought for the gate checks", r.status === 200 && !!passCode, JSON.stringify(r.data));
const orgCookie = await signIn("/login", "organizer@ticketbarn.ca", "test1234");
page = await (await fetch(`${BASE}/dashboard/events/${trail.eventId}/door`, { headers: { cookie: orgCookie } })).text();
const scanToken = page.match(/\/scan\/([A-Z0-9]{12,40})/)?.[1];
ok("organizer door tab shows the scanning link", !!scanToken, orgCookie ? "" : "organizer sign-in returned no cookie");
let res = await fetch(`${BASE}/api/scan?token=${scanToken}&manifest=1`);
let manifest = await res.json().catch(() => ({}));
const inList = manifest.tickets?.find((t) => t.code === passCode);
ok("scan link manifest returns today's tickets and every pass", res.status === 200 && res.headers.get("cache-control") === "no-store" && !!inList && inList.status === "valid", `${manifest.tickets?.length} tickets`);
ok("manifest carries no emails or phone numbers, and short names", !JSON.stringify(manifest).includes("@") && !JSON.stringify(manifest).includes("519-555") && inList?.buyer === "Gate T.");
const at1 = new Date(Date.now() - 90000).toISOString(), at2 = new Date(Date.now() - 30000).toISOString();
r = await post("/api/scan", { token: scanToken, sync: [{ code: passCode, at: at1, force: false }, { code: passCode, at: at2, force: false }, { code: "NOTAREALCODE", at: at2, force: false }] });
ok("offline sync batch applies and reports duplicates", r.status === 200 && r.data.results?.[0]?.result === "ok" && r.data.results?.[1]?.result === "already" && r.data.results?.[2]?.result === "not_found" && typeof r.data.stats?.checkedToday === "number", JSON.stringify(r.data.results));
r = await post("/api/scan", { token: scanToken, code: passCode });
ok("pass scanned again online is already used today", r.status === 200 && r.data.result === "already");
r = await post("/api/scan", { token: scanToken, sync: Array.from({ length: 501 }, () => ({ code: passCode, at: at2 })) });
ok("sync refuses more than 500 scans at once", r.status === 400);
page = await (await fetch(`${BASE}/dashboard/events/${trail.eventId}/door`, { headers: { cookie: orgCookie } })).text();
ok("door tab shows who checked in and recent scans", page.includes("Checked in today by") && page.includes("Recent scans") && page.includes("Scanning link"));
res = await fetch(`${BASE}/staff/login`);
page = await res.text();
ok("/staff/login loads and lists the staff test accounts", res.status === 200 && page.includes("gate@ticketbarn.ca") && page.includes("boxoffice@ticketbarn.ca"));
res = await fetch(`${BASE}/staff`, { redirect: "manual" });
ok("/staff without a cookie goes to /staff/login", [302, 303, 307].includes(res.status) && (res.headers.get("location") || "").includes("/staff/login"), String(res.status));
ok("/api/staff/scan without a cookie is 401", (await fetch(`${BASE}/api/staff/scan?eventId=${trail.eventId}`)).status === 401 && (await post("/api/staff/scan", { eventId: trail.eventId, code: passCode })).status === 401);
ok("/dashboard/team needs a login", [302, 303, 307].includes((await fetch(`${BASE}/dashboard/team`, { redirect: "manual" })).status));
const gateCookie = await signIn("/staff/login", "gate@ticketbarn.ca", "test1234");
page = (await (await fetch(`${BASE}/staff`, { headers: { cookie: gateCookie } })).text()).replace(/<!-- -->/g, "");
ok("gate staff sign in and see their events with Scan only", page.includes("Hi Sam") && page.includes(`/staff/events/${trail.eventId}/scan`) && !page.includes("/sell\""), gateCookie ? "" : "staff sign-in returned no cookie");
res = await fetch(`${BASE}/api/staff/scan?eventId=${trail.eventId}&manifest=1`, { headers: { cookie: gateCookie } });
ok("staff scanner gets the same manifest", res.status === 200 && (await res.json()).tickets?.some((t) => t.code === passCode));
ok("gate staff cannot open the selling screen", (await fetch(`${BASE}/staff/events/${trail.eventId}/sell`, { headers: { cookie: gateCookie } })).status === 404);
page = await (await fetch(`${BASE}/dashboard/team`, { headers: { cookie: orgCookie } })).text();
ok("team page lists the seeded staff", page.includes("gate@ticketbarn.ca") && page.includes("Box office"));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
