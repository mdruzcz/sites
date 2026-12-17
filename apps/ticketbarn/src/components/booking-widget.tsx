"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { computeTotals, money, perTicketFeeCents, type FeeMode } from "@/lib/fees";
import { dayKey, fmtDate, fmtDateTime, fmtTime, untilLabel } from "@/lib/util";

export interface WSession { id: string; startsAt: string; remaining: number; capacity: number }
export interface WType { id: string; name: string; description: string; kind: "timed" | "pass" | "addon"; priceCents: number; admits: number; maxPerOrder: number; salesStart?: string | null; salesEnd?: string | null }

const DOW = ["S", "M", "T", "W", "T", "F", "S"];

function monthsBetween(first: string, last: string): string[] {
  const out: string[] = [];
  let [y, m] = first.split("-").map(Number);
  const [ly, lm] = last.split("-").map(Number);
  while (y < ly || (y === ly && m <= lm)) {
    out.push(`${y}-${String(m).padStart(2, "0")}`);
    m++;
    if (m > 12) { m = 1; y++; }
  }
  return out;
}

export function BookingWidget(props: { eventId: string; tz: string; feeMode: FeeMode; taxBp: number; types: WType[]; sessions: WSession[]; initialLeft: Record<string, number>; source?: string | null; embed?: boolean }) {
  const { tz, types, feeMode, taxBp } = props;
  const router = useRouter();
  const [sessions, setSessions] = useState(props.sessions);
  const [left, setLeft] = useState(props.initialLeft);
  const [day, setDay] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(props.sessions.length === 1 ? props.sessions[0].id : null);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ticketsRef = useRef<HTMLDivElement>(null);
  const [now] = useState(() => Date.now());
  const [waitFor, setWaitFor] = useState<string | null>(null);
  const [waitState, setWaitState] = useState<"idle" | "busy" | "done">("idle");
  const [waitError, setWaitError] = useState("");

  async function joinWaitlist(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setWaitState("busy");
    setWaitError("");
    const res = await fetch("/api/waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId: waitFor, name: f.get("wl-name"), email: f.get("wl-email"), qty: Number(f.get("wl-qty")) }) }).catch(() => null);
    if (!res?.ok) { setWaitError((await res?.json().catch(() => null))?.error || "Something went wrong. Please try again."); setWaitState("idle"); return; }
    setWaitState("done");
  }

  const byDay = useMemo(() => {
    const m = new Map<string, WSession[]>();
    for (const s of sessions) {
      const k = dayKey(s.startsAt, tz);
      m.set(k, [...(m.get(k) ?? []), s]);
    }
    return m;
  }, [sessions, tz]);
  const days = [...byDay.keys()].sort();
  const single = sessions.length === 1;
  const activeDay = day ?? (days.length === 1 ? days[0] : null);
  const months = days.length ? monthsBetween(days[0], days[days.length - 1]) : [];
  const [month, setMonth] = useState(0);
  const session = sessions.find((s) => s.id === sessionId) ?? null;
  const hasTimed = types.some((t) => t.kind !== "pass");

  // Refresh live availability whenever the chosen time changes.
  useEffect(() => {
    let dead = false;
    fetch(`/api/availability?event=${props.eventId}${sessionId ? `&session=${sessionId}` : ""}`)
      .then((r) => r.json())
      .then((d) => {
        if (dead || !d.types) return;
        setLeft(d.types);
        setSessions((prev) => prev.map((s) => ({ ...s, remaining: d.sessions[s.id] ?? s.remaining })));
      })
      .catch(() => {});
    return () => { dead = true; };
  }, [props.eventId, sessionId]);

  const lines = types.filter((t) => (qty[t.id] ?? 0) > 0).map((t) => ({ priceCents: t.priceCents, qty: qty[t.id] }));
  const totals = computeTotals(lines, { feeMode, taxBp });
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const seatsWanted = types.reduce((s, t) => s + (t.kind === "timed" ? (qty[t.id] ?? 0) * t.admits : 0), 0);
  const needsTime = types.some((t) => t.kind !== "pass" && (qty[t.id] ?? 0) > 0) && !sessionId;

  function bump(t: WType, d: number) {
    setError("");
    setQty((q) => {
      const next = Math.max(0, Math.min((q[t.id] ?? 0) + d, t.maxPerOrder, left[t.id] ?? 0));
      return { ...q, [t.id]: next };
    });
  }
  function pickSession(id: string) {
    setSessionId(id);
    setError("");
    setTimeout(() => ticketsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
  }

  async function submit() {
    if (!count) return setError("Add at least one ticket.");
    if (needsTime) return setError("Choose a date and time first.");
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: props.eventId, sessionId, source: props.source ?? null, lines: Object.entries(qty).map(([typeId, n]) => ({ typeId, qty: n })) }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Something went wrong. Please try again."); setBusy(false); return; }
      const next = `/checkout/${data.ref}?t=${data.token}`;
      if (props.embed) {
        // Inside an organizer's own page: finish the purchase on ticketbarn.ca, not in the small frame.
        try { window.top!.location.href = window.location.origin + next; } catch { window.location.href = next; }
        return;
      }
      router.push(next);
    } catch {
      setError("We could not reach the server. Check your connection and try again.");
      setBusy(false);
    }
  }

  const stepNo = (n: number) => <span className="inline-grid place-items-center w-7 h-7 rounded-full bg-accent text-white text-sm font-bold mr-2">{n}</span>;
  const showPicker = hasTimed && sessions.length > 1;

  return (
    <div className="card p-4 sm:p-6" id="tickets">
      {hasTimed && sessions.length === 0 && <p className="font-semibold text-muted">No dates are on sale right now.</p>}

      {single && session && (
        <p className="font-bold text-lg mb-4">{fmtDate(session.startsAt, tz)} <span className="text-muted font-semibold">at {fmtTime(session.startsAt, tz)}</span></p>
      )}

      {showPicker && (
        <section aria-label="Choose a date">
          <h2 className="text-xl font-bold flex items-center">{stepNo(1)}Pick a date</h2>
          {days.length <= 7 ? (
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {days.map((d) => {
                const free = byDay.get(d)!.reduce((s, x) => s + x.remaining, 0);
                return (
                  <button key={d} type="button" disabled={free === 0} onClick={() => { setDay(d); setSessionId(null); }} aria-pressed={activeDay === d}
                    className={`min-h-[52px] rounded-xl border-2 px-3 py-2 text-sm font-bold ${activeDay === d ? "border-accent bg-accent text-white" : "border-line bg-white hover:border-accent"} disabled:opacity-40`}>
                    {fmtDate(d + "T12:00:00Z", "UTC", false)}
                    {free === 0 && <span className="block text-xs font-semibold">Sold out</span>}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-3">
              <div className="flex items-center justify-between">
                <button type="button" className="w-11 h-11 rounded-full border border-line bg-white disabled:opacity-30" disabled={month === 0} onClick={() => setMonth(month - 1)} aria-label="Previous month">‹</button>
                <p className="font-bold">{new Intl.DateTimeFormat("en-CA", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(months[month] + "-01T12:00:00Z"))}</p>
                <button type="button" className="w-11 h-11 rounded-full border border-line bg-white disabled:opacity-30" disabled={month >= months.length - 1} onClick={() => setMonth(month + 1)} aria-label="Next month">›</button>
              </div>
              <div className="mt-2 grid grid-cols-7 gap-1 text-center">
                {DOW.map((d, i) => <span key={i} className="text-xs font-bold text-muted py-1">{d}</span>)}
                {(() => {
                  const [y, m] = months[month].split("-").map(Number);
                  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
                  const n = new Date(Date.UTC(y, m, 0)).getUTCDate();
                  const cells: React.ReactNode[] = Array.from({ length: first }, (_, i) => <span key={`b${i}`} />);
                  for (let d = 1; d <= n; d++) {
                    const key = `${months[month]}-${String(d).padStart(2, "0")}`;
                    const list = byDay.get(key);
                    const free = list?.reduce((s, x) => s + x.remaining, 0) ?? 0;
                    const cap = list?.reduce((s, x) => s + x.capacity, 0) ?? 0;
                    const low = list && free > 0 && free / cap < 0.25;
                    cells.push(
                      <button key={key} type="button" disabled={!list || free === 0} onClick={() => { setDay(key); setSessionId(null); }} aria-pressed={activeDay === key}
                        aria-label={`${fmtDate(key + "T12:00:00Z", "UTC")}${!list ? ", not available" : free === 0 ? ", sold out" : ""}`}
                        className={`relative h-11 sm:h-12 rounded-lg text-sm font-bold ${activeDay === key ? "bg-accent text-white" : list && free > 0 ? "bg-white border border-line hover:border-accent" : list ? "bg-page text-muted line-through" : "text-muted/40"}`}>
                        {d}
                        {low && activeDay !== key && <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-gold" />}
                      </button>,
                    );
                  }
                  return cells;
                })()}
              </div>
              <p className="mt-2 text-xs text-muted flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-gold inline-block" /> Selling fast</p>
            </div>
          )}

          {activeDay && (
            <div className="mt-5">
              <h2 className="text-xl font-bold flex items-center">{stepNo(2)}Pick an entry time</h2>
              <p className="text-sm text-muted mt-1">{fmtDate(activeDay + "T12:00:00Z", "UTC")}</p>
              <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2">
                {byDay.get(activeDay)!.map((s) => {
                  const out = s.remaining <= 0;
                  const low = !out && s.remaining / s.capacity < 0.25;
                  return (
                    <button key={s.id} type="button" onClick={() => { if (out) { setWaitFor(s.id); setWaitState("idle"); if (sessionId === s.id) setSessionId(null); } else { setWaitFor(null); pickSession(s.id); } }} aria-pressed={sessionId === s.id}
                      className={`min-h-[52px] rounded-xl border-2 px-2 py-1.5 font-bold ${sessionId === s.id ? "border-accent bg-accent text-white" : out ? (waitFor === s.id ? "border-warn bg-white text-muted" : "border-line bg-page text-muted") : "border-line bg-white hover:border-accent"}`}>
                      {fmtTime(s.startsAt, tz)}
                      {(out || low) && <span className={`block text-[11px] font-semibold ${sessionId === s.id ? "" : "text-warn"}`}>{out ? "Sold out · waitlist" : `${s.remaining} left`}</span>}
                    </button>
                  );
                })}
              </div>
              {waitFor && byDay.get(activeDay)!.some((s) => s.id === waitFor) && (
                waitState === "done" ? (
                  <p role="status" className="mt-3 rounded-xl bg-accent-soft p-3 text-sm font-semibold text-accent-deep">You are on the waitlist. We will email you the moment places open up for that time.</p>
                ) : (
                  <form onSubmit={joinWaitlist} className="mt-3 grid gap-2 rounded-xl border-2 border-dashed border-line p-3">
                    <p className="text-sm font-bold">{fmtTime(sessions.find((s) => s.id === waitFor)!.startsAt, tz)} is sold out. Want an email if places open up?</p>
                    <div className="grid grid-cols-[1fr_5rem] gap-2">
                      <input className="field" name="wl-name" placeholder="Your name" autoComplete="name" aria-label="Your name" />
                      <input className="field" name="wl-qty" type="number" inputMode="numeric" min={1} max={20} defaultValue={2} aria-label="How many people" />
                    </div>
                    <input className="field" name="wl-email" type="email" inputMode="email" autoComplete="email" required placeholder="Email" aria-label="Email" />
                    {waitError && <p role="alert" className="text-sm font-semibold text-accent">{waitError}</p>}
                    <button className="btn btn-ghost" disabled={waitState === "busy"}>{waitState === "busy" ? "Processing..." : "Join the waitlist"}</button>
                  </form>
                )
              )}
            </div>
          )}
        </section>
      )}

      <section ref={ticketsRef} className={showPicker ? "mt-6 pt-5 border-t border-line" : ""} aria-label="Choose tickets">
        <h2 className="text-xl font-bold flex items-center">{showPicker ? stepNo(3) : null}Tickets</h2>
        <ul className="mt-2 divide-y divide-line">
          {types.map((t) => {
            const n = qty[t.id] ?? 0;
            const locked = t.kind !== "pass" && !sessionId;
            const avail = left[t.id] ?? 0;
            const soldOut = !locked && avail <= 0;
            const fee = perTicketFeeCents(t.priceCents, feeMode);
            const notYet = !!t.salesStart && new Date(t.salesStart).getTime() > now;
            return (
              <li key={t.id} className="py-3 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="font-bold">{t.name} {t.kind === "pass" && <span className="chip ml-1">Pass</span>}{t.kind === "addon" && <span className="chip ml-1">Add-on</span>}</p>
                  {t.description && <p className="text-sm text-muted">{t.description}</p>}
                  <p className="text-sm mt-0.5">
                    <span className="font-bold">{t.priceCents === 0 ? "Free" : money(t.priceCents)}</span>
                    {fee > 0 && <span className="text-muted"> + {money(fee)} fee</span>}
                    {!locked && !soldOut && !notYet && avail <= 10 && <span className="text-warn font-semibold"> · {avail} left</span>}
                  </p>
                  {notYet && <p className="text-sm font-semibold text-muted" suppressHydrationWarning>On sale {fmtDateTime(t.salesStart!, tz)}</p>}
                  {!notYet && t.salesEnd && <p className="text-sm font-semibold text-warn" suppressHydrationWarning>This price ends {untilLabel(t.salesEnd)}</p>}
                </div>
                {notYet ? (
                  <span className="text-sm font-bold text-muted">Soon</span>
                ) : soldOut ? (
                  <span className="text-sm font-bold text-muted">Sold out</span>
                ) : (
                  <div className="flex items-center gap-1" role="group" aria-label={`${t.name} quantity`}>
                    <button type="button" className="w-11 h-11 rounded-full border-2 border-line bg-white text-xl font-bold disabled:opacity-30" disabled={n === 0} onClick={() => bump(t, -1)} aria-label={`Fewer ${t.name}`}>−</button>
                    <span className="w-8 text-center font-bold tabular-nums" aria-live="polite">{n}</span>
                    <button type="button" className="w-11 h-11 rounded-full border-2 border-accent bg-white text-accent text-xl font-bold disabled:opacity-30 disabled:border-line disabled:text-muted" disabled={locked || n >= Math.min(t.maxPerOrder, avail)} onClick={() => bump(t, 1)} aria-label={`More ${t.name}`}>+</button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {hasTimed && !sessionId && sessions.length > 1 && <p className="text-sm text-muted mt-1">Choose a date and time to add timed tickets.</p>}
        {session && seatsWanted > session.remaining && <p className="text-sm font-semibold text-warn mt-1">Only {session.remaining} places left at this time.</p>}
      </section>

      {count > 0 && (
        <dl className="mt-4 pt-4 border-t border-line text-sm grid grid-cols-[1fr_auto] gap-y-1.5">
          <dt>Tickets</dt><dd className="tabular-nums">{money(totals.subtotalCents)}</dd>
          {totals.taxCents > 0 && (<><dt>HST</dt><dd className="tabular-nums">{money(totals.taxCents)}</dd></>)}
          {totals.buyerFeeCents > 0 && (
            <>
              <dt>
                <details>
                  <summary className="cursor-pointer underline decoration-dotted">Service fee</summary>
                  <span className="block text-xs text-muted mt-1">Ticketbarn {money(totals.platformFeeCents)} ($1 a ticket) + card processing {money(totals.processingFeeCents)}. The organizer keeps the full ticket price.</span>
                </details>
              </dt>
              <dd className="tabular-nums">{money(totals.buyerFeeCents)}</dd>
            </>
          )}
          <dt className="font-bold text-base pt-1">Total</dt><dd className="font-bold text-base pt-1 tabular-nums">{totals.totalCents === 0 ? "Free" : money(totals.totalCents)}</dd>
        </dl>
      )}

      {error && <p role="alert" className="mt-3 rounded-lg bg-accent-soft text-accent-deep font-semibold text-sm p-3">{error}</p>}
      <button type="button" className="btn w-full mt-4 text-lg" disabled={busy || count === 0} onClick={submit}>
        {busy ? "Holding your tickets..." : count === 0 ? "Choose tickets" : `Continue · ${totals.totalCents === 0 ? "Free" : money(totals.totalCents)}`}
      </button>
      <p className="text-xs text-muted text-center mt-2">Your tickets are held for 10 minutes while you check out.</p>
    </div>
  );
}
