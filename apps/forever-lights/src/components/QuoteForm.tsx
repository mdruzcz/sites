'use client';
import { useState, useRef, useCallback, useId } from 'react';
import dynamic from 'next/dynamic';
import { pushConversion, getAttribution, markLeadSubmitted } from '@/lib/gtm';
import { site, phoneHref } from '@/lib/site-config';
import { estimateFor, estimateSummary, formatCad, MAX_FEET, MIN_FEET, type Estimate } from '@/lib/estimate';
import { useCaptchaWatchdog, useEngageOnVisible, CaptchaFallback } from '@/components/captcha-gate';

// Turnstile (and its ~100KB Cloudflare script) is only loaded once the visitor
// actually starts filling in the form. Keeps it off the critical path.
const Turnstile = dynamic(() => import('@marsidev/react-turnstile').then(m => m.Turnstile), { ssr: false });

// Optional details. They live in a collapsed panel of the SAME form, so a
// visitor who opens it still sends one request (one lead row), not two.
const COLOURS = ['Warm white every night', 'Holiday colours', 'Both', 'Not sure yet'];
const HEIGHTS = ['Bungalow / one storey', 'Two storey', 'Three storey or steep roof'];
const TIMING = ['As soon as possible', 'Within 3 months', 'Spring', 'Just pricing it out'];
const INTERESTS = ['Permanent Christmas lights', 'Year-round accent lighting', 'Commercial property', 'Repair or service'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// "150", "150 ft", "about 150 feet", "150'" -> a roofline length, not an address.
const FEET_RE = /^\s*(?:about|approx\.?|~)?\s*(\d{2,4})\s*(?:ft|feet|foot|linear ft|'|lf)?\.?\s*$/i;

type Status = 'idle' | 'loading' | 'success' | 'error';

/** Splits the single "Phone or email" box into the two columns the lead row has. */
function splitContact(raw: string): { email: string; phone: string; valid: boolean } {
  const v = raw.trim();
  if (v.includes('@')) return { email: v, phone: '', valid: EMAIL_RE.test(v) };
  const digits = v.replace(/\D/g, '');
  return { email: '', phone: v, valid: digits.length === 10 || (digits.length === 11 && digits.startsWith('1')) };
}

function ChipGroup({
  legend, options, value, onChange, dark,
}: { legend: string; options: string[]; value: string; onChange: (v: string) => void; dark: boolean }) {
  return (
    <fieldset>
      <legend className={`label ${dark ? 'label-dark' : ''}`}>{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(opt => {
          const on = value === opt;
          return (
            <button
              key={opt}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? '' : opt)}
              className={`min-h-[44px] rounded-full px-4 text-sm font-medium border transition-colors ${
                on
                  ? 'bg-accent border-accent text-ink'
                  : dark ? 'border-white/20 text-white/85 hover:border-white/50' : 'border-line text-ink-soft hover:border-ink'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function QuoteForm({
  city,
  tone = 'light',
  compact = false,
  estimate = null,
  source = 'quote-form',
  submitLabel,
}: {
  city?: string;
  tone?: 'light' | 'dark';
  compact?: boolean;
  /** When the visitor has just priced their roofline, the estimate rides along in the lead. */
  estimate?: Estimate | null;
  /** Which form on the site sent the lead (written into the lead message for the CRM). */
  source?: string;
  submitLabel?: string;
}) {
  const uid = useId();
  const [status, setStatus] = useState<Status>('idle');
  const [engaged, setEngaged] = useState(false);
  const [token, setToken] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const captcha = useCaptchaWatchdog(engaged, token);
  const [more, setMore] = useState(false);
  const [colour, setColour] = useState('');
  const [height, setHeight] = useState('');
  const [timing, setTiming] = useState('');
  const [interest, setInterest] = useState('');
  const [contactError, setContactError] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [sentEstimate, setSentEstimate] = useState<Estimate | null>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const engage = useCallback(() => setEngaged(true), []);
  useEngageOnVisible(formRef, engaged, engage);

  const dark = tone === 'dark';
  const input = `input ${dark ? 'input-dark' : ''}`;
  const label = `label ${dark ? 'label-dark' : ''}`;
  const hint = `text-xs mt-1.5 ${dark ? 'text-white/70' : 'text-muted'}`;
  const id = (k: string) => `${uid}-${k}`;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const contact = splitContact(String(fd.get('contact') ?? ''));
    if (!contact.valid) {
      setContactError('Please enter a 10-digit phone number or a full email address.');
      (form.elements.namedItem('contact') as HTMLInputElement | null)?.focus();
      return;
    }
    setContactError('');
    if (!token) { setEngaged(true); return; }
    setStatus('loading');
    setErrorMsg('');

    // Third field: an address, or a roofline length typed in by hand.
    const place = String(fd.get('place') ?? '').trim();
    const feetMatch = estimate ? null : place.match(FEET_RE);
    let est = estimate;
    if (!est && feetMatch) {
      const ft = Math.min(MAX_FEET, Math.max(MIN_FEET, Number(feetMatch[1])));
      est = estimateFor(ft);
    }
    const note = String(fd.get('message') ?? '').trim();
    const message = [
      est ? estimateSummary(est) : '',
      feetMatch ? `Roofline length (typed by customer): ${place}` : '',
      colour ? `Colours: ${colour}` : '',
      height ? `Roof height: ${height}` : '',
      timing ? `Timing: ${timing}` : '',
      interest ? `Interested in: ${interest}` : '',
      note ? `Notes: ${note}` : '',
    ].filter(Boolean).join('\n');

    const body = {
      name: fd.get('name'),
      email: contact.email,
      phone: contact.phone,
      address: feetMatch ? '' : place,
      city: city || fd.get('city') || '',
      message,
      source,
      website: fd.get('website'),
      token,
      attribution: getAttribution(),
    };
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setSentEstimate(est);
        setStatus('success');
        markLeadSubmitted();
        pushConversion('quote_form_submit', city, { email: contact.email, phone: contact.phone });
        setTimeout(() => successRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
      } else {
        setStatus('error');
        setErrorMsg(data.error === 'Captcha failed' ? 'The spam check expired. Please try again.' : '');
        setToken('');
      }
    } catch {
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div ref={successRef} className={`rounded-2xl p-6 md:p-8 text-center ${dark ? 'bg-white/10' : 'bg-tint border border-accent/40'}`} role="status">
        <div className="mx-auto w-12 h-12 rounded-full bg-accent text-ink flex items-center justify-center mb-4">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
        </div>
        <h3 className={`text-xl font-bold mb-2 ${dark ? 'text-white' : 'text-ink'}`}>Request received. Thank you!</h3>
        {sentEstimate && (
          <p className={`mb-2 font-semibold ${dark ? 'text-white' : 'text-ink'}`}>
            Your ballpark: {formatCad(sentEstimate.low)}–{formatCad(sentEstimate.high)} for about {sentEstimate.feet} ft.
          </p>
        )}
        <p className={dark ? 'text-white/75' : 'text-ink-soft'}>
          We&apos;ll call or email you within 24 hours (Mon–Fri) to book your free site visit and confirm your exact price. Need us sooner?{' '}
          <a href={phoneHref} className="font-semibold underline">Call {site.phone}</a>.
        </p>
      </div>
    );
  }

  const placeRequired = !estimate;

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-4" onFocusCapture={engage} noValidate={false}>
      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={id('website')}>Website</label>
        <input id={id('website')} type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label className={label} htmlFor={id('name')}>Your name <span aria-hidden="true">*</span></label>
        <input id={id('name')} name="name" required autoComplete="name" placeholder="Jordan Smith" className={input} />
      </div>

      <div>
        <label className={label} htmlFor={id('contact')}>Phone or email <span aria-hidden="true">*</span></label>
        <input
          id={id('contact')}
          name="contact"
          required
          autoComplete="tel"
          placeholder="519-555-0100 or you@email.com"
          className={input}
          aria-invalid={contactError ? true : undefined}
          aria-describedby={contactError ? id('contact-err') : undefined}
          onChange={() => { if (contactError) setContactError(''); }}
        />
        {contactError && (
          <p id={id('contact-err')} className={`text-sm mt-1.5 font-medium ${dark ? 'text-[#ffb4a8]' : 'text-[#9b1c10]'}`} role="alert">{contactError}</p>
        )}
      </div>

      <div>
        <label className={label} htmlFor={id('place')}>
          {placeRequired
            ? <>Address or roofline length <span aria-hidden="true">*</span></>
            : <>Property address <span className="font-normal">(optional)</span></>}
        </label>
        <input
          id={id('place')}
          name="place"
          required={placeRequired}
          autoComplete="street-address"
          placeholder={placeRequired ? '123 Main St, or about 150 ft' : `123 Main St${city ? `, ${city}` : ''}`}
          className={input}
          aria-describedby={id('place-hint')}
        />
        <p id={id('place-hint')} className={hint}>
          {estimate
            ? `Your ${estimate.feet} ft estimate is attached. An address helps us book the visit.`
            : 'Either one works. With an address we can look at your roofline before we call.'}
        </p>
      </div>

      {/* Optional extras, same submit */}
      <div className={`rounded-2xl border ${dark ? 'border-white/15' : 'border-line'}`}>
        <button
          type="button"
          onClick={() => setMore(v => !v)}
          aria-expanded={more}
          aria-controls={id('more')}
          className={`w-full min-h-[48px] px-4 flex items-center justify-between gap-3 text-left text-sm font-semibold ${dark ? 'text-white' : 'text-ink'}`}
        >
          <span>Add colours, roof height or timing <span className={`font-normal ${dark ? 'text-white/70' : 'text-muted'}`}>(optional)</span></span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 transition-transform ${more ? 'rotate-180' : ''}`}><path d="m6 9 6 6 6-6" /></svg>
        </button>
        <div id={id('more')} hidden={!more} className="px-4 pb-4 space-y-4">
          {!city && (
            <div>
              <label className={label} htmlFor={id('city')}>City or town</label>
              <input id={id('city')} name="city" autoComplete="address-level2" placeholder="London" className={input} />
            </div>
          )}
          <ChipGroup legend="Which colours do you picture?" options={COLOURS} value={colour} onChange={setColour} dark={dark} />
          <ChipGroup legend="How tall is the home?" options={HEIGHTS} value={height} onChange={setHeight} dark={dark} />
          <ChipGroup legend="When would you like it installed?" options={TIMING} value={timing} onChange={setTiming} dark={dark} />
          {!compact && <ChipGroup legend="What is it for?" options={INTERESTS} value={interest} onChange={setInterest} dark={dark} />}
          <div>
            <label className={label} htmlFor={id('msg')}>Anything else we should know?</label>
            <textarea id={id('msg')} name="message" rows={3} placeholder="White soffit, detached garage, gable over the porch…" className={`${input} resize-none`} />
          </div>
        </div>
      </div>

      {engaged && (
        <Turnstile
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
          onSuccess={setToken}
          onError={() => { setToken(''); captcha.markFailed(); }}
          onExpire={() => setToken('')}
          options={{ theme: dark ? 'dark' : 'light', retry: 'auto', size: 'flexible' }}
        />
      )}

      {engaged && !token && captcha.failed && <CaptchaFallback dark={dark} />}

      {status === 'error' && (
        <p className="text-sm rounded-xl px-4 py-3 bg-dot-red/10 text-[#9b1c10]" role="alert">
          {errorMsg || 'Something went wrong sending your request.'} Please try again or call us at{' '}
          <a href={phoneHref} className="underline font-semibold">{site.phone}</a>.
        </p>
      )}

      <button
        type="submit"
        disabled={status === 'loading' || (engaged && !token)}
        className="btn btn-primary btn-lg w-full disabled:opacity-60 disabled:cursor-not-allowed"
        aria-busy={status === 'loading'}
      >
        {status === 'loading' ? (
          <>
            <span className="w-4 h-4 rounded-full border-2 border-ink/30 border-t-ink animate-spin" aria-hidden="true" />
            Sending…
          </>
        ) : engaged && !token ? (captcha.failed ? 'Spam check unavailable' : 'Checking you’re human…') : (submitLabel ?? 'Get My Free Quote')}
      </button>

      <p className={`text-xs text-center ${dark ? 'text-white/70' : 'text-muted'}`}>
        No obligation · Reply within 24 hours · We never share your details
      </p>
    </form>
  );
}
