'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Icon } from './icons';
import { QuoteForm } from './QuoteForm';
import {
  estimateFor,
  formatCad,
  FIN_TERM_LABEL,
  MAX_FEET,
  MIN_FEET,
  MINIMUM_JOB_CAD,
  priceAnchors,
} from '@/lib/estimate';

// ─── Pricing model ───────────────────────────────────────────────────────────
// The installed-price anchors and the financing factor live in lib/estimate.ts
// so the lead form can write the exact same numbers into the lead.
const pricing = {
  resultDisclaimer:
    'This is a ballpark estimate based on typical rooflines, not a binding quote — a free on-site measurement confirms your exact linear footage and final pricing.',
  homeSizePresets: [
    { label: 'Bungalow / small single-storey', short: 'Bungalow', approxLinearFeet: 110 },
    { label: 'Storey-and-a-half / mid-size home', short: 'Storey-and-a-half', approxLinearFeet: 150 },
    { label: 'Two-storey detached', short: 'Two-storey', approxLinearFeet: 200 },
    { label: 'Large two-storey / complex roofline', short: 'Large two-storey', approxLinearFeet: 280 },
    { label: 'Estate / multi-peak with detached garage', short: 'Estate / multi-peak', approxLinearFeet: 360 },
  ],
  featureModifiers: [
    {
      key: 'difficult_access',
      label: 'Steep pitch or difficult access',
      addPerFootCad: 2,
      note: 'Steep rooflines, three-storey peaks, or areas where a lift cannot easily reach add labour and safety time.',
    },
    {
      key: 'extra_zones_controller',
      label: 'Extra controller / multi-zone control',
      addPerFootCad: 1,
      note: 'Independent zones (e.g. house, garage, peaks) controlled separately in the app.',
    },
    {
      key: 'outbuilding_tiein',
      label: 'Detached garage or outbuilding tie-in',
      addPerFootCad: 1,
      note: 'Extends the system to a separate structure with its own wiring run and power feed.',
    },
  ],
} as const;

// Numbered step label used for each fieldset legend.
function StepLegend({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <legend className="mb-4">
      <span className="flex items-center gap-3">
        <span className="w-8 h-8 rounded-full bg-ink text-white text-sm font-bold flex items-center justify-center shrink-0">{n}</span>
        <span className="font-heading text-lg md:text-xl font-bold text-ink">{children}</span>
      </span>
    </legend>
  );
}

function useEstimator(defaultPreset = 2) {
  const [presetIndex, setPresetIndex] = useState(defaultPreset);
  const [feet, setFeet] = useState<number>(pricing.homeSizePresets[defaultPreset].approxLinearFeet);
  const [active, setActive] = useState<Record<string, boolean>>({});

  // Selecting a preset sets the linear-foot value; editing feet directly
  // switches the mode to "custom" (presetIndex = -1).
  function selectPreset(i: number) {
    setPresetIndex(i);
    setFeet(pricing.homeSizePresets[i].approxLinearFeet);
  }
  function setCustomFeet(value: number) {
    const clamped = Math.min(MAX_FEET, Math.max(MIN_FEET, Math.round(value)));
    setFeet(clamped);
    setPresetIndex(-1);
  }
  function toggleModifier(key: string) {
    setActive(prev => ({ ...prev, [key]: !prev[key] }));
  }

  const estimate = useMemo(() => {
    const on = pricing.featureModifiers.filter(m => active[m.key]);
    const extraPerFoot = on.reduce((sum, m) => sum + m.addPerFootCad, 0);
    return { ...estimateFor(feet, extraPerFoot, on.map(m => m.label)), addPerFoot: extraPerFoot };
  }, [feet, active]);

  return { presetIndex, feet, active, selectPreset, setCustomFeet, toggleModifier, estimate };
}

/**
 * Cost estimator.
 *  - variant "full" (the /cost-estimator page): presets, slider, add-on options,
 *    result card with the lead form attached.
 *  - variant "compact" (homepage + city page heroes): presets and slider only,
 *    the price range with the monthly payment beside it, then the short form.
 */
