'use client';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getAttribution, hasSubmittedLead, markLeadSubmitted, pushConversion } from '@/lib/gtm';
import { site, phoneHref } from '@/lib/site-config';
import { useCaptchaWatchdog, CaptchaFallback } from '@/components/captcha-gate';

const Turnstile = dynamic(() => import('@marsidev/react-turnstile').then(m => m.Turnstile), { ssr: false });

// Shown at most once every 7 days per browser.
const SEEN_KEY = 'fl_seasonal_popup_seen';
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
const DELAY_MS = 15000;

// Never interrupt someone who is already asking for a price, buying, or
// filling in another form.
const BLOCKED = [/^\/contact/, /^\/cost-estimator/, /^\/cart/, /^\/checkout/, /^\/become-a-dealer/, /^\/visualizer/, /^\/kits/];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function recentlySeen(): boolean {
  try {
    const ts = Number(localStorage.getItem(SEEN_KEY) || 0);
    return Date.now() - ts < SEVEN_DAYS;
  } catch {
    return true; // storage blocked: stay quiet rather than show it every page
  }
}

function markSeen() {
  try { localStorage.setItem(SEEN_KEY, String(Date.now())); } catch { /* storage blocked */ }
}

/**
 * Off-season list sign-up: "join the spring install list" with a free site
 * visit and colour match (both already part of every Forever Lights quote).
 * Email only, CASL consent box unchecked by default, saved through the same
 * /api/contact lead path with source "seasonal-popup".
 */
