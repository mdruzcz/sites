"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { money } from "@/lib/fees";

interface Money { subtotalCents: number; discountCents: number; taxCents: number; buyerFeeCents: number; totalCents: number; platformFeeCents: number; processingFeeCents: number; promoCode: string | null }

interface Q { id: string; label: string; type: "text" | "select" | "checkbox"; required: boolean; options: string[] }

export function CheckoutForm(props: { orderRef: string; token: string; expiresAt: string; backHref: string; testMode: boolean; initial: Money; questions?: Q[]; waiver?: string }) {
  const router = useRouter();
  const [m, setM] = useState(props.initial);
  const [left, setLeft] = useState(() => Math.max(0, Math.floor((new Date(props.expiresAt).getTime() - Date.now()) / 1000)));
  const [code, setCode] = useState(props.initial.promoCode ?? "");
  const [promoMsg, setPromoMsg] = useState("");
  const [promoBusy, setPromoBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const errRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const id = setInterval(() => setLeft(Math.max(0, Math.floor((new Date(props.expiresAt).getTime() - Date.now()) / 1000))), 1000);
    return () => clearInterval(id);
  }, [props.expiresAt]);
  const expired = left <= 0;

  async function applyCode(value: string) {
    setPromoBusy(true);
    setPromoMsg("");
    const res = await fetch(`/api/orders/${props.orderRef}/promo`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: props.token, code: value }) });
    const d = await res.json().catch(() => ({}));
    setPromoBusy(false);
    if (!res.ok) return setPromoMsg(d.error || "That code did not work.");
    setM((x) => ({ ...x, ...d }));
    setPromoMsg(d.promoCode ? `Code ${d.promoCode} applied.` : "");
    if (!d.promoCode) setCode("");
  }

  async function pay(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/orders/${props.orderRef}/pay`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: props.token, name: f.get("name"), email: f.get("email"), phone: f.get("phone"), optIn: f.get("optIn") === "on", waiver: f.get("waiver") === "on",
          answers: Object.fromEntries((props.questions ?? []).map((qn) => [qn.id, qn.type === "checkbox" ? f.get(`q-${qn.id}`) === "on" : String(f.get(`q-${qn.id}`) ?? "")])),
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.redirect) {
        if (String(d.redirect).startsWith("http")) window.location.href = d.redirect;
        else router.push(d.redirect);
        return;
      }
      setError(d.error || "Payment did not go through. Please try again.");
    } catch {
      setError("We could not reach the server. Check your connection and try again.");
    }
    setBusy(false);
    setTimeout(() => errRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  }

  async function cancel() {
    await fetch(`/api/orders/${props.orderRef}/cancel`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: props.token }) }).catch(() => {});
    router.push(props.backHref);
  }

  if (expired) {
    return (
      <div className="card p-6 text-center">
        <h2 className="text-2xl font-bold">Your hold ran out</h2>
        <p className="mt-2 text-ink-soft">The tickets went back on sale so someone else is not kept waiting. Nothing was charged.</p>
        <a href={props.backHref} className="btn mt-5">Choose tickets again</a>
      </div>
    );
  }

  const free = m.totalCents === 0;
  return (
    <form onSubmit={pay} className="grid gap-5">
      <div className={`rounded-xl px-4 py-3 font-semibold text-sm flex items-center justify-between ${left < 120 ? "bg-accent text-white" : "bg-accent-soft text-accent-deep"}`} role="timer" aria-live="off">
        <span>Tickets held for you</span>
        <span className="tabular-nums text-lg font-bold">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>
      </div>

      <div className="card p-5 grid gap-4">
        <h2 className="text-xl font-bold">Your details</h2>
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input className="field" id="name" name="name" autoComplete="name" required minLength={2} />
        </div>
        <div>
          <label className="label" htmlFor="email">Email (your tickets go here)</label>
          <input className="field" id="email" name="email" type="email" autoComplete="email" inputMode="email" required />
        </div>
        <div>
          <label className="label" htmlFor="phone">Mobile number <span className="font-normal text-muted">(optional, for weather changes)</span></label>
          <input className="field" id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" />
        </div>
        <label className="flex gap-3 items-start text-sm min-h-[44px] py-1 cursor-pointer">
          <input type="checkbox" name="optIn" className="mt-1 w-5 h-5 accent-[var(--accent)]" />
          <span>Send me news about future events from this organizer. Ticketbarn never emails you marketing.</span>
        </label>
      </div>

      {((props.questions?.length ?? 0) > 0 || props.waiver) && (
        <div className="card p-5 grid gap-4">
          <h2 className="text-xl font-bold">A few things from the organizer</h2>
          {(props.questions ?? []).map((qn) =>
            qn.type === "checkbox" ? (
              <label key={qn.id} className="flex gap-3 items-start text-sm min-h-[44px] py-1 cursor-pointer">
                <input type="checkbox" name={`q-${qn.id}`} required={qn.required} className="mt-1 w-5 h-5 accent-[var(--accent)]" />
                <span>{qn.label}{qn.required && <span className="text-accent"> *</span>}</span>
              </label>
            ) : (
              <div key={qn.id}>
                <label className="label" htmlFor={`q-${qn.id}`}>{qn.label}{!qn.required && <span className="font-normal text-muted"> (optional)</span>}</label>
                {qn.type === "select" ? (
                  <select className="field" id={`q-${qn.id}`} name={`q-${qn.id}`} required={qn.required} defaultValue="">
                    <option value="" disabled={qn.required}>Choose one</option>
                    {qn.options.map((o) => <option key={o}>{o}</option>)}
                  </select>
                ) : (
                  <input className="field" id={`q-${qn.id}`} name={`q-${qn.id}`} required={qn.required} maxLength={500} />
                )}
              </div>
            ),
          )}
          {props.waiver && (
            <div className="rounded-xl border border-line bg-page p-3">
              <p className="max-h-40 overflow-y-auto whitespace-pre-line text-sm text-ink-soft">{props.waiver}</p>
              <label className="mt-2 flex gap-3 items-start text-sm font-semibold min-h-[44px] py-1 cursor-pointer">
                <input type="checkbox" name="waiver" required className="mt-1 w-5 h-5 accent-[var(--accent)]" />
                <span>I have read and agree to the above for everyone in my group.</span>
              </label>
            </div>
          )}
        </div>
      )}

      <div className="card p-5">
        <h2 className="text-xl font-bold">Promo code</h2>
        <div className="mt-3 flex gap-2">
          <input className="field uppercase" aria-label="Promo code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter code" disabled={!!m.promoCode} />
          {m.promoCode ? (
            <button type="button" className="btn btn-ghost" onClick={() => applyCode("")} disabled={promoBusy}>Remove</button>
          ) : (
            <button type="button" className="btn btn-ghost" onClick={() => applyCode(code)} disabled={promoBusy || !code.trim()}>{promoBusy ? "Checking..." : "Apply"}</button>
          )}
        </div>
        {promoMsg && <p className={`mt-2 text-sm font-semibold ${m.promoCode ? "text-ok" : "text-accent"}`} role="status">{promoMsg}</p>}
      </div>

      <div className="card p-5">
        <h2 className="text-xl font-bold">Payment</h2>
        <dl className="mt-3 text-sm grid grid-cols-[1fr_auto] gap-y-1.5">
          <dt>Tickets</dt><dd className="tabular-nums">{money(m.subtotalCents)}</dd>
          {m.discountCents > 0 && (<><dt className="text-ok">Discount ({m.promoCode})</dt><dd className="tabular-nums text-ok">-{money(m.discountCents)}</dd></>)}
          {m.taxCents > 0 && (<><dt>HST</dt><dd className="tabular-nums">{money(m.taxCents)}</dd></>)}
          {m.buyerFeeCents > 0 && (
            <>
              <dt>Service fee <span className="block text-xs text-muted">Ticketbarn {money(m.platformFeeCents)} + card processing {money(m.processingFeeCents)}</span></dt>
              <dd className="tabular-nums">{money(m.buyerFeeCents)}</dd>
            </>
          )}
          <dt className="font-bold text-lg pt-2 border-t border-line mt-1">Total</dt>
          <dd className="font-bold text-lg pt-2 border-t border-line mt-1 tabular-nums">{free ? "Free" : `${money(m.totalCents)} CAD`}</dd>
        </dl>
        {!free && props.testMode && (
          <p className="mt-4 rounded-lg border-2 border-dashed border-gold bg-gold/10 p-3 text-sm"><strong>Test mode.</strong> No card is needed and nothing is charged. Pressing the button issues real test tickets so you can try the whole flow.</p>
        )}
        {!free && !props.testMode && <p className="mt-4 text-sm text-muted">You will enter your card on our secure payment page next.</p>}
        {error && <p ref={errRef} role="alert" className="mt-3 rounded-lg bg-accent-soft text-accent-deep font-semibold text-sm p-3">{error}</p>}
        <button className="btn w-full mt-4 text-lg" disabled={busy}>
          {busy ? "Processing..." : free ? "Get my free tickets" : props.testMode ? `Pay ${money(m.totalCents)} (test)` : `Pay ${money(m.totalCents)}`}
        </button>
        <p className="mt-3 text-center text-xs text-muted">By paying you agree to the <a className="underline" href="/terms" target="_blank">Terms</a> and <a className="underline" href="/privacy" target="_blank">Privacy Policy</a>.</p>
        <button type="button" onClick={cancel} className="w-full mt-1 min-h-[44px] text-sm font-semibold text-muted underline">Cancel and release my tickets</button>
      </div>
    </form>
  );
}