export function CostEstimator({
  variant = 'full',
  city,
  source,
}: {
  variant?: 'full' | 'compact';
  city?: string;
  source?: string;
}) {
  const { presetIndex, feet, active, selectPreset, setCustomFeet, toggleModifier, estimate } = useEstimator();
  const { low, high, monthlyLow, monthlyHigh, addPerFoot } = estimate;
  const perFootLow = low / feet;
  const perFootHigh = high / feet;
  const atMinimum = feet <= priceAnchors[0].feet;

  if (variant === 'compact') {
    return (
      <div>
        <fieldset>
          <legend className="text-sm font-semibold text-ink mb-2">1. Pick the closest home size</legend>
          <div className="grid grid-cols-2 gap-2">
            {pricing.homeSizePresets.slice(0, 4).map((p, i) => {
              const selected = presetIndex === i;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => selectPreset(i)}
                  aria-pressed={selected}
                  className={`rounded-xl border-[1.5px] px-3 py-2 min-h-[52px] text-left transition-colors ${
                    selected ? 'border-ink bg-tint' : 'border-line hover:border-ink/40'
                  }`}
                >
                  <span className="block text-sm font-semibold text-ink leading-tight">{p.short}</span>
                  <span className="block text-xs text-muted">about {p.approxLinearFeet} ft</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-4">
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor={`feet-range-${source ?? 'c'}`} className="text-sm font-semibold text-ink">2. Or slide to your roofline length</label>
            <span className="font-heading font-bold text-ink tabular-nums">{feet} ft</span>
          </div>
          <input
            id={`feet-range-${source ?? 'c'}`}
            type="range"
            min={MIN_FEET}
            max={MAX_FEET}
            step={5}
            value={feet}
            onChange={e => setCustomFeet(Number(e.target.value))}
            aria-valuetext={`${feet} linear feet`}
            className="w-full min-h-[44px] accent-[var(--accent)] cursor-pointer"
          />
        </div>

        <div className="mt-2 rounded-2xl bg-dark text-white px-4 py-4 sm:px-5" aria-live="polite">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">Your installed price range</p>
          <div className="mt-1.5 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
            <p className="font-heading text-[1.75rem] sm:text-3xl font-bold leading-none tabular-nums">
              {formatCad(low)}<span className="text-white/60 font-normal px-1">–</span>{formatCad(high)}
            </p>
            <p className="leading-tight">
              <span className="block text-xs text-white/70">or about</span>
              <span className="font-heading text-lg font-bold text-accent tabular-nums">{formatCad(monthlyLow)}–{formatCad(monthlyHigh)}</span>
              <span className="text-sm text-white/80">/mo</span>
            </p>
          </div>
          <p className="mt-2 text-xs text-white/70 leading-relaxed">
            Monthly: {FIN_TERM_LABEL}. Ballpark only; a free site visit measures your roofline and confirms the exact price.
          </p>
        </div>

        <div className="mt-5">
          <p className="text-sm font-semibold text-ink mb-3">3. Get your exact price and a free site visit</p>
          <QuoteForm city={city} compact estimate={estimate} source={source ?? 'estimator-compact'} submitLabel="Send My Free Quote" />
        </div>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-5 gap-8 lg:gap-10">
      {/* ─── Inputs ─── */}
      <div className="lg:col-span-3 space-y-10">
        {/* Home size presets */}
        <fieldset>
          <StepLegend n={1}>Pick your home size</StepLegend>
          <div className="grid sm:grid-cols-2 gap-3">
            {pricing.homeSizePresets.map((p, i) => {
              const selected = presetIndex === i;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => selectPreset(i)}
                  aria-pressed={selected}
                  className={`card text-left p-4 md:p-5 min-h-[44px] flex items-start justify-between gap-3 transition-colors ${
                    selected ? 'border-ink bg-tint' : 'hover:border-ink/40'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink leading-snug">{p.label}</span>
                    <span className="block text-xs text-muted mt-1">About {p.approxLinearFeet} linear ft</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      selected ? 'bg-accent text-ink' : 'border-[1.5px] border-line text-transparent'
                    }`}
                  >
                    <Icon.check size={12} strokeWidth={2.5} />
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Linear feet override */}
        <fieldset>
          <StepLegend n={2}>Or fine-tune your roofline</StepLegend>
          <div className="card p-5 md:p-6">
            <div className="flex items-end justify-between gap-4 mb-4">
              <label htmlFor="feet-input" className="label mb-0">
                Approximate roofline length
              </label>
              <div className="flex items-baseline gap-1.5">
                <input
                  id="feet-input"
                  type="number"
                  inputMode="numeric"
                  min={MIN_FEET}
                  max={MAX_FEET}
                  value={feet}
                  onChange={e => setCustomFeet(Number(e.target.value) || MIN_FEET)}
                  className="input w-24 text-right text-lg font-bold"
                />
                <span className="text-muted text-sm">ft</span>
              </div>
            </div>
            <input
              type="range"
              min={MIN_FEET}
              max={MAX_FEET}
              step={5}
              value={feet}
              onChange={e => setCustomFeet(Number(e.target.value))}
              aria-label="Approximate roofline length in linear feet"
              className="w-full min-h-[44px] accent-[var(--accent)] cursor-pointer"
            />
            <div className="flex justify-between text-xs text-muted">
              <span>{MIN_FEET} ft</span>
              <span>{MAX_FEET} ft</span>
            </div>
            <p className="text-xs text-muted mt-3 leading-relaxed">
              Not sure? Most single-family homes land between 100 and 250 ft. A free site visit measures it exactly.
            </p>
          </div>
        </fieldset>

        {/* Feature modifiers */}
        <fieldset>
          <StepLegend n={3}>Add what applies to your home</StepLegend>
          <div className="space-y-3">
            {pricing.featureModifiers.map(m => {
              const on = !!active[m.key];
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => toggleModifier(m.key)}
                  aria-pressed={on}
                  className={`card w-full text-left flex items-start gap-4 p-4 md:p-5 transition-colors ${
                    on ? 'border-ink bg-tint' : 'hover:border-ink/40'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 w-6 h-6 rounded-md border-[1.5px] flex items-center justify-center shrink-0 transition-colors ${
                      on ? 'bg-ink border-ink text-white' : 'bg-white border-line text-transparent'
                    }`}
                  >
                    <Icon.check size={14} strokeWidth={2.5} />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="flex items-start justify-between gap-3">
                      <span className="text-sm font-semibold text-ink leading-snug">{m.label}</span>
                      <span className="chip whitespace-nowrap">+${m.addPerFootCad}/ft</span>
                    </span>
                    <span className="block text-xs text-muted mt-1.5 leading-relaxed">{m.note}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      {/* ─── Result + lead form ─── */}
      <div className="lg:col-span-2 space-y-5">
        <div id="quote" className="card p-6 md:p-7 scroll-mt-24">
          <span className="eyebrow">Estimated installed cost</span>
          <div aria-live="polite">
            <p className="mt-4 flex flex-wrap items-baseline gap-x-2 font-heading text-4xl font-bold text-ink leading-none">
              <span>{formatCad(low)}</span>
              <span className="text-muted font-normal">–</span>
              <span>{formatCad(high)}</span>
            </p>
            <p className="text-xs text-muted mt-3">
              {feet} linear ft · about ${perFootLow.toFixed(2)}–${perFootHigh.toFixed(2)} per ft
              {addPerFoot > 0 && <> (incl. +${addPerFoot}/ft options)</>}
            </p>

            <div className="mt-5 rounded-xl bg-tint px-4 py-3">
              <p className="flex flex-wrap items-baseline gap-1.5">
                <span className="font-heading text-2xl font-bold text-ink">{formatCad(monthlyLow)}–{formatCad(monthlyHigh)}</span>
                <span className="text-sm font-semibold text-ink-soft">/month</span>
              </p>
              <p className="text-xs text-muted mt-1 leading-relaxed">with financing: {FIN_TERM_LABEL}.</p>
            </div>
          </div>

          {atMinimum && (
            <p className="mt-3 text-xs text-ink-soft rounded-xl border border-accent/40 bg-accent/10 px-3 py-2 leading-relaxed">
              This lands at our {formatCad(MINIMUM_JOB_CAD)} minimum job. Small runs cost more per foot because
              setup, travel, power and commissioning apply whatever the length.
            </p>
          )}

          <p className="mt-4 text-xs text-muted leading-relaxed">{pricing.resultDisclaimer}</p>

          <div className="my-6 h-px bg-line" aria-hidden="true" />

          <h2 className="font-heading text-xl font-bold text-ink">Get your exact price</h2>
          <p className="mt-1 mb-5 text-sm text-muted">
            Three quick fields. We send this estimate with your request and book a free site visit to measure.
          </p>
          <QuoteForm city={city} estimate={estimate} source={source ?? 'cost-estimator'} submitLabel="Send My Estimate & Book a Visit" />
        </div>

        {/* Compact financing note */}
        <div className="card-soft p-5">
          <p className="text-sm font-semibold text-ink flex items-center gap-2">
            <Icon.card size={18} /> Prefer to spread the cost?
          </p>
          <p className="text-xs text-muted leading-relaxed mt-1.5">
            Monthly financing over a 24-month term at 10% APR, on approved credit. We show the monthly option
            alongside your written estimate.
          </p>
          <Link href="/financing" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink min-h-[44px]">
            Ask about financing <Icon.arrow size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