export function SeasonalPopup() {
  const pathname = usePathname();
  const blocked = BLOCKED.some(re => re.test(pathname));
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [token, setToken] = useState('');
  const [consent, setConsent] = useState(false);
  const [err, setErr] = useState('');
  const captcha = useCaptchaWatchdog(open, token);
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const uid = useId();

  const show = useCallback(() => {
    if (recentlySeen() || hasSubmittedLead()) return;
    // Someone typing into a form right now: try again a little later.
    const a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return 'retry' as const;
    // The mobile menu (or any other overlay) is open: wait.
    if (document.body.style.overflow === 'hidden') return 'retry' as const;
    lastFocus.current = a as HTMLElement | null;
    markSeen();
    setOpen(true);
  }, []);

  // Triggers: ~15 s on the page, or exit intent on desktop.
  useEffect(() => {
    if (blocked || open) return;
    if (recentlySeen() || hasSubmittedLead()) return;
    let timer: ReturnType<typeof setTimeout>;
    const arm = (ms: number) => {
      timer = setTimeout(() => { if (show() === 'retry') arm(8000); }, ms);
    };
    arm(DELAY_MS);

    const desktop = window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches;
    function onLeave(e: MouseEvent) {
      if (e.clientY <= 0 && !e.relatedTarget) show();
    }
    if (desktop) document.documentElement.addEventListener('mouseleave', onLeave);
    return () => {
      clearTimeout(timer);
      document.documentElement.removeEventListener('mouseleave', onLeave);
    };
  }, [blocked, open, show]);

  const close = useCallback(() => {
    setOpen(false);
    lastFocus.current?.focus?.();
  }, []);

  // Esc to close, Tab kept inside the dialog, page scroll locked while open.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Desktop: straight into the email box. Touch: focus the dialog itself so
    // the on-screen keyboard does not jump up uninvited.
    if (window.matchMedia('(pointer: fine)').matches) firstFieldRef.current?.focus();
    else dialogRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const items = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), iframe'),
      ).filter(el => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  // Navigating to a blocked page closes it.
  useEffect(() => { if (blocked && open) setOpen(false); }, [blocked, open]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get('email') ?? '').trim();
    if (!EMAIL_RE.test(email)) { setErr('Please enter a full email address.'); return; }
    if (!consent) { setErr('Please tick the box so we are allowed to email you.'); return; }
    if (!token) return;
    setErr('');
    setStatus('loading');
    const firstName = String(fd.get('first_name') ?? '').trim();
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'seasonal',
        source: 'seasonal-popup',
        name: firstName,
        email,
        phone: '',
        address: '',
        city: '',
        consent: true,
        message: [
          'Spring install list: wants a reminder to book a free site visit and colour match.',
          `CASL express consent: yes, checkbox ticked ${new Date().toISOString()} on ${window.location.pathname}`,
        ].join('\n'),
        website: fd.get('website'),
        token,
        attribution: getAttribution(),
      }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (res?.ok && data.ok) {
      setStatus('success');
      markLeadSubmitted();
      // Not a quote request, so it is a dataLayer/Umami event only (no Ads conversion value).
      pushConversion('seasonal_list_signup', pathname, { email });
    } else {
      setStatus('error');
      setToken('');
    }
  }

  if (!open) return null;

  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-6">
      <div className="absolute inset-0 bg-dark/70" onClick={close} aria-hidden="true" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        tabIndex={-1}
        className="outline-none relative w-full sm:max-w-md max-h-[88dvh] overflow-y-auto bg-white text-ink rounded-t-3xl sm:rounded-3xl shadow-2xl pb-[env(safe-area-inset-bottom)]"
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute top-3 right-3 w-11 h-11 rounded-full flex items-center justify-center text-ink hover:bg-soft"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>

        <div className="px-6 pt-7 pb-6 sm:px-8">
          <span className="eyebrow">Planning ahead</span>
          {status === 'success' ? (
            <div role="status">
              <h2 id={titleId} className="mt-3 text-2xl font-bold">You&apos;re on the spring install list.</h2>
              <p id={descId} className="mt-3 text-ink-soft leading-relaxed">
                We&apos;ll email you to set up your free site visit and colour match. Rather talk now?{' '}
                <a href={phoneHref} className="font-semibold underline">Call {site.phone}</a>.
              </p>
              <button type="button" onClick={close} className="btn btn-dark w-full mt-6">Back to the site</button>
            </div>
          ) : (
            <>
              <h2 id={titleId} className="mt-3 text-2xl font-bold leading-tight pr-8">Want the best house on the street next season?</h2>
              <p id={descId} className="mt-3 text-ink-soft leading-relaxed">
                Join our spring install list. We&apos;ll email you to book a free site visit, where we measure your roofline,
                colour-match the track to your trim and leave you a written quote. No obligation.
              </p>

              <form onSubmit={submit} className="mt-5 space-y-3" noValidate>
                <div className="hidden" aria-hidden="true">
                  <label htmlFor={`${uid}-website`}>Website</label>
                  <input id={`${uid}-website`} type="text" name="website" tabIndex={-1} autoComplete="off" />
                </div>
                <div>
                  <label className="label" htmlFor={`${uid}-email`}>Email <span aria-hidden="true">*</span></label>
                  <input ref={firstFieldRef} id={`${uid}-email`} name="email" type="email" inputMode="email" autoComplete="email" required placeholder="you@example.com" className="input" />
                </div>
                <div>
                  <label className="label" htmlFor={`${uid}-first`}>First name <span className="font-normal text-muted">(optional)</span></label>
                  <input id={`${uid}-first`} name="first_name" autoComplete="given-name" placeholder="Jordan" className="input" />
                </div>
                <label className="flex items-start gap-3 text-sm text-ink-soft leading-snug cursor-pointer py-1">
                  <input
                    type="checkbox"
                    name="consent"
                    checked={consent}
                    onChange={e => setConsent(e.target.checked)}
                    className="mt-0.5 w-5 h-5 shrink-0 accent-[var(--ink)]"
                  />
                  <span>
                    Yes, {site.name} may email me about booking a spring install and seasonal lighting tips. I can unsubscribe at any time.
                  </span>
                </label>

                <Turnstile
                  siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
                  onSuccess={setToken}
                  onError={() => { setToken(''); captcha.markFailed(); }}
                  onExpire={() => setToken('')}
                  options={{ theme: 'light', retry: 'auto', size: 'flexible' }}
                />
                {!token && captcha.failed && <CaptchaFallback />}

                {err && <p className="text-sm font-medium text-[#9b1c10]" role="alert">{err}</p>}
                {status === 'error' && (
                  <p className="text-sm rounded-xl px-4 py-3 bg-dot-red/10 text-[#9b1c10]" role="alert">
                    That didn&apos;t go through. Please try again or call <a href={phoneHref} className="underline font-semibold">{site.phone}</a>.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === 'loading' || !token}
                  className="btn btn-primary btn-lg w-full disabled:opacity-60 disabled:cursor-not-allowed"
                  aria-busy={status === 'loading'}
                >
                  {status === 'loading' ? 'Adding you…' : !token ? (captcha.failed ? 'Spam check unavailable' : 'Checking you’re human…') : 'Add me to the list'}
                </button>
              </form>

              <p className="mt-4 text-xs text-muted leading-relaxed">
                {site.name}, {site.address} · <a href={phoneHref} className="underline">{site.phone}</a>. We never share your email.
                See our <Link href="/privacy-policy" className="underline" onClick={close}>privacy policy</Link>.
              </p>
              <button type="button" onClick={close} className="mt-2 w-full min-h-[44px] text-sm font-medium text-muted hover:text-ink">
                No thanks
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
